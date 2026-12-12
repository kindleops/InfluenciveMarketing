import type { Db } from "./db";
import { id, json, nextRef, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { emit } from "./events";
import { assertStaff } from "./crm";
import type { InquiryInput, OpportunityRow } from "./crm";
import { decide } from "./policy";
import { sha256, token } from "./auth/password";
import type { Qualification } from "./qualification";
import type { AuditResult } from "./audit";
import { TEMPLATES } from "./lifecycle";
import type { EngagementType } from "./lifecycle";
import { classify } from "./classification";
import { commercialReview, getService, isPriceApprover, POLICIES } from "./catalog";
import type { CommercialIssue } from "./catalog";
import { Forbidden } from "./auth/roles";
import { checkProposalMargin, getMarginPolicy, type ProposalMarginCheck } from "./commercial/margin";

/**
 * Proposals.
 *
 *   draft → in_review → approved → shared → viewed → accepted
 *                                      ↘ changes_requested → (new version) → in_review …
 *   any open state → withdrawn; shared/viewed past expiry → expired
 *
 * A client only ever sees the approved version. Every edit creates a new
 * version and clears approval. Prices come only from operator-entered lines
 * and cannot be shared until someone with authority approves them. Drafts
 * are assembled by rules from the opportunity's own records; nothing is
 * promised that a person did not write or approve.
 */
export type ModuleId = "website" | "custom_software" | "saas" | "ai_agent" | "automation" | "seo" | "growth" | "partnership" | "enterprise";
export type Drafting = "rules" | "ai" | "ai-test" | "edited";
export const DRAFTING: Drafting[] = ["rules", "ai", "ai-test", "edited"];
export const DRAFTING_LABEL: Record<Drafting, string> = {
  rules: "Assembled by rules from records",
  ai: "AI-assisted draft — review every section",
  "ai-test": "TEST provider fixture — not AI analysis",
  edited: "Edited by a person from an AI draft",
};

/** `serviceKey` links a line to the service catalog; linked lines are checked against approved pricing. */
export type PriceLine = { label: string; amountCents: number | null; cadence: "one_time" | "monthly" | "milestone"; serviceKey?: string | null };
export type ProposalContent = {
  module: ModuleId;
  clientName: string;
  contactName: string;
  executiveSummary: string;
  understanding: string;
  challenges: string[];
  solution: string;
  objectives: string[];
  scope: string[];
  deliverables: string[];
  approach: string;
  phases: { name: string; detail: string }[];
  responsibilities: { studio: string[]; client: string[] };
  dependencies: string[];
  exclusions: string[];
  investment: { currency: string; lines: PriceLine[]; note: string };
  paymentSchedule: string[];
  acceptance: string[];
  nextSteps: string[];
  validDays: number;
  /** Provenance of this version's text: rules-assembled, AI-drafted (real or TEST provider), or a person's edit of an AI draft. */
  drafting: Drafting;
  /** Optional reading order of sections within the parts that allow reordering (see components/proposals/model.ts). */
  sectionOrder?: string[];
};

type ModuleDef = { label: string; template: EngagementType; solution: string; scope: string[]; deliverables: string[]; exclusions: string[]; client: string[]; acceptance: string[]; schedule: string[]; cadence: PriceLine["cadence"] };

export const MODULES: Record<ModuleId, ModuleDef> = {
  website: { label: "Website design and development", template: "website", cadence: "milestone", solution: "A fast, accessible website built on a maintainable codebase, structured for search and answer engines, with a clear path to contact.", scope: ["Discovery and content architecture", "Visual design for agreed page templates", "Development, CMS setup and integrations named in this proposal", "Technical SEO foundations and analytics events", "Launch and a post-launch fix window"], deliverables: ["Sitemap and content model", "Approved designs", "Production website", "Launch checklist and handover documentation"], exclusions: ["Copywriting beyond agreed pages", "Photography and video production", "Paid media management", "Ongoing hosting fees charged by third parties"], client: ["Content and brand assets on the agreed schedule", "One decision-maker for approvals", "Access to domain and hosting through provider invitations"], acceptance: ["Pages match approved designs at agreed breakpoints", "Accessibility checks pass for the agreed standard", "Agreed performance budgets met in lab testing"], schedule: ["Deposit on signature", "On design approval", "On launch"] },
  custom_software: { label: "Custom software development", template: "software", cadence: "milestone", solution: "Software built around how the business works: typed end to end, tested on every change, deployed with monitoring and documentation your team can run.", scope: ["Discovery and architecture", "Design of agreed user flows", "Front-end and back-end implementation", "Integrations named in this proposal", "Testing, deployment and handover"], deliverables: ["Architecture document", "Working software in your repository", "Automated tests and CI", "Runbook and documentation"], exclusions: ["Features not listed in scope", "Third-party license and infrastructure costs", "Data migration beyond agreed sources"], client: ["A product owner available weekly", "Access to systems through scoped accounts", "Timely review of increments"], acceptance: ["Agreed user flows work as specified", "Test suite passes in CI", "Deployed to the agreed environment"], schedule: ["Deposit on signature", "On each milestone acceptance", "On final acceptance"] },
  saas: { label: "SaaS product development", template: "software", cadence: "milestone", solution: "A first release of the product with accounts, roles, billing hooks and the core workflow, built to be extended.", scope: ["Product discovery and scope for the first release", "Authentication, organizations and roles", "Core workflow implementation", "Admin and operational tooling", "Deployment, monitoring and analytics"], deliverables: ["Release plan", "Production application", "Admin tools", "Technical documentation"], exclusions: ["Mobile apps unless listed", "Marketing site unless listed", "Third-party subscription costs"], client: ["Decisions on scope within agreed timeframes", "Test users for acceptance", "Accounts with payment and email providers"], acceptance: ["First-release scope works end to end", "Roles and data isolation verified", "Deployed with monitoring"], schedule: ["Deposit on signature", "On each milestone acceptance", "On release"] },
  ai_agent: { label: "AI agent implementation", template: "ai_automation", cadence: "milestone", solution: "An agent that uses a small set of well-defined tools on your systems, with permissions, approvals for consequential actions, evaluations on your own cases and a record of every run.", scope: ["Operational discovery and process mapping", "Tool and permission design", "Agent implementation with human approval steps", "Evaluation set from your real or representative cases", "Controlled deployment, monitoring and tuning"], deliverables: ["Process map and agent design", "Working agent connected to agreed systems", "Evaluation report against agreed thresholds", "Monitoring, run log and runbook"], exclusions: ["Actions outside the agreed tool list", "Model provider usage fees", "Guarantees of model accuracy beyond the agreed evaluation"], client: ["Process owners available for mapping and review", "Scoped credentials through your admin consoles", "Named approvers for human-in-the-loop steps"], acceptance: ["Meets the agreed evaluation thresholds on the test set", "Approval steps enforced for agreed actions", "Monitoring and run history available"], schedule: ["Deposit on signature", "On evaluation sign-off", "On controlled deployment"] },
  automation: { label: "Business automation", template: "ai_automation", cadence: "milestone", solution: "Workflows across the tools you already use, with retries, alerts and a named owner for every exception.", scope: ["Process mapping", "Workflow design and build", "Integration with agreed systems", "Error handling, alerts and logging", "Handover and training"], deliverables: ["Workflow specifications", "Running automations", "Monitoring and alerting", "Documentation"], exclusions: ["Systems not named in scope", "Third-party subscription costs"], client: ["Process owners for mapping", "Scoped access to systems"], acceptance: ["Agreed workflows run on live inputs", "Failures alert the named owner"], schedule: ["Deposit on signature", "On go-live"] },
  seo: { label: "SEO and search visibility", template: "seo_growth", cadence: "monthly", solution: "Technical foundations, content architecture and structured data for search and AI answers, measured in your own Search Console and analytics.", scope: ["Baseline and technical audit", "Prioritized opportunity list", "Monthly implementation", "Content briefs and on-page improvements", "Monthly reporting"], deliverables: ["Baseline report", "Technical audit", "Monthly report"], exclusions: ["Guaranteed rankings or traffic", "Paid link buying", "Content volumes beyond the agreed plan"], client: ["Search Console and analytics access", "Timely approval of on-site changes"], acceptance: ["Monthly work delivered as planned and reported"], schedule: ["Monthly in advance"] },
  growth: { label: "Growth infrastructure", template: "seo_growth", cadence: "monthly", solution: "Tracking, conversion paths and lifecycle automation connected to the systems you run, so growth is measured and repeatable.", scope: ["Analytics and event tracking", "Conversion path improvements", "Lifecycle sequences", "Monthly experiments and reporting"], deliverables: ["Measurement plan", "Implemented tracking", "Experiment log", "Monthly report"], exclusions: ["Media spend", "Guaranteed outcomes"], client: ["Access to analytics and marketing tools", "Approval of customer-facing copy"], acceptance: ["Agreed tracking verified", "Monthly work delivered and reported"], schedule: ["Monthly in advance"] },
  partnership: { label: "Ongoing strategic partnership", template: "general", cadence: "monthly", solution: "A standing senior team across build, automate and grow, working from a shared roadmap with monthly priorities.", scope: ["Quarterly roadmap", "Monthly priorities and delivery", "Monitoring and maintenance of delivered systems", "Monthly review"], deliverables: ["Roadmap", "Monthly delivery report"], exclusions: ["Work beyond the agreed monthly capacity", "Third-party costs"], client: ["A sponsor for monthly priorities"], acceptance: ["Monthly priorities delivered or re-planned in writing"], schedule: ["Monthly in advance"] },
  enterprise: { label: "Enterprise transformation", template: "enterprise", cadence: "milestone", solution: "A phased program: discovery across departments, a target architecture, and implementation waves with governance, security review and measured rollout.", scope: ["Mobilization and governance", "Cross-department operational discovery", "Target architecture and roadmap", "Implementation waves", "Security review and controlled rollout"], deliverables: ["Discovery report", "Target architecture", "Roadmap", "Wave deliverables per statement of work"], exclusions: ["Waves not yet scoped in a statement of work", "Third-party license costs"], client: ["Executive sponsor and steering group", "Security and procurement requirements up front", "Department leads available for discovery"], acceptance: ["Each wave accepted against its statement of work"], schedule: ["Per wave, as set in each statement of work"] },
};

export const moduleFor = (t: EngagementType, needs: string[]): ModuleId =>
  t === "website" ? "website" : t === "software" ? "custom_software" : t === "ai_automation" ? (needs.includes("ai") ? "ai_agent" : "automation") : t === "seo_growth" ? (needs.includes("seo") ? "seo" : "growth") : t === "enterprise" ? "enterprise" : "partnership";

export function draftContent(
  opp: OpportunityRow,
  company: { name: string },
  contactName: string,
  inquiry: InquiryInput | null,
  q: Qualification | null,
  audit: AuditResult | null,
  blueprint: { components?: string[]; guardrails?: string[] } | null,
  module: ModuleId,
): ProposalContent {
  const m = MODULES[module];
  const challenges = [
    ...(inquiry?.details.challenges ? [inquiry.details.challenges.slice(0, 300)] : []),
    ...(audit?.findings.filter((f) => f.severity === "high" || f.severity === "medium").slice(0, 4).map((f) => `${f.title} (observed on your public site)`) ?? []),
  ];
  return {
    module,
    clientName: company.name,
    contactName,
    executiveSummary: `${company.name} asked for help with: “${(opp.problem ?? "").slice(0, 240)}”. This proposal sets out a ${m.label.toLowerCase()} engagement to address it: what we would do, in what order, what we need from you, and what it costs.`,
    understanding: [opp.problem, inquiry?.details.outcomes ? `You want: ${inquiry.details.outcomes}` : null].filter(Boolean).join("\n\n") || "To be completed from discovery notes.",
    challenges: challenges.length ? challenges : ["To be completed from discovery notes."],
    solution: [m.solution, blueprint?.components?.length ? `Components we propose: ${blueprint.components.slice(0, 8).join("; ")}.` : null].filter(Boolean).join(" "),
    objectives: inquiry?.details.outcomes ? [inquiry.details.outcomes.slice(0, 300)] : ["To be agreed in discovery."],
    scope: m.scope,
    deliverables: m.deliverables,
    approach: q?.approach.join(" ") ?? "Discovery, then incremental delivery with reviews at each phase.",
    phases: TEMPLATES[m.template].phases.map((p) => ({ name: p, detail: "" })),
    responsibilities: { studio: ["A named lead and the people doing the work", "Weekly written updates", "Delivery to the acceptance criteria below"], client: m.client },
    dependencies: [...(blueprint?.guardrails?.slice(0, 4) ?? []), "Timely access and decisions on the client side"],
    exclusions: m.exclusions,
    investment: { currency: "USD", lines: [{ label: m.label, amountCents: null, cadence: m.cadence }], note: "Prices are set by the studio and approved before this proposal is shared. Third-party costs are billed at cost unless stated." },
    paymentSchedule: m.schedule,
    acceptance: m.acceptance,
    nextSteps: ["Questions or changes: reply from this page.", "To proceed: accept this proposal. We then send an agreement for signature; acceptance here is not a signature."],
    validDays: 30,
    drafting: "rules",
  };
}

export type ProposalRow = {
  id: string;
  ref: string;
  opportunity_id: string;
  company_id: string;
  title: string;
  module: ModuleId;
  status: "draft" | "in_review" | "approved" | "shared" | "viewed" | "changes_requested" | "accepted" | "declined" | "expired" | "withdrawn";
  current_version: number;
  approved_version: number | null;
  approved_by: string | null;
  approved_at: string | null;
  share_hash: string | null;
  shared_at: string | null;
  shared_version: number | null;
  expires_at: string | null;
  first_viewed_at: string | null;
  accepted_at: string | null;
  acceptance: string | null;
  created_at: string;
  updated_at: string;
  /** Estimated cost to deliver what the lines price, whole cents; null = not entered (margin not checked). */
  delivery_cost_cents?: number | null;
  margin_exception_reason?: string | null;
  margin_exception_by?: string | null;
  margin_exception_at?: string | null;
  margin_exception_total_cents?: number | null;
  margin_exception_cost_cents?: number | null;
};

export function validateForApproval(c: ProposalContent): string[] {
  const p: string[] = [];
  if (!c.investment.lines.length) p.push("Add at least one investment line.");
  if (c.investment.lines.some((l) => l.amountCents == null || !Number.isFinite(l.amountCents) || l.amountCents < 0)) p.push("Every investment line needs an amount.");
  const placeholder = /To be (completed|agreed)/;
  const texts = [c.understanding, c.executiveSummary, c.solution, c.approach, ...c.challenges, ...c.objectives, ...c.scope, ...c.deliverables];
  if (texts.some((x) => placeholder.test(x))) p.push("Replace the “to be completed / to be agreed” placeholders.");
  if (!c.acceptance.length) p.push("State acceptance criteria.");
  return p;
}

export async function createProposal(db: Db, actor: Actor, oppId: string, module?: ModuleId) {
  assertStaff(actor, "proposal.write");
  const opp = await db.get<OpportunityRow>("SELECT * FROM opportunities WHERE id = ?", [oppId]);
  if (!opp) throw new Error("Opportunity not found.");
  const company = (await db.get<{ name: string }>("SELECT name FROM companies WHERE id = ?", [opp.company_id]))!;
  const contact = opp.contact_id ? await db.get<{ name: string }>("SELECT name FROM contacts WHERE id = ?", [opp.contact_id]) : undefined;
  const inq = await db.get<{ payload: string }>("SELECT payload FROM inquiries WHERE opportunity_id = ? AND status <> 'duplicate' ORDER BY received_at DESC", [oppId]);
  const q = await db.get<{ result: string }>("SELECT result FROM qualifications WHERE opportunity_id = ? ORDER BY version DESC", [oppId]);
  const a = await db.get<{ result: string }>("SELECT result FROM audits WHERE opportunity_id = ? AND status = 'completed' ORDER BY completed_at DESC", [oppId]);
  const b = await db.get<{ data: string }>("SELECT data FROM blueprints WHERE opportunity_id = ? ORDER BY created_at DESC", [oppId]);
  const mod = module && module in MODULES ? module : moduleFor(opp.engagement_type, json<string[]>(opp.needs, []));
  const content = draftContent(opp, company, contact?.name ?? "", json(inq?.payload, null), json(q?.result, null), json(a?.result, null), json(b?.data, null), mod);
  const proposalId = id("pro");
  const t = now();
  await db.tx(async (tx) => {
    const ref = await nextRef(tx, "proposal", "PRO");
    await tx.run("INSERT INTO proposals (id, ref, opportunity_id, company_id, title, module, status, current_version, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?, 'draft', 1, ?, ?, ?)", [proposalId, ref, oppId, opp.company_id, `${MODULES[mod].label} for ${company.name}`, mod, actor.id, t, t]);
    await tx.run("INSERT INTO proposal_versions (id, proposal_id, version, content, note, created_by, created_at) VALUES (?,?,1,?,?,?,?)", [id("prv"), proposalId, JSON.stringify(content), "Drafted from opportunity records (rules)", actor.id, t]);
    await classify(tx, "proposals", proposalId, { companyId: opp.company_id, opportunityId: oppId });
    await record(tx, actor, { kind: "proposal.drafted", summary: `Proposal ${ref} drafted (${MODULES[mod].label}).`, opportunityId: oppId, companyId: opp.company_id, entity: { kind: "proposal", id: proposalId } });
  });
  return proposalId;
}

export async function getProposal(db: Db, proposalId: string) {
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) return null;
  const versions = await db.all<{ version: number; content: string; note: string | null; created_at: string; created_by: string | null }>("SELECT version, content, note, created_at, created_by FROM proposal_versions WHERE proposal_id = ? ORDER BY version DESC", [proposalId]);
  return { proposal: p, versions: versions.map((v) => ({ ...v, content: json<ProposalContent>(v.content, null as never) })) };
}

