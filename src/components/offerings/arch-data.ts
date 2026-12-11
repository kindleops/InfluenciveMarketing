/**
 * The business-system architecture drawn on /solutions: the nine stages a
 * customer passes through, from first inquiry to the monthly report, and the
 * components inside each. The stages mirror the commercial workflow this
 * platform runs (docs/phase-viii/COMMERCIAL-WORKFLOW.md); the example record
 * moving through them is fictional (example.com).
 */
export type StageId = "inquiry" | "qualify" | "crm" | "orchestrate" | "proposal" | "agreement" | "onboard" | "operate" | "report";

export type Stage = {
  id: StageId;
  n: string;
  name: string;
  short: string;
  parts: { id: string; name: string }[];
  /** What happens here, in plain words. */
  does: string;
  /** The example record at this stage. */
  example: string;
};

export const STAGES: Stage[] = [
  { id: "inquiry", n: "01", name: "Customer inquiry", short: "Inquiry", parts: [{ id: "site", name: "Website and search" }, { id: "channels", name: "Paid and content" }, { id: "chat", name: "Forms and chat" }], does: "Demand arrives from search, campaigns, the website and messages, each source tracked.", example: "EX-0142 asks, from example.com: “Our quotes go out days late.”" },
  { id: "qualify", n: "02", name: "AI qualification", short: "Qualify", parts: [{ id: "answer", name: "Answers from approved content" }, { id: "score", name: "Rules-based score" }, { id: "brief", name: "Structured brief" }], does: "An assistant answers from approved material, asks what a good receptionist would ask, and writes a brief.", example: "Brief: 12 staff, quotes by email, CRM in use. Fit: process automation." },
  { id: "crm", n: "03", name: "CRM", short: "CRM", parts: [{ id: "records", name: "Records" }, { id: "pipeline", name: "Pipeline" }, { id: "routing", name: "Routing" }], does: "The brief becomes an opportunity with its source attributed, and a named person owns it.", example: "Opportunity EX-0142 created; source: assistant; owner: delivery lead." },
  { id: "orchestrate", n: "04", name: "Workflow orchestration", short: "Workflow", parts: [{ id: "handoffs", name: "Triggers and handoffs" }, { id: "retries", name: "Retries and dead-letter" }, { id: "approvals", name: "Approval gates" }], does: "The handoffs between systems run on their own, recover from failure and wait for a person where it matters.", example: "Discovery task assigned; reply with times sent after a person approved it." },
  { id: "proposal", n: "05", name: "Proposal", short: "Proposal", parts: [{ id: "modules", name: "Catalog modules" }, { id: "policy", name: "Policy check" }, { id: "authority", name: "Approval by authority" }], does: "A proposal is drafted from catalog modules, checked against approved policies and approved before it is sent.", example: "Proposal v2 drafted from 3 modules; approved internally on day 3." },
  { id: "agreement", n: "06", name: "Agreement", short: "Agreement", parts: [{ id: "accept", name: "Secure acceptance" }, { id: "sign", name: "Signature" }, { id: "terms", name: "Terms on record" }], does: "The client accepts on a secure link and the agreement is executed by an authorised role.", example: "Accepted on a secure link; agreement executed (test signature adapter)." },
  { id: "onboard", n: "07", name: "Onboarding", short: "Onboard", parts: [{ id: "workspace", name: "Client workspace" }, { id: "checklist", name: "Checklist" }, { id: "invite", name: "Invitations" }], does: "The client's workspace, project, milestones and checklist are created, and people are invited.", example: "Workspace created with 4 milestones; 2 people invited." },
  { id: "operate", n: "08", name: "Operations", short: "Operate", parts: [{ id: "app", name: "Application and data" }, { id: "agents", name: "Agents and tools" }, { id: "monitor", name: "Monitoring" }], does: "The delivered system runs: the application, the automations and agents, watched every day.", example: "Quote workflow live; runs logged; one retry handled on day 4." },
  { id: "report", n: "09", name: "Reporting", short: "Report", parts: [{ id: "dash", name: "Dashboards" }, { id: "attrib", name: "Attribution" }, { id: "monthly", name: "Monthly report" }], does: "What happened, what changed and what is next, with spend connected to results.", example: "Monthly report: quotes now sent the same day (example)." },
];

/** Which stages and components each system builds. Keys are SYSTEMS slugs. */
export const PATHS: Record<string, { stages: StageId[]; parts: string[] }> = {
  "customer-acquisition": { stages: ["inquiry", "qualify", "crm", "orchestrate", "report"], parts: ["site", "channels", "chat", "score", "pipeline", "routing", "handoffs", "attrib", "dash"] },
  "ai-workforce": { stages: ["qualify", "orchestrate", "proposal", "operate", "report"], parts: ["answer", "brief", "approvals", "handoffs", "modules", "agents", "monitor", "monthly"] },
  "business-operating-system": { stages: ["crm", "orchestrate", "proposal", "agreement", "onboard", "operate", "report"], parts: ["records", "pipeline", "handoffs", "approvals", "modules", "accept", "terms", "workspace", "checklist", "app", "dash"] },
  "ai-receptionist": { stages: ["inquiry", "qualify", "crm", "orchestrate"], parts: ["chat", "answer", "score", "brief", "records", "routing", "approvals"] },
  "process-automation": { stages: ["crm", "orchestrate", "onboard", "operate"], parts: ["records", "handoffs", "retries", "approvals", "checklist", "monitor"] },
  "search-visibility": { stages: ["inquiry", "report"], parts: ["site", "channels", "dash", "monthly"] },
  "software-product": { stages: ["onboard", "operate", "report"], parts: ["workspace", "invite", "app", "monitor", "dash"] },
  "revenue-infrastructure": { stages: ["inquiry", "qualify", "crm", "orchestrate", "report"], parts: ["channels", "score", "records", "pipeline", "routing", "handoffs", "attrib", "dash", "monthly"] },
  "data-intelligence": { stages: ["crm", "operate", "report"], parts: ["records", "app", "agents", "dash", "attrib", "monthly"] },
  "digital-transformation": { stages: ["inquiry", "qualify", "crm", "orchestrate", "proposal", "agreement", "onboard", "operate", "report"], parts: [] },
};

/** Digital transformation rebuilds the whole chain, wave by wave. */
export const allParts = (slug: string) => (PATHS[slug]?.parts.length ? PATHS[slug].parts : STAGES.flatMap((s) => s.parts.map((p) => p.id)));
