import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import { SYSTEM } from "./auth/users";
import { record } from "./activity";
import { assertStaff } from "./crm";
import type { InquiryInput, OpportunityRow } from "./crm";
import { classify } from "./classification";
import type { Qualification } from "./qualification";
import type { AuditResult } from "./audit";
import type { AuditFinding } from "./audit-findings";
import { companySizes, labelOf, needs as NEEDS, scopes, stackOptions, timelines } from "../content/intake";
import { aiConfig } from "./ai/config";
import { runTask } from "./ai/run";
import type { RunOutcome } from "./ai/run";
import { opportunityBriefPrompt } from "./ai/prompts/opportunity-brief";
import type { BriefInput, OpportunityBrief, Point } from "./ai/prompts/opportunity-brief";
import { CUSTOM_LINE, proposalDraftPrompt } from "./ai/prompts/proposal-draft";
import type { CatalogService, ProposalDraft } from "./ai/prompts/proposal-draft";
import { MODULES, saveVersion } from "./proposals";
import type { Drafting, ProposalContent, ProposalRow } from "./proposals";
import { sanitizeAiBlueprint, type AiBlueprint } from "../components/architect/blueprintModel";

/**
 * Opportunity intelligence: briefs, findings hand-offs and AI proposal drafts.
 *
 * Briefs are versioned rows in `briefs` (kind "opportunity"): a generated
 * brief is version N with source "ai" and its run id; an edit is a new
 * version with source "edited" (the original stays); findings added from an
 * audit are an edit too. Nothing here moves a stage, sends a message or sets
 * a price. The rules-based qualification is shown alongside, never replaced.
 *
 * Every point in a brief cites the inputs it came from (`cites` → input ids
 * such as inquiry.challenges or audit:meta.title-missing), and the inputs
 * themselves are stored with the brief, so a reviewer can see why.
 */
export const BRIEF_KIND = "opportunity";

export type BriefData = {
  format: "opportunity-brief@1";
  provider: string;
  model: string;
  prompt: string | null;
  runId: string | null;
  test: boolean;
  prepared: "staff" | "automatic" | "edit";
  generatedAt: string;
  inputs: { id: string; label: string; excerpt: string }[];
  content: OpportunityBrief;
  basedOn?: number;
  note?: string;
};

export type BriefRow = { id: string; opportunity_id: string; kind: string; version: number; source: "ai" | "rules" | "edited"; run_id: string | null; data: BriefData; created_by: string | null; created_at: string; author: string | null };

/* ---- Inputs --------------------------------------------------------------- */

type Context = {
  opp: OpportunityRow;
  company: { id: string; name: string; website: string | null; is_test: number };
  inquiry: InquiryInput | null;
  qualification: { version: number; result: Qualification } | null;
  audit: { id: string; result: AuditResult } | null;
  blueprint: { id: string; source: string; data: Record<string, unknown> } | null;
  inputs: BriefInput[];
};

const short = (s: string, n = 400) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Findings usable as verified facts in client-facing drafts. */
export const isVerifiedFinding = (f: AuditFinding) => f.basis === "fact" && !f.verificationRequired;