/**
 * Save a new version. `drafting` records where the text came from; it
 * defaults to "rules" and only the values in DRAFTING are stored.
 */
export async function saveVersion(db: Db, actor: Actor, proposalId: string, content: ProposalContent, note: string, drafting: Drafting = "rules") {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (["accepted", "declined", "withdrawn"].includes(p.status)) throw new Error("This proposal is closed; create a new one.");
  const v = p.current_version + 1;
  await db.tx(async (tx) => {
    await tx.run("INSERT INTO proposal_versions (id, proposal_id, version, content, note, created_by, created_at) VALUES (?,?,?,?,?,?,?)", [id("prv"), proposalId, v, JSON.stringify({ ...content, drafting: DRAFTING.includes(drafting) ? drafting : "rules" }), note.slice(0, 300) || null, actor.id, now()]);
    // A shared proposal keeps serving its approved version until a new one is approved and re-shared.
    const status = p.status === "shared" || p.status === "viewed" || p.status === "changes_requested" ? p.status : "draft";
    await tx.run("UPDATE proposals SET current_version = ?, status = ?, updated_at = ? WHERE id = ?", [v, status, now(), proposalId]);
    await record(tx, actor, { kind: "proposal.revised", summary: `${p.ref} v${v}${note ? `: ${note}` : ""}`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    // A margin exception was recorded against a total; a new total voids it.
    if (p.margin_exception_at && Number(p.margin_exception_total_cents) !== finalTotal(content)) await voidMarginException(tx, actor, p, `the total changed in v${v}`);
  });
  return v;
}

/* ---- Margin check ---------------------------------------------------------------------- */

/** The final total a margin is measured on: every priced line, after any reduction written into the lines (one month for monthly lines). */
export const finalTotal = (c: ProposalContent) => {
  const t = proposalTotal(c);
  return t.oneTime + t.monthly;
};

const numOrNull = (v: unknown) => (v == null || v === "" ? null : Number(v));

/** The margin check for a proposal's version (the current one by default). */
export async function proposalMargin(db: Db, p: ProposalRow, content?: ProposalContent): Promise<ProposalMarginCheck> {
  let c = content;
  if (!c) {
    const row = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [p.id, p.current_version]);
    c = json<ProposalContent>(row?.content, null as never);
  }
  const cost = numOrNull(p.delivery_cost_cents);
  const exception =
    p.margin_exception_at && p.margin_exception_reason
      ? { reason: p.margin_exception_reason, by: p.margin_exception_by ?? null, at: p.margin_exception_at, totalCents: Number(p.margin_exception_total_cents), costCents: Number(p.margin_exception_cost_cents) }
      : null;
  return checkProposalMargin({ totalCents: c ? finalTotal(c) : 0, costCents: cost, policy: await getMarginPolicy(db), exception });
}

async function assertMarginAllows(db: Db, p: ProposalRow, content: ProposalContent, step: "approved" | "shared") {
  const m = await proposalMargin(db, p, content);
  if (m.blocked) throw new Error(`${p.ref} cannot be ${step}: its margin${m.marginPct == null ? "" : ` (${m.marginPct}%)`} is below the minimum gross margin (floor). Change the price or the estimated delivery cost, or ask a founder to record a margin exception.`);
  return m;
}

async function voidMarginException(db: Db, actor: Actor, p: ProposalRow, why: string) {
  await db.run("UPDATE proposals SET margin_exception_reason = NULL, margin_exception_by = NULL, margin_exception_at = NULL, margin_exception_total_cents = NULL, margin_exception_cost_cents = NULL, updated_at = ? WHERE id = ?", [now(), p.id]);
  await record(db, actor, { kind: "proposal.margin_exception_voided", summary: `${p.ref}: the founder's margin exception no longer applies (${why}).`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: p.id } });
}

