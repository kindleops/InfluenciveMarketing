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
export type PriceLine = { label: string; amountCents: number | null; cadence: "one_time" | "monthly" | "milestone" };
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
  drafting: "rules";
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

export async function saveVersion(db: Db, actor: Actor, proposalId: string, content: ProposalContent, note: string) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (["accepted", "declined", "withdrawn"].includes(p.status)) throw new Error("This proposal is closed; create a new one.");
  const v = p.current_version + 1;
  await db.tx(async (tx) => {
    await tx.run("INSERT INTO proposal_versions (id, proposal_id, version, content, note, created_by, created_at) VALUES (?,?,?,?,?,?,?)", [id("prv"), proposalId, v, JSON.stringify({ ...content, drafting: "rules" }), note.slice(0, 300) || null, actor.id, now()]);
    // A shared proposal keeps serving its approved version until a new one is approved and re-shared.
    const status = p.status === "shared" || p.status === "viewed" || p.status === "changes_requested" ? p.status : "draft";
    await tx.run("UPDATE proposals SET current_version = ?, status = ?, updated_at = ? WHERE id = ?", [v, status, now(), proposalId]);
    await record(tx, actor, { kind: "proposal.revised", summary: `${p.ref} v${v}${note ? `: ${note}` : ""}`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
  });
  return v;
}

export async function submitForReview(db: Db, actor: Actor, proposalId: string) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  const latest = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const problems = validateForApproval(json<ProposalContent>(latest!.content, null as never));
  if (problems.length) throw new Error(problems.join(" "));
  await db.run("UPDATE proposals SET status = 'in_review', updated_at = ? WHERE id = ? AND status IN ('draft','changes_requested','shared','viewed')", [now(), proposalId]);
  await record(db, actor, { kind: "proposal.submitted", summary: `${p.ref} v${p.current_version} submitted for approval.`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
}

/** Approval is a material decision under the `proposal.share` policy. */
export async function approveProposal(db: Db, actor: Actor, proposalId: string) {
  assertStaff(actor, "proposal.approve");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  const d = await decide(db, "proposal.share", actor.role);
  if (!d.allowed) throw new Error(d.reason);
  const latest = await db.get<{ content: string }>("SELECT content FROM proposal_versions WHERE proposal_id = ? AND version = ?", [proposalId, p.current_version]);
  const problems = validateForApproval(json<ProposalContent>(latest!.content, null as never));
  if (problems.length) throw new Error(problems.join(" "));
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET status = 'approved', approved_version = current_version, approved_by = ?, approved_at = ?, updated_at = ? WHERE id = ?", [actor.id, now(), now(), proposalId]);
    await record(tx, actor, { kind: "proposal.approved", summary: `${p.ref} v${p.current_version} approved for sharing. ${d.reason}`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    await emit(tx, { type: "proposal.approved", key: `${proposalId}:v${p.current_version}`, payload: { proposalId, version: p.current_version }, correlationId: p.opportunity_id, actorId: actor.id });
  });
}

/** Create (or rotate) the secure link. Returns the raw token once; only its hash is stored. */
export async function shareProposal(db: Db, actor: Actor, proposalId: string, expiresInDays = 30) {
  assertStaff(actor, "proposal.share");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p) throw new Error("Proposal not found.");
  if (p.approved_version == null || p.approved_version !== p.current_version) throw new Error("Approve the latest version before sharing it.");
  const days = Math.max(1, Math.min(90, Math.round(expiresInDays)));
  const raw = token(24);
  await db.tx(async (tx) => {
    await tx.run("UPDATE proposals SET share_hash = ?, shared_at = ?, shared_version = ?, expires_at = ?, status = 'shared', updated_at = ? WHERE id = ?", [sha256(raw), now(), p.approved_version, new Date(Date.now() + days * 864e5).toISOString(), now(), proposalId]);
    // Sharing an approved proposal opens negotiation, if the opportunity was at the proposal stage.
    await tx.run("UPDATE opportunities SET stage = 'negotiation', stage_changed_at = ?, updated_at = ? WHERE id = ? AND stage = 'proposal'", [now(), now(), p.opportunity_id]);
    await record(tx, actor, { kind: "proposal.shared", summary: `${p.ref} v${p.current_version} shared by secure link (expires in ${days} days). The link was generated, not emailed.`, opportunityId: p.opportunity_id, companyId: p.company_id, entity: { kind: "proposal", id: proposalId } });
    await emit(tx, { type: "proposal.shared", key: `${proposalId}:${sha256(raw).slice(0, 12)}`, payload: { proposalId }, correlationId: p.opportunity_id, actorId: actor.id });
  });
  return raw;
}

export async function withdrawProposal(db: Db, actor: Actor, proposalId: string) {
  assertStaff(actor, "proposal.write");
  const p = await db.get<ProposalRow>("SELECT * FROM proposals WHERE id = ?", [proposalId]);
  if (!p || p.status === "accepted") throw new Error("An accepted proposal cannot be withdrawn.");
  await db.run("UPDATE proposals SET status = 'withdrawn', share_hash = NULL, updated_at = ? WHERE id = ?", [now(), proposalId]);
  await record(db, actor, { kind: "proposal.withdrawn", summary: `${p.ref} withdrawn; its link no longer works.`, opportunityId: p.opportunity_id, companyId: p.company_id });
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
    await record(tx, CLIENT(input.name.trim().slice(0, 120) || "Client"), { kind: "proposal.declined", summary: `${p.ref} declined: ${input.reason.trim().slice(0, 300) || "no reason given"}`, opportunityId: p.opportunity_id, companyId: p.company_id });
  });
}

export const proposalTotal = (c: ProposalContent) => ({
  oneTime: c.investment.lines.filter((l) => l.cadence !== "monthly").reduce((s, l) => s + (l.amountCents ?? 0), 0),
  monthly: c.investment.lines.filter((l) => l.cadence === "monthly").reduce((s, l) => s + (l.amountCents ?? 0), 0),
});
