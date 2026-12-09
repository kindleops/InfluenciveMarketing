import type { StaffRole } from "./auth/roles";

/**
 * The commercial lifecycle, as data.
 *
 * Visitor → Prospect → Qualified → Discovery → Audit → Architecture →
 * Proposal → Negotiation → Agreement → Won (→ Onboarding → Execution →
 * Delivery → Relationship, which live on the project).
 *
 * Different engagement types take different paths through it: a website
 * redesign skips the operational audit and architecture stages; a recurring
 * SEO engagement goes straight from qualification to an audit and a
 * proposal; an enterprise program uses every stage. Each stage states its
 * purpose, what must be true to enter, what information it needs, who owns
 * it, what can be done in it and what completes it. Moving forward without
 * meeting the entry checks is possible only with a written reason (an
 * exception), and the exception is recorded.
 */

export type Stage = "new" | "qualified" | "discovery" | "audit" | "architecture" | "proposal" | "negotiation" | "agreement" | "won" | "lost";
export type EngagementType = "website" | "software" | "ai_automation" | "seo_growth" | "enterprise" | "general";

export type OppFacts = {
  hasContact: boolean;
  hasWebsite: boolean;
  qualified: boolean;
  hasDiscoveryNotes: boolean;
  auditCompleted: boolean;
  hasBlueprint: boolean;
  proposalApproved: boolean;
  proposalShared: boolean;
  proposalAccepted: boolean;
  agreementPrepared: boolean;
  agreementExecuted: boolean;
  hasOwner: boolean;
};

/**
 * An entry check. `remedy` is the action that satisfies it and `section` the
 * part of the opportunity workspace where that action lives, so a blocked
 * move can say both why and what to do next.
 */
export type Check = { label: string; ok: (f: OppFacts) => boolean; remedy?: string; section?: string };

export type StageDef = {
  id: Stage;
  name: string;
  purpose: string;
  owner: StaffRole[];
  entry: Check[];
  required: string[];
  actions: string[];
  completion: string;
  terminal?: boolean;
};

export const STAGES: Record<Stage, StageDef> = {
  new: {
    id: "new",
    name: "Prospect",
    purpose: "An inquiry has arrived and nobody has judged it yet.",
    owner: ["sales", "operator", "founder"],
    entry: [],
    required: ["Contact name and email", "Company", "What they want to change"],
    actions: ["Review the inquiry", "Run qualification", "Assign an owner", "Disqualify with a reason"],
    completion: "Qualification has run and an owner has decided to pursue it.",
  },
  qualified: {
    id: "qualified",
    name: "Qualified",
    purpose: "Worth a conversation: the need fits what we do and enough is known to prepare for discovery.",
    owner: ["sales", "founder"],
    entry: [
      { label: "Qualification analysis exists", ok: (f) => f.qualified, remedy: "Run qualification", section: "qualification" },
      { label: "An owner is assigned", ok: (f) => f.hasOwner, remedy: "Assign an owner in Edit", section: "edit" },
    ],
    required: ["Owner", "Recommended discovery questions"],
    actions: ["Schedule discovery", "Request a public website audit", "Add tasks"],
    completion: "A discovery conversation has been held and written up.",
  },
  discovery: {
    id: "discovery",
    name: "Discovery",
    purpose: "Understand how the business works, where it hurts and what a good outcome looks like.",
    owner: ["sales", "operator", "founder"],
    entry: [{ label: "A contact is on record", ok: (f) => f.hasContact, remedy: "Add a contact to the opportunity's company", section: "overview" }],
    required: ["Discovery notes", "Confirmed objectives", "Systems in use", "Decision process and timing"],
    actions: ["Record discovery notes", "Attach a blueprint", "Run an audit"],
    completion: "Discovery notes are recorded.",
  },
  audit: {
    id: "audit",
    name: "Business audit",
    purpose: "Evidence about the current digital presence and operations, gathered from public sources and the prospect's own account.",
    owner: ["operator", "engineer"],
    entry: [{ label: "A company website is on record", ok: (f) => f.hasWebsite, remedy: "Add the website on the company profile", section: "company" }],
    required: ["Completed audit with findings and unknowns"],
    actions: ["Run the public website audit", "Add operational findings from discovery"],
    completion: "An audit has completed.",
  },
  architecture: {
    id: "architecture",
    name: "Architecture",
    purpose: "A proposed system: components, integrations, approvals, data and phases.",
    owner: ["operator", "engineer", "founder"],
    entry: [{ label: "Discovery notes are recorded", ok: (f) => f.hasDiscoveryNotes, remedy: "Record discovery notes", section: "discovery" }],
    required: ["Blueprint attached to the opportunity"],
    actions: ["Attach or refine a blueprint"],
    completion: "A blueprint is attached.",
  },
  proposal: {
    id: "proposal",
    name: "Proposal",
    purpose: "A written offer: scope, approach, phases, responsibilities and investment, approved internally before a client sees it.",
    owner: ["sales", "founder", "executive"],
    entry: [{ label: "Qualification analysis exists", ok: (f) => f.qualified, remedy: "Run qualification", section: "qualification" }],
    required: ["Proposal draft", "Internal approval before sharing"],
    actions: ["Draft from opportunity context", "Submit for approval", "Share securely"],
    completion: "An approved proposal has been shared with the client.",
  },
  negotiation: {
    id: "negotiation",
    name: "Negotiation",
    purpose: "The client is responding: questions, changes, revisions.",
    owner: ["sales", "founder", "executive"],
    entry: [{ label: "A proposal has been shared", ok: (f) => f.proposalShared, remedy: "Approve a proposal and generate its secure link", section: "proposals" }],
    required: ["Client feedback recorded", "Revised version approved if terms changed"],
    actions: ["Revise the proposal", "Record feedback"],
    completion: "The client has accepted a proposal.",
  },
  agreement: {
    id: "agreement",
    name: "Agreement",
    purpose: "Turn commercial acceptance into a signed contract. Acceptance is not a signature.",
    owner: ["founder", "executive", "sales"],
    entry: [{ label: "The client accepted a proposal", ok: (f) => f.proposalAccepted, remedy: "Wait for the client to accept the shared proposal, or revise it", section: "proposals" }],
    required: ["Agreement prepared from an approved template", "Signature evidence"],
    actions: ["Prepare agreement", "Send for signature", "Record execution (authorized roles only)"],
    completion: "An agreement is executed with signature evidence.",
  },
  won: {
    id: "won",
    name: "Won",
    purpose: "Contracted. Onboarding and delivery continue on the project.",
    owner: ["founder", "executive"],
    entry: [{ label: "An agreement is executed", ok: (f) => f.agreementExecuted, remedy: "Record execution of a signed agreement (founder or executive)", section: "agreements" }],
    required: [],
    actions: ["Open the project", "Track onboarding"],
    completion: "Terminal for the opportunity.",
    terminal: true,
  },
  lost: {
    id: "lost",
    name: "Closed — not pursued",
    purpose: "Disqualified, declined or gone quiet. Kept for history and reporting.",
    owner: ["sales", "founder", "executive"],
    entry: [],
    required: ["A reason"],
    actions: ["Reopen"],
    completion: "Terminal.",
    terminal: true,
  },
};