/**
 * Staff who write proposals enter the estimated cost to deliver what the
 * lines price, in whole cents (null clears it: margin not checked). A
 * changed cost voids any margin exception.
 */
export async function setDeliveryCost(db: Db, actor: Actor, proposalId: string, costCents: number | null) {
  assertStaff(actor, "proposal.write");
  if (costCents !== null && (!Number.isInteger(costCents) || costCents < 0)) throw new Error("The estimated delivery cost must be whole, non-negative cents.");
  if (costCents !== null && costCents > 100_000_000_00) throw new Error("That estimated delivery cost is too large.");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (["accepted", "declined", "withdrawn"].includes(p.status)) throw new Error("This proposal is closed; create a new one.");
  const before = numOrNull(p.delivery_cost_cents);
  if (before === costCents) return { changed: false };
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET delivery_cost_cents = ?, updated_at = ? WHERE id = ?", [costCents, now(), proposalId]);
    await record(tx, actor, {
      kind: "proposal.delivery_cost_set",
      summary: `${p.ref}: estimated delivery cost ${before == null ? "entered" : costCents == null ? "cleared (margin not checked)" : "changed"}.`,
      detail: { from: before, to: costCents },
      opportunityId: p.opportunity_id,
      companyId: p.company_id,
      entity: { kind: "proposal", id: proposalId },
    });
    if (p.margin_exception_at) await voidMarginException(tx, actor, p, "the estimated delivery cost changed");
  });
  return { changed: true };
}