export async function opportunityContext(db: Db, oppId: string, opts: { verifiedFindingsOnly?: boolean } = {}): Promise<Context> {
  const opp = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!opp) throw new Error("Opportunity not found.");
  const company = (await db.get<Context["company"]>("SELECT id, name, website, is_test FROM companies WHERE id = ?", [opp.company_id]))!;
  const inq = await db.get<{ payload: string }>("SELECT payload FROM inquiries WHERE opportunity_id = ? AND status <> 'duplicate' ORDER BY received_at DESC", [oppId]);
  const q = await db.get<{ version: number; result: string }>("SELECT version, result FROM qualifications WHERE opportunity_id = ? ORDER BY version DESC", [oppId]);
  const a = await db.get<{ id: string; result: string }>("SELECT id, result FROM audits WHERE opportunity_id = ? AND status IN ('completed','blocked') ORDER BY completed_at DESC", [oppId]);
  const b = await db.get<{ id: string; source: string; data: string }>("SELECT id, source, data FROM blueprints WHERE opportunity_id = ? ORDER BY created_at DESC", [oppId]);
  const notes = await db.all<{ id: string; detail: string | null; summary: string; at: string }>("SELECT id, detail, summary, at FROM activities WHERE opportunity_id = ? AND kind = 'discovery.notes' ORDER BY at DESC LIMIT 5", [oppId]);
  const inquiry = json<InquiryInput | null>(inq?.payload, null);
  const qualification = q ? { version: Number(q.version), result: json<Qualification>(q.result, null as never) } : null;
  const audit = a ? { id: a.id, result: json<AuditResult>(a.result, null as never) } : null;
  const blueprint = b ? { id: b.id, source: b.source, data: json<Record<string, unknown>>(b.data, {}) } : null;

  const inputs: BriefInput[] = [];
  const add = (idv: string, label: string, text: string | null | undefined) => {
    const t = (text ?? "").trim();
    if (t) inputs.push({ id: idv, label, text: t });
  };
  add("inquiry.building", "Inquiry: what they are building or changing", inquiry?.building ?? opp.problem);
  add("inquiry.needs", "Inquiry: needs", json<string[]>(opp.needs, []).map((n) => labelOf(NEEDS, n)).join(", "));
  add("inquiry.challenges", "Inquiry: current challenges", inquiry?.details?.challenges);
  add("inquiry.outcomes", "Inquiry: desired outcomes", inquiry?.details?.outcomes);
  add("inquiry.notes", "Inquiry: anything else", inquiry?.details?.notes);
  add("inquiry.stack", "Inquiry: systems in use", json<string[]>(opp.systems, []).map((s) => labelOf(stackOptions, s)).join(", "));
  add("inquiry.scope", "Inquiry: investment range chosen (a range, not a budget commitment)", opp.scope_band ? labelOf(scopes, opp.scope_band) : "");
  add("inquiry.timeline", "Inquiry: timeline", opp.timeline ? labelOf(timelines, opp.timeline) : "");
  add("inquiry.size", "Inquiry: company size (self-reported)", opp.size_band ? labelOf(companySizes, opp.size_band) : "");
  add("inquiry.role", "Inquiry: contact's role", inquiry?.role);
  add("company.website", "Company website on record", company.website);
  if (qualification?.result) {
    const r = qualification.result;
    add(
      "qualification.rules",
      `Rules-based qualification v${qualification.version} (${r.method})`,
      [`Summary: ${r.summary}`, `Fit: ${r.fit.level} — ${r.fit.reasons.join("; ")}`, `Readiness: ${r.readiness.level} — ${r.readiness.reasons.join("; ")}`, `Complexity: ${r.scope.complexity} — ${r.scope.reasoning.join("; ")}`, `Risks: ${r.risks.map((x) => x.risk).join("; ") || "none listed"}`].join("\n"),
    );
  }
  if (audit?.result) {
    const list = audit.result.detailed ?? [];
    if (list.length) {
      for (const f of list.filter((x) => !opts.verifiedFindingsOnly || isVerifiedFinding(x)).slice(0, 18))
        add(`audit:${f.id}`, `Public audit finding (${f.basis}, ${f.confidence} confidence${f.verificationRequired ? ", needs verification" : ""})`, `${f.title}. Evidence: ${f.evidence.snippet} [${f.evidence.selector}] on ${f.sourceUrl}. Impact: ${f.impact} Action: ${f.action}`);
    } else {
      audit.result.findings.slice(0, 12).forEach((f, n) => add(`audit:legacy-${n + 1}`, "Public audit finding (earlier audit format)", `${f.title}. ${f.observation} Evidence: ${f.evidence}. ${f.implication}`));
    }
    if (audit.result.technology?.length) add("audit:technology", "Public audit: declared technology", audit.result.technology.map((t) => `${t.name} (${t.evidence})`).join("; "));
  }
  if (blueprint) {
    const d = blueprint.data as { components?: string[]; guardrails?: string[]; objectives?: string[]; objectiveNote?: string; detail?: AiBlueprint; source?: string };
    const detail = d.detail ? sanitizeAiBlueprint(d.detail) : null;
    add(
      "blueprint",
      `Project Architect blueprint sent by the visitor (${blueprint.source})`,
      detail
        ? [`Summary: ${detail.summary}`, `Components: ${detail.components.map((c) => `${c.name} (${c.kind})`).join("; ")}`, `Approval boundaries: ${detail.approvalBoundaries.map((x) => x.text).join("; ")}`, `Missing: ${detail.missingInformation.map((x) => x.text).join("; ")}`].join("\n")
        : [d.objectives?.length ? `Objectives: ${d.objectives.join("; ")}` : "", d.objectiveNote ? `In their words: ${d.objectiveNote}` : "", d.components?.length ? `Components: ${d.components.join("; ")}` : "", d.guardrails?.length ? `Guardrails: ${d.guardrails.join("; ")}` : ""].filter(Boolean).join("\n"),
    );
  }
  notes.forEach((n, k) => add(`notes.discovery.${k + 1}`, `Discovery notes (${n.at.slice(0, 10)})`, json<{ body?: string }>(n.detail, {}).body ?? n.summary));
  return { opp, company, inquiry, qualification, audit, blueprint, inputs };
}