export const PATHS: Record<EngagementType, Stage[]> = {
  website: ["new", "qualified", "discovery", "proposal", "negotiation", "agreement", "won"],
  software: ["new", "qualified", "discovery", "architecture", "proposal", "negotiation", "agreement", "won"],
  ai_automation: ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement", "won"],
  seo_growth: ["new", "qualified", "audit", "proposal", "negotiation", "agreement", "won"],
  enterprise: ["new", "qualified", "discovery", "audit", "architecture", "proposal", "negotiation", "agreement", "won"],
  general: ["new", "qualified", "discovery", "proposal", "negotiation", "agreement", "won"],
};

export const ENGAGEMENT_LABEL: Record<EngagementType, string> = {
  website: "Website",
  software: "Custom software / SaaS",
  ai_automation: "AI agents & automation",
  seo_growth: "SEO & growth (recurring)",
  enterprise: "Enterprise transformation",
  general: "General / to be scoped",
};

/** The engagement type an inquiry implies, from its needs and stated scope. Operators can change it. */
export function engagementFor(needs: string[], scope: string): EngagementType {
  const has = (n: string) => needs.includes(n);
  if (scope === "100+" && (has("automation") || has("ai") || needs.length >= 3)) return "enterprise";
  if (has("automation") || has("ai")) return "ai_automation";
  if (has("product")) return "software";
  if ((has("seo") || has("growth")) && !has("website")) return "seo_growth";
  if (has("website") || has("brand")) return "website";
  return "general";
}

export type StageCheck = { stage: Stage; unmet: string[] };

/** What stands between this opportunity and a stage. Empty `unmet` means it may move. */
export function checkStage(target: Stage, facts: OppFacts): StageCheck {
  return { stage: target, unmet: STAGES[target].entry.filter((c) => !c.ok(facts)).map((c) => c.label) };
}

export type Blocker = { label: string; remedy: string; section: string | null };

/**
 * Whether a move is possible and, when it is not, why and what unblocks it.
 * Mirrors the rules in `moveStage` (which remains the only way to move):
 * off-path stages are refused, `won` can never be forced, other unmet checks
 * can be overridden only with a written exception reason.
 */
export type StageGate = { target: Stage; onPath: boolean; blockers: Blocker[]; forceable: boolean };

