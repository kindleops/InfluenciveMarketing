/**
 * Who can do what. Pure data, enforced on the server by `requireStaff` /
 * `requireClient` and inside every domain service that changes state.
 *
 * Staff roles live on the user; client roles live on the membership, so one
 * person's access is always scoped to one company at a time.
 */
export type StaffRole = "founder" | "executive" | "operator" | "sales" | "engineer" | "designer";
export type ClientRole = "owner" | "admin" | "member" | "viewer";

export type StaffCapability =
  | "crm.read"
  | "crm.write"
  | "audit.run"
  | "proposal.write"
  | "proposal.approve"
  | "proposal.share"
  | "agreement.write"
  | "agreement.execute"
  | "project.read"
  | "project.write"
  | "client.invite"
  | "workforce.assign"
  | "invoice.read"
  | "invoice.write"
  | "communication.send"
  | "events.manage"
  | "reports.read"
  | "policy.write"
  | "users.manage"
  | "integrations.read"
  | "intelligence.run"
  | "catalog.write"
  | "files.write";

const ALL: StaffCapability[] = [
  "crm.read", "crm.write", "audit.run", "proposal.write", "proposal.approve", "proposal.share", "agreement.write", "agreement.execute",
  "project.read", "project.write", "client.invite", "workforce.assign", "invoice.read", "invoice.write", "communication.send",
  "events.manage", "reports.read", "policy.write", "users.manage", "integrations.read", "intelligence.run", "catalog.write", "files.write",
];

export const STAFF_MATRIX: Record<StaffRole, readonly StaffCapability[]> = {
  founder: ALL,
  executive: ALL.filter((c) => c !== "policy.write" && c !== "users.manage"),
  operator: ["crm.read", "crm.write", "audit.run", "proposal.write", "proposal.share", "agreement.write", "project.read", "project.write", "client.invite", "workforce.assign", "invoice.read", "communication.send", "events.manage", "reports.read", "intelligence.run", "files.write"],
  sales: ["crm.read", "crm.write", "audit.run", "proposal.write", "proposal.share", "agreement.write", "invoice.read", "communication.send", "reports.read", "intelligence.run"],
  engineer: ["crm.read", "project.read", "project.write", "workforce.assign", "files.write"],
  designer: ["crm.read", "project.read", "project.write", "files.write"],
};

export const STAFF_LABEL: Record<StaffRole, string> = {
  founder: "Founder",
  executive: "Executive",
  operator: "Operator",
  sales: "Sales",
  engineer: "Engineer",
  designer: "Designer",
};

export const staffCan = (role: StaffRole, cap: StaffCapability) => STAFF_MATRIX[role].includes(cap);

export type ClientCapability = "approve" | "billing" | "invite" | "download" | "comment" | "analytics" | "onboarding";

export const CLIENT_MATRIX: Record<ClientRole, readonly ClientCapability[]> = {
  owner: ["approve", "billing", "invite", "download", "comment", "analytics", "onboarding"],
  admin: ["approve", "billing", "invite", "download", "comment", "analytics", "onboarding"],
  member: ["approve", "download", "comment", "analytics", "onboarding"],
  viewer: ["download", "analytics"],
};

export const clientCan = (role: ClientRole, cap: ClientCapability) => CLIENT_MATRIX[role].includes(cap);

export class Forbidden extends Error {
  constructor(message = "You don't have permission to do that.") {
    super(message);
  }
}