/* ---- Briefs --------------------------------------------------------------- */

async function insertBrief(db: Db, actor: Actor, oppId: string, source: BriefRow["source"], runId: string | null, data: BriefData) {
  return db.tx(async (tx) => {
    const v = Number((await tx.get<{ v: number | string | null }>("SELECT MAX(version) AS v FROM briefs WHERE opportunity_id = ? AND kind = ?", [oppId, BRIEF_KIND]))?.v ?? 0) + 1;
    const briefId = id("brf");
    await tx.run("INSERT INTO briefs (id, opportunity_id, kind, version, source, run_id, data, created_by, created_at) VALUES (?,?,?,?,?,?,?,?,?)", [briefId, oppId, BRIEF_KIND, v, source, runId, JSON.stringify(data), actor.id, now()]);
    return { briefId, version: v };
  });
}

export async function listBriefs(db: Db, actor: Actor, oppId: string): Promise<BriefRow[]> {
  assertStaff(actor, "crm.read");
  const rows = await db.all<Omit<BriefRow, "data"> & { data: string }>(
    "SELECT b.id, b.opportunity_id, b.kind, b.version, b.source, b.run_id, b.data, b.created_by, b.created_at, u.name AS author FROM briefs b LEFT JOIN users u ON u.id = b.created_by WHERE b.opportunity_id = ? AND b.kind = ? ORDER BY b.version DESC",
    [oppId, BRIEF_KIND],
  );
  return rows.map((r) => ({ ...r, version: Number(r.version), data: json<BriefData>(r.data, null as never) }));
}

export type GenerateResult = { outcome: RunOutcome<OpportunityBrief>; version: number | null };