/**
 * A founder allows a proposal below the minimum gross margin (floor), with
 * a written reason. It holds only for the total and cost it was recorded
 * against; editing either voids it.
 */
export async function recordMarginException(db: Db, actor: Actor, proposalId: string, reason: string) {
  if (actor.kind !== "staff" || actor.role !== "founder") throw new Forbidden("A margin exception is a founder decision.");
  const why = reason.trim().slice(0, 1000);
  if (why.length < 10) throw new Error("Give the reason for the exception (at least 10 characters).");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (["accepted", "declined", "withdrawn"].includes(p.status)) throw new Error("This proposal is closed.");
  const m = await proposalMargin(db, p);
  if (m.status !== "below_floor") throw new Error("An exception is only needed when the margin is below the minimum gross margin (floor).");
  const t = now();
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET margin_exception_reason = ?, margin_exception_by = ?, margin_exception_at = ?, margin_exception_total_cents = ?, margin_exception_cost_cents = ?, updated_at = ? WHERE id = ?", [why, actor.id, t, m.totalCents, m.costCents, t, proposalId]);
    await record(tx, actor, {
      kind: "proposal.margin_exception",
      summary: `${p.ref} v${p.current_version}: founder exception to the minimum gross margin (floor). Reason: ${why}`,
      detail: { version: p.current_version, reason: why, marginPct: m.marginPct, totalCents: m.totalCents, costCents: m.costCents },
      opportunityId: p.opportunity_id,
      companyId: p.company_id,
      entity: { kind: "proposal", id: proposalId },
    });
  });
}

