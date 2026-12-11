/**
 * Staged commercial authority for agents (and any non-founder role).
 *
 * A level is a ceiling on what an agent role may do. No level takes effect
 * because it is written here: a grant counts only once its capability has
 * been verified, a founder has approved it, monitoring is in place, and the
 * workforce adapter that would run the role is actually connected. Until
 * then every role's effective level is 0.
 *
 * Pure module: no "@/" imports.
 */

export type Level = 0 | 1 | 2 | 3 | 4;

export const LEVELS: Record<Level, { name: string; may: string; requires: string }> = {
  0: { name: "Research and drafts", may: "Research public information, analyse, classify opportunities and prepare drafts for a person.", requires: "Nothing beyond staff access to the CRM." },
  1: { name: "Approved conversations", may: "Hold low-risk conversations within established policies (answering inbound questions from approved content, proposing times from an approved link).", requires: "A verified evaluation of conversation quality, an approved policy, and monitoring of every conversation." },
  2: { name: "Indicative pricing", may: "Quote indicative ranges that a founder or executive has approved in the catalog.", requires: "Level 1 in force, approved price bands for the services concerned, and a delegate role on the pricing policy." },
  3: { name: "Proposal preparation", may: "Prepare complete proposals using approved commercial terms, for a person to approve and send.", requires: "Level 2 in force and approved proposal terms." },
  4: { name: "Delegated execution", may: "Act within explicitly delegated limits written into the grant (for example: issue an approved standard proposal below a stated value).", requires: "Level 3 in force, written limits, and founder approval of each delegation." },
};

/** Never delegated at any level: always a founder decision. */
export const HARD_LIMITS = [
  { key: "pricing_exception", label: "Pricing exceptions" },
  { key: "binding_commitment", label: "Binding commitments (timelines, results, guarantees)" },
  { key: "financial_transaction", label: "Financial transactions (charges, refunds, credits)" },
  { key: "material_discount", label: "Material discounts" },
  { key: "contract_execution", label: "Contract execution" },
  { key: "unapproved_service", label: "Selling a service that is not ready and verified" },
  { key: "sensitive_data", label: "Access to sensitive customer data" },
  { key: "external_communication", label: "External communications, until a verified level 1 grant covers the specific channel" },
] as const;

export type Action =
  | "research.public"
  | "audit.public_site"
  | "draft.outreach"
  | "draft.proposal"
  | "crm.update"
  | "followup.schedule"
  | "converse.inbound"
  | "quote.indicative"
  | "proposal.prepare"
  | "proposal.issue_standard"
  | (typeof HARD_LIMITS)[number]["key"];

/** The lowest level at which an action is possible at all; null means never delegated. */
export const ACTION_LEVEL: Record<Action, Level | null> = {
  "research.public": 0,
  "audit.public_site": 0,
  "draft.outreach": 0,
  "draft.proposal": 0,
  "crm.update": 0,
  "followup.schedule": 0,
  "converse.inbound": 1,
  "quote.indicative": 2,
  "proposal.prepare": 3,
  "proposal.issue_standard": 4,
  pricing_exception: null,
  binding_commitment: null,
  financial_transaction: null,
  material_discount: null,
  contract_execution: null,
  unapproved_service: null,
  sensitive_data: null,
  external_communication: null,
};

export type Division =
  | "market_intelligence"
  | "prospect_discovery"
  | "opportunity_assessment"
  | "sales_development"
  | "solutions_architecture"
  | "proposal_development"
  | "account_management"
  | "content_growth"
  | "partnerships"
  | "delivery_coordination";

export const DIVISIONS: Record<Division, string> = {
  market_intelligence: "Market intelligence",
  prospect_discovery: "Prospect discovery",
  opportunity_assessment: "Technical opportunity assessment",
  sales_development: "Sales development",
  solutions_architecture: "Solutions architecture",
  proposal_development: "Proposal development",
  account_management: "Account management",
  content_growth: "Content and growth",
  partnerships: "Partnership development",
  delivery_coordination: "Delivery coordination",
};

/** Agent roles and the highest level each could ever be granted. */
export const ROLES: { key: string; name: string; division: Division; ceiling: Level }[] = [
  { key: "market_analyst", name: "Market analyst", division: "market_intelligence", ceiling: 0 },
  { key: "prospect_researcher", name: "Prospect researcher", division: "prospect_discovery", ceiling: 0 },
  { key: "site_assessor", name: "Website assessor", division: "opportunity_assessment", ceiling: 0 },
  { key: "opportunity_analyst", name: "Opportunity analyst", division: "opportunity_assessment", ceiling: 0 },
  { key: "sdr", name: "Sales development agent", division: "sales_development", ceiling: 1 },
  { key: "inbound_concierge", name: "Inbound concierge", division: "sales_development", ceiling: 2 },
  { key: "solutions_architect", name: "Solutions architect", division: "solutions_architecture", ceiling: 2 },
  { key: "proposal_writer", name: "Proposal writer", division: "proposal_development", ceiling: 4 },
  { key: "account_manager", name: "Account manager", division: "account_management", ceiling: 1 },
  { key: "content_strategist", name: "Content strategist", division: "content_growth", ceiling: 0 },
  { key: "partnership_scout", name: "Partnership scout", division: "partnerships", ceiling: 0 },
  { key: "delivery_coordinator", name: "Delivery coordinator", division: "delivery_coordination", ceiling: 1 },
];
export const roleByKey = (k: string) => ROLES.find((r) => r.key === k);

export type GrantState = {
  level: Level;
  status: "specified" | "verified" | "approved" | "active" | "suspended";
  verifiedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  monitoring: string | null;
};

/**
 * The level that actually applies. Everything short of a verified, approved,
 * monitored, active grant on a connected adapter is level 0.
 */
export function effectiveLevel(role: string, grant: GrantState | null, adapterConnected: boolean): { level: Level; reasons: string[] } {
  const r = roleByKey(role);
  const reasons: string[] = [];
  if (!r) return { level: 0, reasons: ["Unknown role."] };
  if (!grant || grant.level === 0) return { level: 0, reasons };
  if (!adapterConnected) reasons.push("The workforce adapter is not connected, so no agent can act.");
  if (grant.status !== "active") reasons.push(`Grant is ${grant.status}, not active.`);
  if (!grant.verifiedAt) reasons.push("Capability not verified.");
  if (!grant.approvedBy || !grant.approvedAt) reasons.push("Not approved by a founder.");
  if (!grant.monitoring?.trim()) reasons.push("No monitoring in place.");
  if (grant.level > r.ceiling) reasons.push(`Above this role's ceiling of level ${r.ceiling}.`);
  return { level: reasons.length ? 0 : grant.level, reasons };
}

/** Whether an agent role may take an action now. Hard limits always escalate to the founder. */
export function decide(action: Action, level: Level): { outcome: "allowed" | "draft_for_person" | "founder_only"; why: string } {
  const need = ACTION_LEVEL[action];
  if (need === null) return { outcome: "founder_only", why: "A hard limit: always a founder decision." };
  if (level >= need) return { outcome: "allowed", why: `Level ${level} covers it.` };
  return { outcome: "draft_for_person", why: `Needs level ${need}; prepare it for a person instead.` };
}
