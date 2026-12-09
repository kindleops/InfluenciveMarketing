import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { emit } from "./events";
import type { InquiryInput, OpportunityRow } from "./crm";
import { assertStaff } from "./crm";
import { companySizes, labelOf, needs as NEEDS, scopes, stackOptions, timelines } from "../content/intake";
import { PILLARS } from "../content/pillars";
import { ENGAGEMENT_LABEL } from "./lifecycle";
import type { AuditResult } from "./audit";

/**
 * Qualification — supports commercial judgment, does not replace it.
 *
 * Method `rules-v1`: deterministic analysis of what the prospect supplied
 * (and, when present, what a public audit observed). No language model is
 * involved; nothing is guessed about revenue, budget, headcount, technology
 * or decision makers. Every statement carries its provenance:
 *
 *   provided   the prospect told us (with the field it came from)
 *   verified   observed by us from a public source (with the URL)
 *   inferred   our reasoning from the above (with the reasoning)
 *   unknown    nobody knows yet — becomes a discovery question
 */
export type Provenance = "provided" | "verified" | "inferred" | "unknown";
export type Fact = { label: string; value: string; provenance: Provenance; evidence: string };
export type Qualification = {
  method: "rules-v1";
  summary: string;
  facts: Fact[];
  requirements: { text: string; provenance: Provenance; evidence: string }[];
  missing: { item: string; why: string }[];
  questions: string[];
  services: { pillar: string; label: string; href: string; reason: string }[];
  approach: string[];
  scope: { band: string; complexity: "contained" | "moderate" | "complex"; reasoning: string[] };
  readiness: { level: "ready" | "forming" | "early"; reasons: string[] };
  fit: { level: "strong" | "possible" | "weak"; reasons: string[] };
  risks: { risk: string; evidence: string }[];
  nextAction: { action: string; reason: string };
  /** Facts a person corrected or confirmed after the rules ran. Carried into later runs. */
  edits?: { label: string; previous: { value: string; provenance: Provenance } | null; by: string; at: string; note: string }[];
};

const stackLabel = (s: string) => labelOf(stackOptions, s);