export async function submitForReview(db: Db, actor: Actor, proposalId: string) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  const latest = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const content = json<ProposalContent>(latest!.content, null as never);
  const problems = validateForApproval(content);
  if (problems.length) throw new Error(problems.join(" "));
  const review = await commercialReview(db, content, actor.role);
  if (review.issues.length) {
    // Pricing outside approved policy: the proposal stays a draft, pending commercial review.
    await db.run("UPDATE proposals SET status = 'draft', updated_at = ? WHERE id = ? AND status IN ('draft','changes_requested','in_review')", [now(), proposalId]);
    await record(db, actor, { kind: "proposal.commercial_review", summary: `${p.ref} v${p.current_version} is pending commercial review: ${review.issues.map((i) => i.message).join(" ")}`.slice(0, 500), detail: { version: p.current_version, issues: review.issues }, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    return { pendingCommercialReview: true as const, issues: review.issues, escalations: review.escalations };
  }
  await db.run("UPDATE proposals SET status = 'in_review', updated_at = ? WHERE id = ? AND status IN ('draft','changes_requested','shared','viewed')", [now(), proposalId]);
  await record(db, actor, {
    kind: "proposal.submitted",
    summary: `${p.ref} v${p.current_version} submitted for approval.${review.escalations.length ? " Outside the submitter's delegated pricing authority: needs founder or executive approval." : ""}`,
    detail: review.escalations.length ? { escalations: review.escalations } : undefined,
    opportunityId: p.opportunity_id,
    companyId: p.company_id,
    entity: { kind: "proposal", id: proposalId },
  });
  return { pendingCommercialReview: false as const, issues: [] as CommercialIssue[], escalations: review.escalations };
}

/**
 * Approval is a material decision under the `proposal.share` policy, and
 * pricing must sit inside approved commercial policy. When it does not, only
 * a founder or executive can approve, and only with a written exception that
 * is recorded with the issues it overrides.
 */
export async function approveProposal(db: Db, actor: Actor, proposalId: string, opts: { exception?: string } = {}) {
  assertStaff(actor, "proposal.approve");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  const d = await decide(db, "proposal.share", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const latest = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const content = json<ProposalContent>(latest!.content, null as never);
  const problems = validateForApproval(content);
  if (problems.length) throw new Error(problems.join(" "));
  const review = await commercialReview(db, content, actor.role);
  const exec = isPriceApprover(actor.role);
  const blocking = exec ? review.issues : [...review.issues, ...review.escalations];
  const exception = opts.exception?.trim().slice(0, 1000) ?? "";
  if (blocking.length) {
    const list = blocking.map((i) => i.message).join(" ");
    if (!exec) throw new Error(`Pending commercial review: ${list} A founder or executive must approve this version.`);
    if (exception.length < 10) throw new Error(`Pending commercial review: ${list} Fix the pricing, or approve with a recorded exception (a reason of at least 10 characters).`);
  }
  // Below the minimum gross margin (floor) needs a founder's margin exception; the commercial exception above does not cover it.
  const margin = await assertMarginAllows(db, p, content, "approved");
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET status = 'approved', approved_version = current_version, approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?", [actor.id, now(), now(), proposalId]);
    if (blocking.length)
      await record(tx, actor, { kind: "proposal.commercial_exception", summary: `${p.ref} v${p.current_version} approved outside commercial policy. Exception: ${exception}`, detail: { version: p.current_version, reason: exception, issues: blocking }, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    await record(tx, actor, { kind: "proposal.approved", summary: `${p.ref} v${p.current_version} approved for sharing. ${d.reason}`, detail: { margin: margin.status, marginException: Boolean(margin.exception) }, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    await emit(tx, { type: "proposal.approved", key: `${proposalId}:v${p.current_version}`, payload: { proposalId, version: p.current_version }, correlationId: p.opportunity_id, actorId: actor.id });
  });
}

/** Create (or rotate) the secure link. Returns the raw token once; only its hash is stored. */
export async function shareProposal(db: Db, actor: Actor, proposalId: string, expiresInDays = 30) {
  assertStaff(actor, "proposal.share");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (p.approved_version == null || p.approved_version !== p.current_version) throw new Error("Approve the latest version before sharing it.");
  const approved = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.approved_version]);
  const margin = await assertMarginAllows(db, p, json<ProposalContent>(approved?.content, null as never), "shared");
  const days = Math.max(1, Math.min(90, Math.round(expiresInDays)));
  const raw = token(24);
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET share_hash = ?, shared_at = ?, shared_version = ?, expires_at = ?, status = 'shared', updated_at = ? WHERE id = ?", [sha256(raw), now(), p.approved_version, new Date(Date.now() + days * 864e5).toISOString(), now(), proposalId]);
    // Sharing an approved proposal opens negotiation, if the opportunity was at the proposal stage.
    await tx.run("UPDATE opportunities SET stage = 'negotiation', stage_changed_at = ?, updated_at = ? WHERE id = ? AND stage = 'proposal'", [now(), now(), p.opportunity_id]);
    await record(tx, actor, { kind: "proposal.shared", summary: `${p.ref} v${p.current_version} shared by secure link (expires in ${days} days). The link was generated, not emailed.`, detail: { margin: margin.status, marginException: Boolean(margin.exception) }, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    await emit(tx, { type: "proposal.shared", key: `${proposalId}:${sha256(raw).slice(0, 12)}`, payload: { proposalId }, correlationId: p.opportunity_id, actorId: actor.id });
  });
  return raw;
}

export async function withdrawProposal(db: Db, actor: Actor, proposalId: string) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p || p.status === "accepted") throw new Error("An accepted proposal cannot be withdrawn.");
  await db.run("UPDATE proposals SET status = 'withdrawn', share_hash = NULL, updated_at = ? WHERE id = ?", [now(), proposalId]);
  await record(db, actor, { kind: "proposal.withdrawn", summary: `${p.ref} withdrawn; its link no longer works.`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
}

/* ---- The client side, by token. No session: the token is the credential. ---- */

export type PublicProposal = { proposal: ProposalRow; content: ProposalContent; version: number; state: "open" | "accepted" | "declined" | "expired" | "withdrawn" };

export async function proposalByToken(db: Db, raw: string): Promise<PublicProposal | null> {
  if (!raw || raw.length > 64) return null;
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE share_hash = ?", [sha256(raw)]);
  if (!p || p.approved_version == null) return null;
  if (p.status === "withdrawn") return null;
  let state: PublicProposal["state"] = p.status === "accepted" ? "accepted" : p.status === "declined" ? "declined" : "open";
  if (state === "open" && p.expires_at && Date.parse(p.expires_at) < Date.now()) {
    state = "expired";
    if (p.status !== "expired") await db.run("UPDATE proposals SET status = 'expired', updated_at = ? WHERE id = ?", [now(), p.id]);
  }
  // The link shows exactly the version that was shared with it.
  const version = p.shared_version ?? p.approved_version;
  const v = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [p.id, version]);
  return { proposal: p, content: json<ProposalContent>(v!.content, null as never), version, state };
}

const CLIENT = (name: string) => ({ kind: "client" as const, id: null, name });

export async function recordView(db: Db, raw: string) {
  const pp = await proposalByToken(db, raw);
  if (!pp || pp.state !== "open") return;
  const p = pp.proposal;
  const first = !p.first_viewed_at;
  // At most one view entry per hour keeps the timeline readable.
  const recent = await db.get("SELECT id FROM activities WHERE entity_id = ? AND kind = 'proposal.viewed' AND at > ?", [p.id, new Date(Date.now() - 3600_000).toISOString()]);
  if (!first && recent) return;
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET status = CASE WHEN status = 'shared' THEN 'viewed' ELSE status END, first_viewed_at = COALESCE(first_viewed_at, ?), updated_at = ? WHERE id = ?", [now(), now(), p.id]);
    await record(tx, CLIENT("Client"), { kind: "proposal.viewed", summary: `${p.ref} v${pp.version} opened by the client${first ? " for the first time" : ""}.`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: p.id } });
    if (first) await emit(tx, { type: "proposal.viewed", key: p.id, payload: { proposalId: p.id }, correlationId: p.opportunity_id });
  });
}