/** Generate a brief (staff with intelligence.run, or the system for an automatic draft). */
export async function generateBrief(db: Db, actor: Actor, oppId: string, opts: { automatic?: boolean } = {}): Promise<GenerateResult> {
  if (actor.kind !== "system") assertStaff(actor, "intelligence.run");
  const ctx = await opportunityContext(db, oppId);
  const outcome = await runTask(db, actor, opportunityBriefPrompt, { opportunity: `${ctx.opp.ref} — ${ctx.opp.title}`, inputs: ctx.inputs }, { companyId: ctx.opp.company_id, opportunityId: oppId, kind: "opportunity", id: oppId });
  if (outcome.status !== "ok" || !outcome.output) {
    await record(db, actor, { kind: "intelligence.brief.failed", summary: `Opportunity brief not generated (${outcome.status}): ${short(outcome.error ?? "", 200)}`, opportunityId: oppId, companyId: ctx.opp.company_id, entity: { kind: "ai_run", id: outcome.runId } });
    return { outcome, version: null };
  }
  const data: BriefData = {
    format: "opportunity-brief@1",
    provider: outcome.provider,
    model: outcome.model,
    prompt: outcome.prompt,
    runId: outcome.runId,
    test: outcome.provider === "test",
    prepared: opts.automatic ? "automatic" : "staff",
    generatedAt: now(),
    inputs: ctx.inputs.map((x) => ({ id: x.id, label: x.label, excerpt: short(x.text, 600) })),
    content: outcome.output,
  };
  const { briefId, version } = await insertBrief(db, actor, oppId, "ai", outcome.runId, data);
  await record(db, actor, {
    kind: "intelligence.brief.generated",
    summary: `Opportunity brief v${version} ${opts.automatic ? "prepared automatically as a draft" : "generated"}${outcome.provider === "test" ? " (TEST provider fixture, not AI analysis)" : ""}. Review before relying on it.`,
    opportunityId: oppId,
    companyId: ctx.opp.company_id,
    entity: { kind: "brief", id: briefId },
    detail: { runId: outcome.runId, prompt: outcome.prompt },
  });
  return { outcome, version };
}

/**
 * Handler body for qualification.completed: prepare a draft brief, only when
 * a provider is configured and no brief exists yet. Never changes anything
 * else about the opportunity.
 */
export async function prepareDraftBrief(db: Db, oppId: string): Promise<string> {
  const cfg = aiConfig();
  if (cfg.provider === "none") return "no AI provider configured";
  const has = await db.get("SELECT id FROM briefs WHERE opportunity_id = ? AND kind = ?", [oppId, BRIEF_KIND]);
  if (has) return "brief already exists";
  // Wait for a queued public audit, so the draft can cite it (its completion re-runs qualification, which calls this again).
  const pending = await db.get("SELECT id FROM audits WHERE opportunity_id = ? AND status IN ('queued','running')", [oppId]);
  if (pending) return "waiting for the audit to finish";
  const recent = await db.get("SELECT id FROM ai_runs WHERE opportunity_id = ? AND task = 'opportunity.brief' AND created_by IS NULL", [oppId]);
  if (recent) return "an automatic attempt was already made";
  const r = await generateBrief(db, SYSTEM, oppId, { automatic: true });
  return r.version ? `draft brief v${r.version} (${r.outcome.provider})` : `not prepared: ${r.outcome.status}`;
}

export type BriefEdits = {
  summary: string;
  requirements: string[];
  challenges: string[];
  missing: string[];
  questions: string[];
  engineering: string[];
  nextAction: string;
  nextReason: string;
};

/** Merge edited text into a brief: unchanged lines keep their citations and labels; new lines are marked as staff-written. */
export function applyBriefEdits(base: OpportunityBrief, e: BriefEdits): OpportunityBrief {
  const keep = (orig: Point[], lines: string[]): Point[] =>
    lines.map((text) => orig.find((o) => o.text.trim() === text.trim()) ?? ({ text, label: "recommendation", cites: [], by: "staff" } as Point & { by: string }));
  const split = (l: string) => {
    const m = l.split(/\s+[—-]\s+/);
    return { item: m[0].trim(), why: m.slice(1).join(" — ").trim() };
  };
  return {
    ...base,
    summary: e.summary.trim() === base.summary.text.trim() ? base.summary : { text: e.summary.trim(), cites: [] },
    requirements: keep(base.requirements, e.requirements),
    challenges: keep(base.challenges, e.challenges),
    engineering: keep(base.engineering, e.engineering),
    missingInformation: e.missing.map((l) => base.missingInformation.find((m) => `${m.item} — ${m.why}`.trim() === l.trim() || m.item.trim() === l.trim()) ?? { ...split(l), cites: [] }),
    discoveryQuestions: e.questions.map((q) => base.discoveryQuestions.find((x) => x.question.trim() === q.trim()) ?? { question: q.trim(), why: "Added by staff.", cites: [] }),
    nextAction: e.nextAction.trim() === base.nextAction.action.trim() && e.nextReason.trim() === base.nextAction.reason.trim() ? base.nextAction : { action: e.nextAction.trim(), reason: e.nextReason.trim(), cites: [] },
  };
}