export function qualify(opp: OpportunityRow, inquiry: InquiryInput | null, audit: AuditResult | null, company: { name: string; website: string | null }): Qualification {
  const needs = json<string[]>(opp.needs, []);
  const systems = json<string[]>(opp.systems, []).map(stackLabel);
  const d = inquiry?.details;
  const bp = inquiry?.context?.blueprint as { components?: string[]; guardrails?: string[]; constraints?: string[]; pillars?: string[] } | undefined;

  const facts: Fact[] = [
    { label: "Company", value: company.name, provenance: "provided", evidence: "Intake: company" },
    { label: "Company size", value: opp.size_band ? labelOf(companySizes, opp.size_band) : "Not given", provenance: opp.size_band ? "provided" : "unknown", evidence: "Intake: company size (self-reported band)" },
    { label: "Website", value: company.website ?? "Not given", provenance: company.website ? "provided" : "unknown", evidence: "Intake: website" },
    { label: "Investment range", value: opp.scope_band ? labelOf(scopes, opp.scope_band) : "Not given", provenance: opp.scope_band ? "provided" : "unknown", evidence: "Intake: scope (a range the prospect chose, not a budget commitment)" },
    { label: "Timeline", value: opp.timeline ? labelOf(timelines, opp.timeline) : "Not given", provenance: opp.timeline ? "provided" : "unknown", evidence: "Intake: timeline" },
    { label: "Systems in use", value: systems.length ? systems.join(", ") : "Not given", provenance: systems.length ? "provided" : "unknown", evidence: "Intake: current tech stack" },
    { label: "Revenue", value: "Unknown", provenance: "unknown", evidence: "Not supplied and not looked up" },
    { label: "Decision maker", value: "Unknown", provenance: "unknown", evidence: "Not supplied" },
  ];
  if (inquiry?.role) facts.push({ label: "Contact's role", value: inquiry.role, provenance: "provided", evidence: "Intake: role" });
  if (audit) {
    if (audit.technology.length) facts.push({ label: "Public site technology", value: audit.technology.map((t) => t.name).join(", "), provenance: "verified", evidence: `Observed on ${audit.finalUrl}` });
    facts.push({ label: "Public site checks", value: `${audit.findings.filter((f) => f.severity !== "info").length} findings`, provenance: "verified", evidence: `Public audit of ${audit.finalUrl}` });
  }

  const requirements: Qualification["requirements"] = [
    { text: opp.problem ?? "Not stated", provenance: "provided", evidence: "Intake: what they're building or changing" },
    ...needs.map((n) => ({ text: `Wants help with ${labelOf(NEEDS, n).toLowerCase()}`, provenance: "provided" as const, evidence: "Intake: needs" })),
  ];
  if (d?.challenges) requirements.push({ text: d.challenges.slice(0, 400), provenance: "provided", evidence: "Intake: current challenges" });
  if (d?.outcomes) requirements.push({ text: d.outcomes.slice(0, 400), provenance: "provided", evidence: "Intake: desired outcomes" });
  if (bp?.components?.length) requirements.push({ text: `Blueprint proposes: ${bp.components.slice(0, 6).join("; ")}`, provenance: "inferred", evidence: "Project Architect rules applied to the visitor's answers" });

  const missing: Qualification["missing"] = [];
  if (!d?.outcomes) missing.push({ item: "Desired outcomes", why: "Needed to define success and acceptance criteria." });
  if (!d?.challenges) missing.push({ item: "Current challenges in their words", why: "Grounds the proposal in their problem, not ours." });
  if (!systems.length) missing.push({ item: "Systems in use", why: "Integrations drive scope and risk." });
  if (!company.website) missing.push({ item: "Company website", why: "Required for a public audit." });
  if (opp.scope_band === "unsure" || !opp.scope_band) missing.push({ item: "Investment range", why: "Shapes the size of the first phase." });
  missing.push({ item: "Decision process and decision maker", why: "Never assumed; ask directly." });

  const automation = needs.includes("automation") || needs.includes("ai");
  const questions = [
    "Walk us through the process as it runs today, including the exceptions.",
    "Who decides, and what would they need to see to say yes?",
    automation ? "Which steps are rules-based, and where does a person's judgment matter?" : null,
    automation ? "What data would an agent need to read, and what may it change?" : null,
    automation ? "Who should approve actions before anything leaves the company?" : null,
    systems.length ? `How are ${systems.slice(0, 3).join(", ")} administered, and who can grant scoped access?` : "Which systems does this work run through?",
    needs.includes("website") ? "What should the site do for the business that it doesn't today?" : null,
    needs.includes("seo") || needs.includes("growth") ? "Which channels bring customers today, and how is that measured?" : null,
    !d?.outcomes ? "What would make this clearly worth it in six months?" : null,
    opp.timeline === "asap" ? "What is driving the urgency, and is there a fixed date?" : null,
  ].filter((q): q is string => Boolean(q));

  const pillarOf = (need: string) => NEEDS.find((n) => n.id === need)?.pillar ?? null;
  const services: Qualification["services"] = [];
  const pick = (pillarId: string, labelMatch: RegExp, reason: string) => {
    const p = PILLARS.find((x) => x.id === pillarId);
    const s = p?.services.find((x) => labelMatch.test(x.label));
    if (p && s && !services.some((x) => x.href === s.href)) services.push({ pillar: p.name, label: s.label, href: s.href, reason });
  };
  if (needs.includes("ai")) pick("automate", /agent/i, "Asked for AI.");
  if (needs.includes("automation")) pick("automate", /workflow/i, "Asked for automation.");
  if (needs.includes("automation") && systems.length >= 2) pick("automate", /AI automation/i, `Work spans ${systems.length} systems.`);
  if (needs.includes("product")) pick("build", /Web app/i, "Asked for a product.");
  if (needs.includes("website")) pick("build", /Web design|Front-end/i, "Asked for a website.");
  if (automation && systems.length >= 2) pick("build", /Back-end/i, "Integrations between systems need a reliable back end.");
  if (needs.includes("seo")) pick("grow", /^SEO$/i, "Asked for SEO.");
  if (needs.includes("growth")) pick("grow", /Conversion|Marketing automation/i, "Asked for growth.");

  const complexityScore = (automation ? 2 : 0) + Math.min(systems.length, 4) * 0.5 + (needs.length >= 3 ? 1 : 0) + (opp.scope_band === "100+" ? 1 : 0) + (bp?.constraints?.includes("sensitive") ? 1 : 0);
  const complexity = complexityScore >= 4 ? "complex" : complexityScore >= 2 ? "moderate" : "contained";
  const scopeReasoning = [
    automation ? "Automation or AI is in scope (evaluation, approvals and monitoring add work)." : "No automation requested.",
    `${systems.length} system${systems.length === 1 ? "" : "s"} named.`,
    `${needs.length} need${needs.length === 1 ? "" : "s"} selected.`,
    bp?.constraints?.includes("sensitive") ? "Sensitive data declared in the blueprint." : null,
  ].filter((x): x is string => Boolean(x));

  const readinessReasons: string[] = [];
  let ready = 0;
  if (opp.timeline === "asap" || opp.timeline === "1-3") (ready++, readinessReasons.push("Wants to start within three months (provided)."));
  else readinessReasons.push("Timeline is later or exploratory (provided).");
  if (opp.scope_band && opp.scope_band !== "unsure") (ready++, readinessReasons.push("Chose an investment range (provided)."));
  else readinessReasons.push("No investment range yet.");
  if (d?.outcomes) (ready++, readinessReasons.push("Described the outcomes they want (provided)."));
  const readiness = ready >= 3 ? "ready" : ready >= 2 ? "forming" : "early";

  const fitReasons: string[] = [];
  const pillarsHit = new Set(needs.map(pillarOf).filter(Boolean));
  if (pillarsHit.size) fitReasons.push(`Needs map to ${[...pillarsHit].join(", ")} (inferred from the needs they chose).`);
  if (needs.includes("unsure")) fitReasons.push("They are unsure what they need; discovery decides.");
  if (opp.scope_band === "10-25" && complexity === "complex") fitReasons.push("Stated range looks small for the complexity described (inferred). Discuss phasing.");
  const fit: Qualification["fit"]["level"] = !needs.length ? "weak" : needs.every((n) => n === "brand") ? "possible" : opp.scope_band === "10-25" && complexity === "complex" ? "possible" : "strong";

  const risks: Qualification["risks"] = [];
  if (opp.timeline === "asap" && complexity === "complex") risks.push({ risk: "Urgent timeline with a complex scope.", evidence: "Timeline: as soon as possible; complexity inferred as complex." });
  if (bp?.constraints?.includes("sensitive")) risks.push({ risk: "Sensitive data in scope; data handling review needed before build.", evidence: "Blueprint constraint: sensitive data." });
  if (systems.some((s) => /spreadsheet|excel|sheets/i.test(s))) risks.push({ risk: "Spreadsheets as a system of record; data quality unknown.", evidence: "Systems in use (provided)." });
  if (audit?.blocked) risks.push({ risk: "The public site could not be audited.", evidence: audit.blocked });

  const approach =
    opp.engagement_type === "ai_automation" || opp.engagement_type === "enterprise"
      ? ["Map one process with the people who run it.", "Prototype on real (or representative) data with a person approving every external action.", "Evaluate against their own cases before widening.", "Launch to a small group, monitor, then expand."]
      : opp.engagement_type === "seo_growth"
        ? ["Baseline from their analytics and Search Console (with access granted).", "Technical audit and opportunity list.", "Monthly implementation and reporting against agreed measures."]
        : ["Discovery and a short written plan.", "Design and build in increments they can review.", "Launch with monitoring, then optimize."];

  const nextAction =
    fit === "weak"
      ? { action: "Decide whether to pursue", reason: "The request does not clearly match what we deliver." }
      : company.website && !audit
        ? { action: "Run the public website audit, then schedule discovery", reason: "A website is on record and no audit exists yet." }
        : { action: "Schedule a discovery call", reason: "Enough is known to prepare; the open questions need a conversation." };

  const summary = `${company.name} wants ${needs.length ? needs.map((n) => labelOf(NEEDS, n).toLowerCase()).join(", ") : "help"}: “${(opp.problem ?? "").slice(0, 160)}”. Engagement shape: ${ENGAGEMENT_LABEL[opp.engagement_type].toLowerCase()} (inferred). Readiness ${readiness}, complexity ${complexity} (both inferred from what they supplied).`;

  return {
    method: "rules-v1",
    summary,
    facts,
    requirements,
    missing,
    questions,
    services,
    approach,
    scope: { band: opp.scope_band ? labelOf(scopes, opp.scope_band) : "Not given", complexity, reasoning: scopeReasoning },
    readiness: { level: readiness, reasons: readinessReasons },
    fit: { level: fit, reasons: fitReasons },
    risks,
    nextAction,
  };
}