/** A question leaves the status alone; a change request moves it to changes_requested. */
export async function clientFeedback(db: Db, raw: string, input: { name: string; message: string; kind?: "question" | "changes" }) {
  const pp = await proposalByToken(db, raw);
  if (!pp || pp.state !== "open") throw new Error("This proposal is no longer open.");
  const message = input.message.trim().slice(0, 4000);
  const name = input.name.trim().slice(0, 120);
  if (!message || !name) throw new Error("Add your name and a message.");
  const p = pp.proposal;
  await db.tx(async (tx) => {
    if (input.kind === "changes") await tx.run("UPDATE proposals SET status = 'changes_requested', updated_at = ? WHERE id = ?", [now(), p.id]);
    await record(tx, CLIENT(name), { kind: input.kind === "changes" ? "proposal.changes_requested" : "proposal.question", summary: `${input.kind === "changes" ? "Change request" : "Question"} on ${p.ref}: ${message.slice(0, 300)}`, detail: { name, message, version: pp.version }, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: p.id } });
  });
}

/**
 * Commercial acceptance — explicitly not a signature. Records who, when,
 * which version and the statement they agreed to.
 */
export async function acceptProposal(db: Db, raw: string, input: { name: string; title: string; email: string; confirm: boolean }, meta: { ipHash?: string | null } = {}) {
  const pp = await proposalByToken(db, raw);
  if (!pp) throw new Error("This proposal link is not valid.");
  if (pp.state !== "open") throw new Error(pp.state === "accepted" ? "This proposal has already been accepted." : "This proposal is no longer open.");
  const name = input.name.trim().slice(0, 120);
  const title = input.title.trim().slice(0, 120);
  const email = input.email.trim().toLowerCase().slice(0, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !input.confirm) throw new Error("Add your name, email and confirm acceptance.");
  const p = pp.proposal;
  const statement = `I accept version ${pp.version} of proposal ${p.ref} on behalf of ${pp.content.clientName}. I understand this records commercial acceptance and is not a signed contract; an agreement will follow for signature.`;
  await db.tx(async (tx) => {
    const r = await tx.run("UPDATE proposals SET status = 'accepted', accepted_at = ?, acceptance = ?, updated_at = ? WHERE id = ? AND status IN ('shared','viewed','changes_requested','approved')", [
      now(),
      JSON.stringify({ name, title, email, version: pp.version, statement, ipHash: meta.ipHash ?? null, at: now() }),
      now(),
      p.id,
    ]);
    if (!r.changes) throw new Error("This proposal is no longer open.");
    await tx.run("UPDATE opportunities SET stage = 'agreement', stage_changed_at = ?, updated_at = ?, next_action = 'Prepare the agreement for signature' WHERE id = ? AND stage IN ('proposal','negotiation')", [now(), now(), p.opportunity_id]);
    await record(tx, CLIENT(name), { kind: "proposal.accepted", summary: `${name}${title ? ` (${title})` : ""} accepted ${p.ref} v${pp.version}. Commercial acceptance only; agreement to follow.`, detail: { statement }, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: p.id } });
    await emit(tx, { type: "proposal.accepted", key: p.id, payload: { proposalId: p.id, version: pp.version }, correlationId: p.opportunity_id });
  });
}

export async function declineProposal(db: Db, raw: string, input: { name: string; reason: string }) {
  const pp = await proposalByToken(db, raw);
  if (!pp || pp.state !== "open") throw new Error("This proposal is no longer open.");
  const p = pp.proposal;
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET status = 'declined', updated_at = ? WHERE id = ?", [now(), p.id]);
    await record(tx, CLIENT(input.name.trim().slice(0, 120) || "Client"), { kind: "proposal.declined", summary: `${p.ref} declined: ${input.reason.trim().slice(0, 300) || "no reason given"}`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: p.id } });
  });
}

export const proposalTotal = (c: ProposalContent) => ({
  oneTime: c.investment.lines.filter((l) => l.cadence !== "monthly").reduce((s, l) => s + (l.amountCents ?? 0), 0),
  monthly: c.investment.lines.filter((l) => l.cadence === "monthly").reduce((s, l) => s + (l.amountCents ?? 0), 0),
});

/* ---- Internal review comments ------------------------------------------------------ */

/** Sections a comment can attach to (null = the whole version). Mirrors the editor's groups. */
export const COMMENT_SECTIONS = [
  "cover", "summary", "understanding", "challenges", "solution", "objectives", "scope", "deliverables", "approach", "phases",
  "responsibilities", "dependencies", "exclusions", "investment", "payment", "acceptance", "next",
] as const;
export type CommentSection = (typeof COMMENT_SECTIONS)[number];

export type ProposalComment = { id: string; version: number; section: string | null; author_id: string | null; author: string | null; body: string; created_at: string; resolved_at: string | null; resolved_by: string | null; resolver: string | null };