/** Save an edited brief as a new version (source "edited"); the edited-from version is kept. */
export async function saveEditedBrief(db: Db, actor: Actor, oppId: string, baseVersion: number, edits: BriefEdits, note = "") {
  assertStaff(actor, "intelligence.run");
  const base = await db.get<{ id: string; version: number; run_id: string | null; data: string }>("SELECT id, version, run_id, data FROM briefs WHERE opportunity_id = ? AND kind = ? AND version = ?", [oppId, BRIEF_KIND, baseVersion]);
  if (!base) throw new Error("That brief version does not exist.");
  const d = json<BriefData>(base.data, null as never);
  if (!edits.summary.trim()) throw new Error("The summary cannot be empty.");
  const content = applyBriefEdits(d.content, edits);
  const data: BriefData = { ...d, content, prepared: "edit", generatedAt: now(), basedOn: Number(base.version), note: note.slice(0, 300) || undefined };
  const opp = (await db.get<{ company_id: string }>("SELECT company_id FROM opportunities WHERE id = ?", [oppId]))!;
  const { briefId, version } = await insertBrief(db, actor, oppId, "edited", base.run_id, data);
  await record(db, actor, { kind: "intelligence.brief.edited", summary: `Opportunity brief v${version} saved (edited from v${base.version})${note ? `: ${short(note, 160)}` : ""}.`, opportunityId: oppId, companyId: opp.company_id, entity: { kind: "brief", id: briefId } });
  return version;
}

/* ---- Audit findings → brief / proposal ------------------------------------ */

async function auditFindings(db: Db, oppId: string, auditId: string, ids: string[]): Promise<{ findings: AuditFinding[]; url: string }> {
  const a = await db.get<{ opportunity_id: string; result: string | null; url: string }>("SELECT opportunity_id, result, url FROM audits WHERE id = ?", [auditId]);
  if (!a || a.opportunity_id !== oppId) throw new Error("Audit not found for this opportunity.");
  const r = json<AuditResult | null>(a.result, null);
  const list = (r?.detailed ?? []).filter((f) => ids.includes(f.id));
  if (!list.length) throw new Error("Choose at least one finding.");
  return { findings: list, url: r?.finalUrl ?? a.url };
}