/** Run and store a new qualification version. Safe to call repeatedly. */
export async function runQualification(db: Db, actor: Actor, oppId: string) {
  if (actor.kind !== "system") assertStaff(actor, "crm.write");
  const opp = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!opp) throw new Error("Opportunity not found.");
  const company = (await db.get<{ name: string; website: string | null }>("SELECT name, website FROM companies WHERE id = ?", [opp.company_id]))!;
  const inq = await db.get<{ payload: string }>("SELECT payload FROM inquiries WHERE opportunity_id = ? AND status <> 'duplicate' ORDER BY received_at DESC", [oppId]);
  const audit = await db.get<{ result: string }>("SELECT result FROM audits WHERE opportunity_id = ? AND status = 'completed' ORDER BY completed_at DESC", [oppId]);
  const result = qualify(opp, json<InquiryInput | null>(inq?.payload, null), json<AuditResult | null>(audit?.result, null), company);
  // Facts a person edited survive a re-run: the person's statement wins over the rules.
  const prev = await db.get<{ result: string }>("SELECT result FROM qualifications WHERE opportunity_id = ? ORDER BY version DESC", [oppId]);
  const prevQ = json<Qualification | null>(prev?.result ?? null, null);
  if (prevQ?.edits?.length) {
    for (const e of prevQ.edits) {
      const edited = prevQ.facts.find((f) => f.label === e.label);
      if (!edited) continue;
      const i = result.facts.findIndex((f) => f.label === e.label);
      if (i >= 0) result.facts[i] = edited;
      else result.facts.push(edited);
    }
    result.edits = prevQ.edits;
  }
  return db.tx(async (tx) => {
    const v = Number((await tx.get<{ v: number | null }>("SELECT MAX(version) AS v FROM qualifications WHERE opportunity_id = ?", [oppId]))?.v ?? 0) + 1;
    await tx.run("INSERT INTO qualifications (id, opportunity_id, version, method, result, created_by, created_at) VALUES (?,?,?,?,?,?,?)", [id("qal"), oppId, v, result.edits?.length ? "rules-v1+edited" : result.method, JSON.stringify(result), actor.id, now()]);
    await tx.run("UPDATE opportunities SET next_action = ?, updated_at = ? WHERE id = ? AND stage = 'new'", [result.nextAction.action, now(), oppId]);
    await record(tx, actor, { kind: "qualification.completed", summary: `Qualification v${v} (rules): fit ${result.fit.level}, readiness ${result.readiness.level}, complexity ${result.scope.complexity}.`, opportunityId: oppId, companyId: opp.company_id });
    await emit(tx, { type: "qualification.completed", key: `${oppId}:v${v}`, payload: { opportunityId: oppId, version: v }, correlationId: oppId });
    return { version: v, result };
  });
}