/** Any staff member who can read the CRM can review; comments are internal and never reach the client page. */
export async function addProposalComment(db: Db, actor: Actor, proposalId: string, c: { version: number; section?: string | null; body: string }) {
  assertStaff(actor, "crm.read");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  const body = c.body.trim().slice(0, 4000);
  if (!body) throw new Error("Write a comment first.");
  const section = c.section ? c.section : null;
  if (section && !(COMMENT_SECTIONS as readonly string[]).includes(section)) throw new Error("Unknown section.");
  const v = await db.get("SELECT id FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, c.version]);
  if (!v) throw new Error("That version does not exist.");
  const commentId = id("pcm");
  await db.tx(async (tx) => {
    await tx.run("INSERT INTO proposal_comments (id, proposal_id, version, section, author_id, body, created_at) VALUES (?,?,?,?,?,?,?)", [commentId, proposalId, c.version, section, actor.id, body, now()]);
    await record(tx, actor, { kind: "proposal.comment", summary: `Review comment on ${p.ref} v${c.version}${section ? ` (${section})` : ""}: ${body.slice(0, 200)}`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
  });
  return commentId;
}

export async function resolveProposalComment(db: Db, actor: Actor, commentId: string, reopen = false) {
  assertStaff(actor, "proposal.write");
  const c = await db.get<{ proposal_id: string; resolved_at: string | null }>("SELECT proposal_id, resolved_at FROM proposal_comments WHERE id = ?", [commentId]);
  if (!c) throw new Error("Comment not found.");
  if (reopen) await db.run("UPDATE proposal_comments SET resolved_at = NULL, resolved_by = NULL WHERE id = ?", [commentId]);
  else if (!c.resolved_at) await db.run("UPDATE proposal_comments SET resolved_at = ?, resolved_by = ? WHERE id = ?", [now(), actor.id, commentId]);
  return c.proposal_id;
}

export async function proposalComments(db: Db, proposalId: string): Promise<ProposalComment[]> {
  const rows = await db.all<ProposalComment & { version: number | string }>(
    `SELECT pc.id, pc.version, pc.section, pc.author_id, ua.name AS author, pc.body, pc.created_at, pc.resolved_at, pc.resolved_by, ur.name AS resolver
     FROM proposal_comments pc LEFT JOIN users ua ON ua.id = pc.author_id LEFT JOIN users ur ON ur.id = pc.resolved_by
     WHERE pc.proposal_id = ? ORDER BY pc.created_at`,
    [proposalId],
  );
  return rows.map((r) => ({ ...r, version: Number(r.version) }));
}

/* ---- Approval history -------------------------------------------------------------- */

/** The proposal's own trail: drafted, revised, submitted, reviews, approvals, exceptions, shares, client responses. */
export async function proposalHistory(db: Db, proposalId: string) {
  return db.all<{ id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string; detail: string | null }>(
    "SELECT id, at, actor_kind, actor_label, kind, summary, detail FROM activities WHERE entity_kind = 'proposal' AND entity_id = ? AND kind <> 'proposal.comment' ORDER BY at DESC LIMIT 200",
    [proposalId],
  );
}

/* ---- Version comparison -------------------------------------------------------------- */

export type DiffOp = { op: "same" | "add" | "del"; text: string };
export type SectionDiff = { key: string; label: string; kind: "text" | "list"; changed: boolean; ops: DiffOp[] };

/** Longest-common-subsequence diff over tokens. Falls back to replace-all when inputs are very large. */
export function diffTokens(a: string[], b: string[]): DiffOp[] {
  const n = a.length;
  const m = b.length;
  if (n * m > 4_000_000) return [...a.map((text) => ({ op: "del" as const, text })), ...b.map((text) => ({ op: "add" as const, text }))];
  const w = m + 1;
  const dp = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * w + j] = a[i] === b[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
  const out: DiffOp[] = [];
  const push = (op: DiffOp["op"], text: string) => {
    const last = out[out.length - 1];
    if (last && last.op === op && !/^\n/.test(text)) last.text += text;
    else out.push({ op, text });
  };
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) (push("same", a[i]), i++, j++);
    else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) (push("del", a[i]), i++);
    else (push("add", b[j]), j++);
  }
  while (i < n) push("del", a[i++]);
  while (j < m) push("add", b[j++]);
  return out;
}

const words = (t: string) => t.split(/(\s+)/).filter((x) => x !== "");

function listDiff(a: string[], b: string[]): DiffOp[] {
  const n = a.length;
  const m = b.length;
  const w = m + 1;
  const dp = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * w + j] = a[i] === b[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
  const out: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) (out.push({ op: "same", text: a[i] }), i++, j++);
    else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) (out.push({ op: "del", text: a[i] }), i++);
    else (out.push({ op: "add", text: b[j] }), j++);
  }
  while (i < n) out.push({ op: "del", text: a[i++] });
  while (j < m) out.push({ op: "add", text: b[j++] });
  return out;
}

const money = (cents: number | null, cur: string) => (cents == null ? "not priced" : `${cur} ${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`);

/**
 * Section-by-section comparison of two versions, computed on the server.
 * Prose is compared word by word; lists item by item; price lines as
 * "label · amount · cadence · service".
 */