/** Add selected audit findings to the opportunity brief as engineering considerations (a new version). */
export async function addFindingsToBrief(db: Db, actor: Actor, oppId: string, auditId: string, findingIds: string[]) {
  assertStaff(actor, "intelligence.run");
  const { findings } = await auditFindings(db, oppId, auditId, findingIds);
  const latest = await db.get<{ version: number; run_id: string | null; data: string }>("SELECT version, run_id, data FROM briefs WHERE opportunity_id = ? AND kind = ? ORDER BY version DESC", [oppId, BRIEF_KIND]);
  const points: Point[] = findings.map((f) => ({ text: `${f.title}: ${f.action}`, label: isVerifiedFinding(f) ? "verified" : "assumption", cites: [`audit:${f.id}`] }));
  const inputs = findings.map((f) => ({ id: `audit:${f.id}`, label: `Public audit finding (${f.basis})`, excerpt: short(`${f.title}. Evidence: ${f.evidence.snippet} [${f.evidence.selector}] on ${f.sourceUrl}`, 600) }));
  let data: BriefData;
  let source: BriefRow["source"];
  if (latest) {
    const d = json<BriefData>(latest.data, null as never);
    const have = new Set(d.content.engineering.flatMap((p) => p.cites));
    const fresh = points.filter((p) => !have.has(p.cites[0]));
    if (!fresh.length) return Number(latest.version);
    data = { ...d, content: { ...d.content, engineering: [...d.content.engineering, ...fresh] }, inputs: [...d.inputs.filter((x) => !inputs.some((y) => y.id === x.id)), ...inputs], prepared: "edit", generatedAt: now(), basedOn: Number(latest.version), note: `Added ${fresh.length} audit finding(s).` };
    source = "edited";
  } else {
    // No brief yet: a rules-only brief that carries the findings, so they are not lost.
    data = {
      format: "opportunity-brief@1",
      provider: "rules",
      model: "",
      prompt: null,
      runId: null,
      test: false,
      prepared: "edit",
      generatedAt: now(),
      inputs,
      note: "Created from audit findings; no generated brief yet.",
      content: { summary: { text: "Audit findings collected for this opportunity. No brief has been generated yet.", cites: [] }, requirements: [], challenges: [], missingInformation: [], qualification: { fit: "unclear", readiness: "unclear", reasoning: "Not assessed: see the rules-based qualification.", agreesWithRules: true, differences: "", cites: [] }, discoveryQuestions: [], serviceRecommendations: [], engineering: points, nextAction: { action: "Review the findings with the opportunity owner.", reason: "Added from the public audit.", cites: [] } },
    };
    source = "rules";
  }
  const opp = (await db.get<{ company_id: string }>("SELECT company_id FROM opportunities WHERE id = ?", [oppId]))!;
  const { briefId, version } = await insertBrief(db, actor, oppId, source, latest?.run_id ?? null, data);
  await record(db, actor, { kind: "intelligence.brief.findings", summary: `${findings.length} audit finding(s) added to the opportunity brief (v${version}).`, opportunityId: oppId, companyId: opp.company_id, entity: { kind: "brief", id: briefId } });
  return version;
}

/** Copy selected findings into a proposal as scope suggestions — a new proposal version through saveVersion. */
export async function findingsToProposal(db: Db, actor: Actor, proposalId: string, auditId: string, findingIds: string[]) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  const { findings } = await auditFindings(db, p.opportunity_id, auditId, findingIds);
  const v = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const content = json<ProposalContent>(v?.content, null as never);
  if (!content) throw new Error("The proposal has no current version.");
  const additions = findings.map((f) => `${f.action} (observed on the public website: ${f.title.toLowerCase()})`).filter((x) => !content.scope.includes(x));
  if (!additions.length) return p.current_version;
  const unverified = findings.filter((f) => !isVerifiedFinding(f)).length;
  return saveVersion(db, actor, proposalId, { ...content, scope: [...content.scope, ...additions] }, `Scope suggestions from audit findings (${additions.length})${unverified ? `; ${unverified} need verification before approval` : ""}`, (content as { drafting?: Drafting }).drafting === "rules" || !(content as { drafting?: Drafting }).drafting ? "edited" : (content as { drafting?: Drafting }).drafting);
}

/* ---- AI proposal drafting ------------------------------------------------- */

type ServiceRow = { key: string; name: string; description: string; deliverables: string | null; pricing_status: string; price_low_cents: number | string | null; price_high_cents: number | string | null };

export type DraftResult = { outcome: RunOutcome<ProposalDraft>; version: number | null; pricing: string[] };

/**
 * Draft a tailored proposal as a new version. Text from the model; amounts
 * only from approved catalog pricing (a fixed approved price fills the line;
 * a range or unapproved price leaves it empty for commercial review). Legal
 * and commercial terms are carried over from the current version.
 */