export function stageGate(type: EngagementType, target: Stage, facts: OppFacts): StageGate {
  const onPath = target === "lost" || PATHS[type].includes(target);
  const blockers = STAGES[target].entry
    .filter((c) => !c.ok(facts))
    .map((c) => ({ label: c.label, remedy: c.remedy ?? "Complete this check", section: c.section ?? null }));
  return { target, onPath, blockers, forceable: onPath && target !== "won" && target !== "lost" };
}

/** The next stage on this engagement's path, or null at the end. */
export function nextStage(type: EngagementType, current: Stage): Stage | null {
  const path = PATHS[type];
  const i = path.indexOf(current);
  return i >= 0 && i < path.length - 1 ? path[i + 1] : null;
}

/* ---- Delivery templates: one per engagement shape, never one rigid lifecycle. ---- */

export type ProjectTemplate = { id: string; label: string; phases: string[]; onboarding: { key: string; label: string; owner: "client" | "studio"; detail: string }[] };

const ONBOARDING_BASE: ProjectTemplate["onboarding"] = [
  { key: "engagement", label: "Confirm engagement details", owner: "client", detail: "Scope, start date and the people who decide." },
  { key: "stakeholders", label: "Name your stakeholders", owner: "client", detail: "Who approves, who supplies content, who is technical." },
  { key: "communication", label: "Communication preferences", owner: "client", detail: "Where updates go and how often." },
  { key: "kickoff", label: "Kickoff scheduled", owner: "studio", detail: "We propose times; nothing is booked automatically." },
];

export const TEMPLATES: Record<EngagementType, ProjectTemplate> = {
  website: {
    id: "website",
    label: "Website engagement",
    phases: ["Discovery", "Strategy", "Architecture", "Design", "Development", "Content", "Quality assurance", "Launch", "Optimization"],
    onboarding: [...ONBOARDING_BASE, { key: "brand_assets", label: "Share brand assets", owner: "client", detail: "Logo files, fonts, photography, guidelines." }, { key: "access", label: "Grant access to the current site and domain", owner: "client", detail: "Through an invitation from your provider. Never send passwords." }],
  },
  software: {
    id: "software",
    label: "Software engagement",
    phases: ["Discovery", "Architecture", "Design", "Build", "Integration", "Quality assurance", "Launch", "Operate"],
    onboarding: [...ONBOARDING_BASE, { key: "requirements", label: "Confirm business requirements", owner: "client", detail: "We pre-fill these from discovery; correct anything wrong." }, { key: "technical_contacts", label: "Technical stakeholders", owner: "client", detail: "Who owns hosting, identity and data." }, { key: "repo_access", label: "Repository and cloud access", owner: "client", detail: "Invite our accounts with least privilege. Never send passwords." }],
  },
  ai_automation: {
    id: "ai_automation",
    label: "AI automation engagement",
    phases: ["Operational discovery", "Process mapping", "Solution architecture", "Integration planning", "Implementation", "Evaluation", "Security and permission validation", "Controlled deployment", "Monitoring", "Optimization"],
    onboarding: [...ONBOARDING_BASE, { key: "processes", label: "Confirm the processes in scope", owner: "client", detail: "Pre-filled from your inquiry and blueprint." }, { key: "systems", label: "Connect systems with restricted permissions", owner: "client", detail: "OAuth or scoped API keys through your provider's admin. Never send passwords." }, { key: "approvers", label: "Name approvers for human-in-the-loop steps", owner: "client", detail: "Who signs off before anything external happens." }, { key: "data_review", label: "Data handling review", owner: "studio", detail: "What the system may read, store and send." }],
  },
  seo_growth: {
    id: "seo_growth",
    label: "SEO and growth engagement",
    phases: ["Baseline assessment", "Technical audit", "Opportunity identification", "Strategy", "Implementation", "Content development", "Monitoring", "Reporting", "Iteration"],
    onboarding: [...ONBOARDING_BASE, { key: "analytics_access", label: "Analytics and Search Console access", owner: "client", detail: "Add our account as a user. Never send passwords." }, { key: "goals", label: "Confirm growth goals", owner: "client", detail: "What counts as a result for the business." }],
  },
  enterprise: {
    id: "enterprise",
    label: "Enterprise program",
    phases: ["Mobilization", "Operational discovery", "Architecture", "Roadmap", "Implementation waves", "Evaluation", "Security review", "Rollout", "Operate and optimize"],
    onboarding: [...ONBOARDING_BASE, { key: "governance", label: "Governance and steering group", owner: "client", detail: "Who decides, how often you meet." }, { key: "security", label: "Security and procurement requirements", owner: "client", detail: "Policies we must meet before access." }],
  },
  general: {
    id: "general",
    label: "General engagement",
    phases: ["Discovery", "Plan", "Build", "Review", "Launch", "Support"],
    onboarding: ONBOARDING_BASE,
  },
};