/**
 * Correct or confirm one fact. Creates a new qualification version (the
 * rules' output is never overwritten in place) with the fact's new value,
 * the provenance the person vouches for and their evidence. Only
 * "provided" (the prospect said so) and "verified" (we checked a source)
 * can be asserted by a person; anything else stays "unknown".
 */
export async function editQualificationFact(
  db: Db,
  actor: Actor,
  oppId: string,
  input: { label: string; value: string; provenance: "provided" | "verified" | "unknown"; evidence: string },
) {
  assertStaff(actor, "crm.write");
  const label = input.label.trim().slice(0, 80);
  const value = input.value.trim().slice(0, 400);
  const evidence = input.evidence.trim().slice(0, 300);
  if (!label || !value) throw new Error("A fact needs a label and a value.");
  if (!["provided", "verified", "unknown"].includes(input.provenance)) throw new Error("Choose where the fact comes from.");
  if (input.provenance !== "unknown" && evidence.length < 3) throw new Error("Say where this comes from (e.g. discovery call on a date, a document, a public page).");
  const opp = await db.get<{ company_id: string }>("SELECT company_id FROM opportunities WHERE id = ?", [oppId]);
  if (!opp) throw new Error("Opportunity not found.");
  const latest = await db.get<{ version: number | string; result: string }>("SELECT version, result FROM qualifications WHERE opportunity_id = ? ORDER BY version DESC", [oppId]);
  const q = json<Qualification | null>(latest?.result ?? null, null);
  if (!q) throw new Error("Run qualification first; facts are edited on top of it.");
  const i = q.facts.findIndex((f) => f.label.toLowerCase() === label.toLowerCase());
  const before = i >= 0 ? q.facts[i] : null;
  const fact: Fact = { label: before?.label ?? label, value, provenance: input.provenance, evidence: `${evidence || "Not known yet"} — recorded by ${actor.name}` };
  const facts = [...q.facts];
  if (i >= 0) facts[i] = fact;
  else facts.push(fact);
  const edits = [...(q.edits ?? []).filter((e) => e.label !== fact.label), { label: fact.label, previous: before ? { value: before.value, provenance: before.provenance } : null, by: actor.name, at: now(), note: evidence }];
  const result: Qualification = { ...q, facts, edits };
  return db.tx(async (tx) => {
    const v = Number((await tx.get<{ v: number | null }>("SELECT MAX(version) AS v FROM qualifications WHERE opportunity_id = ?", [oppId]))?.v ?? 0) + 1;
    await tx.run("INSERT INTO qualifications (id, opportunity_id, version, method, result, created_by, created_at) VALUES (?,?,?,?,?,?,?)", [id("qal"), oppId, v, "rules-v1+edited", JSON.stringify(result), actor.id, now()]);
    await record(tx, actor, {
      kind: "qualification.fact_edited",
      summary: `${fact.label}: ${before ? `“${before.value}” (${before.provenance}) → ` : ""}“${value}” (${input.provenance}). Qualification v${v}.`,
      detail: { label: fact.label, before, after: fact },
      opportunityId: oppId,
      companyId: opp.company_id,
    });
    return { version: v };
  });
}