export function diffContent(a: ProposalContent, b: ProposalContent): SectionDiff[] {
  const text = (key: string, label: string, x: string, y: string): SectionDiff => {
    const ops = x === y ? [{ op: "same" as const, text: y }] : diffTokens(words(x), words(y));
    return { key, label, kind: "text", changed: x !== y, ops };
  };
  const items = (key: string, label: string, x: string[], y: string[]): SectionDiff => {
    const same = x.length === y.length && x.every((v, i) => v === y[i]);
    return { key, label, kind: "list", changed: !same, ops: listDiff(x, y) };
  };
  const line = (l: PriceLine, cur: string) => `${l.label} · ${money(l.amountCents, cur)} · ${l.cadence.replace("_", " ")}${l.serviceKey ? ` · catalog: ${l.serviceKey}` : ""}`;
  return [
    text("cover", "Client name", a.clientName, b.clientName),
    text("contact", "Prepared for", a.contactName, b.contactName),
    text("summary", "Executive summary", a.executiveSummary, b.executiveSummary),
    text("understanding", "Our understanding", a.understanding, b.understanding),
    items("challenges", "Challenges", a.challenges, b.challenges),
    text("solution", "Solution", a.solution, b.solution),
    items("objectives", "Objectives", a.objectives, b.objectives),
    items("scope", "Scope", a.scope, b.scope),
    items("deliverables", "Deliverables", a.deliverables, b.deliverables),
    text("approach", "Approach", a.approach, b.approach),
    items("phases", "Phases", a.phases.map((p) => `${p.name}${p.detail ? ` — ${p.detail}` : ""}`), b.phases.map((p) => `${p.name}${p.detail ? ` — ${p.detail}` : ""}`)),
    items("studio", "Studio responsibilities", a.responsibilities.studio, b.responsibilities.studio),
    items("client", "Client responsibilities", a.responsibilities.client, b.responsibilities.client),
    items("dependencies", "Dependencies", a.dependencies, b.dependencies),
    items("exclusions", "Exclusions", a.exclusions, b.exclusions),
    items("investment", "Price lines", a.investment.lines.map((l) => line(l, a.investment.currency)), b.investment.lines.map((l) => line(l, b.investment.currency))),
    text("investmentNote", "Investment note", a.investment.note, b.investment.note),
    items("payment", "Payment schedule", a.paymentSchedule, b.paymentSchedule),
    items("acceptance", "Acceptance criteria", a.acceptance, b.acceptance),
    items("next", "Next steps", a.nextSteps, b.nextSteps),
    text("validity", "Valid for (days)", String(a.validDays), String(b.validDays)),
    items("order", "Section order", a.sectionOrder ?? [], b.sectionOrder ?? []),
  ];
}

/** Compare two stored versions of one proposal. Staff only. */
export async function compareVersions(db: Db, actor: Actor, proposalId: string, from: number, to: number) {
  assertStaff(actor, "crm.read");
  const rows = await db.all<{ version: number | string; content: string; note: string | null; created_at: string }>("SELECT version, content, note, created_at FROM proposal_versions WHERE proposal_id = ? AND version IN (?, ?)", [proposalId, from, to]);
  const a = rows.find((r) => Number(r.version) === from);
  const b = rows.find((r) => Number(r.version) === to);
  if (!a || !b) return null;
  const sections = diffContent(json<ProposalContent>(a.content, null as never), json<ProposalContent>(b.content, null as never));
  return { from: { version: from, note: a.note, created_at: a.created_at }, to: { version: to, note: b.note, created_at: b.created_at }, sections, changed: sections.filter((x) => x.changed).length };
}

/* ---- Reusable scope modules from the service catalog ---------------------------------- */

/**
 * Add a catalog service to the proposal as a new version: its scope areas,
 * boundaries (as exclusions) and dependencies are appended where not already
 * present, and an unpriced line linked to the service is added. Prices are
 * never copied in; the operator enters them and approval checks them.
 */
export async function addServiceModule(db: Db, actor: Actor, proposalId: string, serviceKey: string) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (["accepted", "declined", "withdrawn"].includes(p.status)) throw new Error("This proposal is closed; create a new one.");
  const svc = await getService(db, serviceKey);
  if (!svc || !svc.active) throw new Error("That service is not in the active catalog.");
  const cur = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const c = json<ProposalContent>(cur!.content, null as never);
  if (c.investment.lines.some((l) => l.serviceKey === svc.key)) throw new Error(`${svc.name} is already in this proposal.`);
  const add = (list: string[], extra: string[]) => [...list, ...extra.filter((x) => !list.includes(x))];
  const next: ProposalContent = {
    ...c,
    scope: add(c.scope, svc.deliverables.map((d) => `${svc.name}: ${d}`)),
    exclusions: add(c.exclusions, svc.boundaries.map((b) => `${svc.name}: ${b}`)),
    dependencies: add(c.dependencies, svc.dependencies),
    investment: { ...c.investment, lines: [...c.investment.lines, { label: svc.name, amountCents: null, cadence: POLICIES[svc.pricing_method].cadence, serviceKey: svc.key }] },
  };
  return saveVersion(db, actor, proposalId, next, `Added scope module from the catalog: ${svc.name}`);
}

/* ---- Lists ------------------------------------------------------------------------- */

export type ProposalListRow = ProposalRow & { company: string; co_test: number | string; is_test: number | string; opp_ref: string; content: string | null };
export const PROPOSAL_STATUSES = ["draft", "in_review", "approved", "shared", "viewed", "changes_requested", "accepted", "declined", "expired", "withdrawn"] as const;

export async function listProposals(db: Db, actor: Actor, q: { status?: string; test?: string; q?: string; page?: number }, pageSize = 50) {
  assertStaff(actor, "crm.read");
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (q.status === "open") where.push("p.status NOT IN ('accepted','declined','withdrawn','expired')");
  else if (q.status && (PROPOSAL_STATUSES as readonly string[]).includes(q.status)) (where.push("p.status = ?"), params.push(q.status));
  if (q.test === "hide") where.push("p.is_test = 0 AND c.is_test = 0");
  else if (q.test === "only") where.push("(p.is_test = 1 OR c.is_test = 1)");
  if (q.q) {
    const like = `%${q.q.toLowerCase().slice(0, 100).replace(/[\\%_]/g, (x) => `\\${x}`)}%`;
    where.push("(lower(p.ref) LIKE ? ESCAPE '\\' OR lower(p.title) LIKE ? ESCAPE '\\' OR lower(c.name) LIKE ? ESCAPE '\\')");
    params.push(like, like, like);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const page = Math.max(1, Math.floor(q.page ?? 1));
  const [rows, total] = await Promise.all([
    db.all<ProposalListRow>(
      `SELECT p.*, c.name AS company, c.is_test AS co_test, o.ref AS opp_ref, v.content
       FROM proposals p JOIN companies c ON c.id = p.company_id JOIN opportunities o ON o.id = p.opportunity_id
       LEFT JOIN proposal_versions v ON v.proposal_id = p.id AND v.version = p.current_version
       ${w} ORDER BY p.updated_at DESC, p.id LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`,
      params,
    ),
    db.get<{ n: number | string }>(`SELECT COUNT(*) AS n FROM proposals p JOIN companies c ON c.id = p.company_id ${w}`, params),
  ]);
  return { rows: rows.map(({ content, ...r }) => ({ ...r, content: content ? json<ProposalContent | null>(content, null) : null })), total: Number(total?.n ?? 0), page, pages: Math.max(1, Math.ceil(Number(total?.n ?? 0) / pageSize)) };
}