export async function draftProposalWithAi(db: Db, actor: Actor, proposalId: string): Promise<DraftResult> {
  assertStaff(actor, "intelligence.run");
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (["accepted", "declined", "withdrawn"].includes(p.status)) throw new Error("This proposal is closed; create a new one.");
  const v = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const current = json<ProposalContent>(v?.content, null as never);
  if (!current) throw new Error("The proposal has no current version.");
  const ctx = await opportunityContext(db, p.opportunity_id, { verifiedFindingsOnly: true });
  const services = await db.all<ServiceRow>("SELECT key, name, description, deliverables, pricing_status, price_low_cents, price_high_cents FROM services WHERE active = 1 ORDER BY position, name").catch(() => [] as ServiceRow[]);
  const catalog: CatalogService[] = services.map((s) => ({ key: s.key, name: s.name, description: s.description, deliverables: (() => {
    const d = json<unknown>(s.deliverables, s.deliverables);
    return Array.isArray(d) ? d.join("; ") : typeof d === "string" ? d : "";
  })() }));
  const prompt = proposalDraftPrompt(services.map((s) => s.key));
  const mod = MODULES[p.module]?.label ?? p.module;
  const outcome = await runTask(
    db,
    actor,
    prompt,
    {
      module: mod,
      inputs: ctx.inputs,
      services: catalog,
      current: { executiveSummary: current.executiveSummary, understanding: current.understanding, solution: current.solution, approach: current.approach, scope: current.scope, deliverables: current.deliverables, exclusions: current.exclusions, phases: current.phases },
    },
    { companyId: p.company_id, opportunityId: p.opportunity_id, proposalId, kind: "proposal", id: proposalId },
  );
  if (outcome.status !== "ok" || !outcome.output) {
    await record(db, actor, { kind: "intelligence.proposal.failed", summary: `AI proposal draft for ${p.ref} not produced (${outcome.status}): ${short(outcome.error ?? "", 200)}`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "ai_run", id: outcome.runId } });
    return { outcome, version: null, pricing: [] };
  }
  const d = outcome.output;
  const pricing: string[] = [];
  const dollars = (c: number) => `$${(c / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  const lines = d.lines.map((l) => {
    const svc = services.find((s) => s.key === l.service);
    const low = svc?.price_low_cents == null ? null : Number(svc.price_low_cents);
    const high = svc?.price_high_cents == null ? null : Number(svc.price_high_cents);
    if (svc && svc.pricing_status === "approved" && low != null && (high == null || high === low)) return { label: l.label, amountCents: low, cadence: l.cadence };
    if (svc && svc.pricing_status === "approved" && low != null && high != null) pricing.push(`${l.label}: approved range ${dollars(low)}–${dollars(high)}; set the amount.`);
    else pricing.push(`${l.label}: pending commercial review${l.service === CUSTOM_LINE || !svc ? " (not a catalog service)" : " (no approved price)"}.`);
    return { label: l.label, amountCents: null, cadence: l.cadence };
  });
  const content: ProposalContent = {
    ...current,
    executiveSummary: d.executiveSummary,
    understanding: d.understanding,
    challenges: d.challenges.length ? d.challenges : current.challenges,
    solution: d.solution,
    objectives: d.objectives.length ? d.objectives : current.objectives,
    scope: d.scope,
    deliverables: d.deliverables.length ? d.deliverables : current.deliverables,
    approach: d.approach,
    phases: d.phases.length ? d.phases : current.phases,
    dependencies: d.dependencies.length ? d.dependencies : current.dependencies,
    exclusions: [...new Set([...current.exclusions, ...d.exclusions])],
    investment: { ...current.investment, lines },
  };
  const testTag = outcome.provider === "test" ? "TEST fixture draft" : "AI-assisted draft";
  const note = `${testTag} (${outcome.prompt}, run ${outcome.runId}). ${pricing.length ? `Pending commercial review: ${pricing.length} line(s) without an approved fixed price. ` : ""}Review every section before approval.`;
  const version = await saveVersion(db, actor, proposalId, content, note.slice(0, 300), outcome.provider === "test" ? "ai-test" : "ai");
  return { outcome, version, pricing };
}

/** The latest AI draft run for a proposal, with its review notes. */
export async function latestProposalDraft(db: Db, proposalId: string) {
  const r = await db.get<{ id: string; status: string; provider: string; model: string; output: string | null; error: string | null; cost_micros: number | string; created_at: string }>(
    "SELECT id, status, provider, model, output, error, cost_micros, created_at FROM ai_runs WHERE task = 'proposal.draft' AND subject_kind = 'proposal' AND subject_id = ? ORDER BY created_at DESC",
    [proposalId],
  );
  if (!r) return null;
  const out = json<{ data: ProposalDraft | null; notes: string[] } | null>(r.output, null);
  return { ...r, cost_micros: Number(r.cost_micros), reviewNotes: out?.data?.reviewNotes ?? [], notes: out?.notes ?? [] };
}

/* ---- Project Architect hand-off → CRM ------------------------------------- */

/**
 * Handler body for inquiry.submitted: when the visitor's blueprint says it
 * came from the AI planner, check the claim against the ledger. A matching
 * successful run is linked to the opportunity (so its cost rolls up there)
 * and the blueprint is relabelled; a claim with no matching run is labelled
 * as unverified and treated as visitor-provided.
 */
export async function linkArchitectBlueprint(db: Db, inquiryId: string): Promise<string> {
  const bp = await db.get<{ id: string; opportunity_id: string | null; source: string; data: string }>("SELECT id, opportunity_id, source, data FROM blueprints WHERE inquiry_id = ?", [inquiryId]);
  if (!bp || !bp.opportunity_id) return "no blueprint";
  const data = json<{ source?: string; runId?: string; detail?: unknown }>(bp.data, {});
  if (data.source !== "ai") return "rules blueprint";
  if (bp.source.startsWith("architect-ai")) return "already linked";
  const opp = (await db.get<{ company_id: string }>("SELECT company_id FROM opportunities WHERE id = ?", [bp.opportunity_id]))!;
  const run = data.runId ? await db.get<{ id: string; task: string; status: string; provider: string; opportunity_id: string | null; output: string | null; subject_kind: string | null }>("SELECT id, task, status, provider, opportunity_id, output, subject_kind FROM ai_runs WHERE id = ?", [data.runId]) : undefined;
  const valid = run && run.task === "architect.blueprint" && run.status === "ok" && run.subject_kind === "public" && !run.opportunity_id;
  if (!valid) {
    await db.run("UPDATE blueprints SET source = 'architect-ai-unverified', title = ? WHERE id = ?", ["Project Architect blueprint (claims AI origin, but no matching run was found: treat as visitor-provided)", bp.id]);
    await record(db, SYSTEM, { kind: "blueprint.unverified", summary: "The attached blueprint claims to come from the AI planner, but no matching run exists. It is labelled as visitor-provided.", opportunityId: bp.opportunity_id, companyId: opp.company_id, entity: { kind: "blueprint", id: bp.id } });
    return "unverified claim";
  }
  const original = json<{ data: unknown } | null>(run.output, null)?.data;
  const edited = JSON.stringify(sanitizeAiBlueprint(original)) !== JSON.stringify(sanitizeAiBlueprint(data.detail));
  const test = run.provider === "test";
  const title = test ? "Project Architect blueprint (TEST provider fixture, not AI analysis)" : `Project Architect blueprint (AI-assisted, preliminary${edited ? "; edited by the visitor before sending" : ""})`;
  await db.tx(async (tx) => {
    await tx.run("UPDATE ai_runs SET opportunity_id = ?, company_id = ?, subject_kind = 'blueprint', subject_id = ? WHERE id = ?", [bp.opportunity_id, opp.company_id, bp.id, run.id]);
    await classify(tx, "ai_runs", run.id, { companyId: opp.company_id, opportunityId: bp.opportunity_id, inquiryId });
    await tx.run("UPDATE blueprints SET source = ?, title = ? WHERE id = ?", [test ? "architect-ai-test" : "architect-ai", title, bp.id]);
  });
  return `linked run ${run.id}${edited ? " (edited)" : ""}`;
}
