import type { Db } from "./db";
import { json, now } from "./db";
import type { StaffRole } from "./auth/roles";

/**
 * The autonomy and authority framework.
 *
 * Every action the system (or an operator, or a workforce adapter) can take
 * belongs to a class, and each class has a mode:
 *
 *   auto        do it, record it
 *   draft_only  prepare it for a person; never perform it automatically
 *   approval    performable only by, or after sign-off from, approver roles
 *   deny        not available in this deployment
 *
 * Defaults live here; the founder can override mode and approvers per action
 * (policy_overrides), and every decision is written to the activity log by
 * the caller. Routine work does not need the founder: approver lists name the
 * roles with that authority.
 */
export type ActionClass = "routine" | "delegated" | "material";
export type Mode = "auto" | "draft_only" | "approval" | "deny";

export type PolicyAction =
  | "crm.organize"
  | "qualification.run"
  | "audit.run"
  | "blueprint.attach"
  | "proposal.draft"
  | "proposal.share"
  | "agreement.prepare"
  | "agreement.execute"
  | "onboarding.start"
  | "project.create"
  | "workforce.assign"
  | "communication.internal"
  | "communication.transactional"
  | "communication.client_update"
  | "communication.sales_followup"
  | "communication.marketing"
  | "invoice.issue"
  | "invoice.record_payment"
  | "payment.charge"
  | "payment.refund"
  | "scope.change"
  | "policy.change";

export type Policy = { action: PolicyAction; label: string; class: ActionClass; mode: Mode; approvers: StaffRole[]; why: string };

const LEAD: StaffRole[] = ["founder", "executive"];

export const DEFAULT_POLICIES: Policy[] = [
  { action: "crm.organize", label: "Organize records (dedupe, link, update)", class: "routine", mode: "auto", approvers: [], why: "Internal bookkeeping with a full activity trail." },
  { action: "qualification.run", label: "Run qualification analysis", class: "routine", mode: "auto", approvers: [], why: "Internal analysis of what the prospect supplied." },
  { action: "audit.run", label: "Run a public website audit", class: "routine", mode: "auto", approvers: [], why: "Reads public pages only, at most a handful of requests." },
  { action: "blueprint.attach", label: "Attach a blueprint to an opportunity", class: "routine", mode: "auto", approvers: [], why: "Internal record." },
  { action: "proposal.draft", label: "Draft a proposal", class: "routine", mode: "auto", approvers: [], why: "Drafts are internal until approved." },
  { action: "proposal.share", label: "Share a proposal with a client", class: "material", mode: "approval", approvers: LEAD, why: "Puts pricing and scope in front of a client." },
  { action: "agreement.prepare", label: "Prepare an agreement from a template", class: "routine", mode: "auto", approvers: [], why: "Preparation only; nothing is binding." },
  { action: "agreement.execute", label: "Record an executed agreement", class: "material", mode: "approval", approvers: LEAD, why: "Binding contract. Requires signature evidence." },
  { action: "onboarding.start", label: "Start onboarding after execution", class: "routine", mode: "auto", approvers: [], why: "Follows a verified executed agreement." },
  { action: "project.create", label: "Create a project from a template", class: "routine", mode: "auto", approvers: [], why: "Follows a verified executed agreement." },
  { action: "workforce.assign", label: "Create workforce assignments", class: "routine", mode: "auto", approvers: [], why: "Scoped to the engagement; adapters enforce their own limits." },
  { action: "communication.internal", label: "Internal notifications", class: "routine", mode: "auto", approvers: [], why: "Stays inside the studio." },
  { action: "communication.transactional", label: "Transactional email (receipts, invitations)", class: "delegated", mode: "auto", approvers: [], why: "Expected by the recipient. Sent only through a configured provider." },
  { action: "communication.client_update", label: "Client project updates", class: "delegated", mode: "auto", approvers: [], why: "Within an active engagement's scope." },
  { action: "communication.sales_followup", label: "Sales follow-ups to prospects", class: "delegated", mode: "draft_only", approvers: ["founder", "executive", "sales"], why: "Prospects have not opted in to automated outreach." },
  {
    action: "communication.marketing",
    label: "Marketing email (consented subscribers only)",
    class: "material",
    mode: "deny",
    approvers: ["founder"],
    why: "Off until the founder decides (act.promotional_email). Never automatic: even when enabled, a person sends each campaign, and only to confirmed consent with no suppression.",
  },
  { action: "invoice.issue", label: "Issue an invoice", class: "material", mode: "approval", approvers: LEAD, why: "A financial commitment to a client." },
  { action: "invoice.record_payment", label: "Record a payment", class: "material", mode: "approval", approvers: LEAD, why: "Changes collected revenue." },
  { action: "payment.charge", label: "Charge a card or account", class: "material", mode: "deny", approvers: [], why: "No payment provider is integrated." },
  { action: "payment.refund", label: "Issue a refund", class: "material", mode: "deny", approvers: [], why: "No payment provider is integrated." },
  { action: "scope.change", label: "Change engagement scope", class: "material", mode: "approval", approvers: LEAD, why: "Alters what was contracted." },
  { action: "policy.change", label: "Change these policies", class: "material", mode: "approval", approvers: ["founder"], why: "Changes who holds authority." },
];

export async function policies(db: Db): Promise<Policy[]> {
  const rows = await db.all<{ action: string; mode: Mode; approver_roles: string }>("SELECT action, mode, approver_roles FROM policy_overrides");
  const over = new Map(rows.map((r) => [r.action, r]));
  return DEFAULT_POLICIES.map((p) => {
    const o = over.get(p.action);
    return o ? { ...p, mode: o.mode, approvers: json<StaffRole[]>(o.approver_roles, p.approvers) } : p;
  });
}

export async function policy(db: Db, action: PolicyAction): Promise<Policy> {
  return (await policies(db)).find((p) => p.action === action)!;
}

export type Decision = { allowed: boolean; mode: Mode; reason: string };

/**
 * May this actor perform this action now? `role` is null for the system
 * itself (event handlers): the system may only perform `auto` actions.
 */
export async function decide(db: Db, action: PolicyAction, role: StaffRole | null): Promise<Decision> {
  const p = await policy(db, action);
  if (p.mode === "deny") return { allowed: false, mode: p.mode, reason: `${p.label} is not enabled: ${p.why}` };
  if (p.mode === "auto") return { allowed: true, mode: p.mode, reason: "Routine action." };
  if (p.mode === "draft_only") return { allowed: false, mode: p.mode, reason: `${p.label} can be drafted, but a person sends it.` };
  if (role && p.approvers.includes(role)) return { allowed: true, mode: p.mode, reason: `Authorized: ${role} holds this authority.` };
  return { allowed: false, mode: p.mode, reason: `${p.label} needs one of: ${p.approvers.join(", ") || "nobody configured"}.` };
}

export async function setPolicy(db: Db, action: PolicyAction, mode: Mode, approvers: StaffRole[], by: string) {
  if (action === "policy.change" && (mode !== "approval" || !approvers.includes("founder"))) throw new Error("The founder must keep authority over policy changes.");
  if (action === "communication.marketing" && mode === "auto") throw new Error("Marketing email is never automatic: a person sends each campaign.");
  await db.run(
    "INSERT INTO policy_overrides (action, mode, approver_roles, updated_by, updated_at) VALUES (?,?,?,?,?) ON CONFLICT (action) DO UPDATE SET mode = excluded.mode, approver_roles = excluded.approver_roles, updated_by = excluded.updated_by, updated_at = excluded.updated_at",
    [action, mode, JSON.stringify(approvers), by, now()],
  );
}
