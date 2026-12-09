import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { decide } from "./policy";
import { classify } from "./classification";

/**
 * The workforce boundary.
 *
 * ASCNDIX is the commercial and client-facing system; the intended execution
 * layer is AGNTEI. This codebase has no verified AGNTEI API, credentials or
 * documentation, so it does not invent a contract or pretend work is
 * happening. Instead:
 *
 *   none    (production default) assignments are recorded as `queued` for
 *           a person to pick up. Nothing claims to be working on them.
 *   test    a labelled adapter for tests and local runs: accepts
 *           assignments and lets a test move them through states.
 *   agntei  boundary only. Reports "not connected" until an API contract
 *           and credentials exist (AGNTEI_API_URL, AGNTEI_API_KEY).
 *
 * Interface every adapter implements, and what AGNTEI would need to provide:
 *   createAssignment(capability, title, brief, context refs) → external id
 *   status updates (accepted, in_progress, blocked, completed, failed)
 *   deliverables / findings / review requirements attached to completion
 *   blockers and completion events delivered by a verified webhook
 */
export type Capability = "sales" | "strategy" | "engineering" | "design" | "automation" | "growth" | "quality" | "client_success" | "executive";
export type AssignmentStatus = "queued" | "accepted" | "in_progress" | "blocked" | "completed" | "failed" | "cancelled";

export const CAPABILITY_LABEL: Record<Capability, string> = {
  executive: "Executive leadership",
  sales: "Sales & business development",
  strategy: "Strategy & architecture",
  engineering: "Engineering",
  design: "Design",
  automation: "Automation",
  growth: "Growth",
  quality: "Quality assurance",
  client_success: "Client success",
};

export type AdapterId = "none" | "test" | "agntei";

export function adapterInUse(): { id: AdapterId; label: string; connected: boolean; note: string } {
  const pick = (process.env.WORKFORCE_ADAPTER as AdapterId | undefined) ?? (process.env.NODE_ENV === "production" ? "none" : "test");
  if (pick === "agntei") {
    return { id: "agntei", label: "AGNTEI", connected: false, note: process.env.AGNTEI_API_URL ? "AGNTEI_API_URL is set, but no verified AGNTEI assignment API contract is implemented yet." : "Not connected: no AGNTEI API URL, credentials or contract." };
  }
  if (pick === "test") return { id: "test", label: "Test adapter", connected: true, note: "TEST ADAPTER — assignments are recorded and moved by tests only. No agents run." };
  return { id: "none", label: "Manual queue", connected: true, note: "Assignments are queued for a person; no automated workforce is connected." };
}

export async function createAssignment(
  db: Db,
  actor: Actor,
  a: { key: string; capability: Capability; title: string; brief: string; companyId?: string | null; opportunityId?: string | null; projectId?: string | null },
) {
  const d = await decide(db, "workforce.assign", actor.kind === "staff" ? actor.role : null);
  if (!d.allowed) throw new Error(d.reason);
  const adapter = adapterInUse();
  if (adapter.id === "agntei") throw new Error(adapter.note);
  const assignmentId = id("asg");
  const t = now();
  const r = await db.run(
    "INSERT INTO assignments (id, idempotency_key, adapter, capability, title, brief, status, company_id, opportunity_id, project_id, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?, 'queued', ?,?,?,?,?,?) ON CONFLICT (idempotency_key) DO NOTHING",
    [assignmentId, a.key, adapter.id, a.capability, a.title.slice(0, 300), a.brief.slice(0, 4000), a.companyId ?? null, a.opportunityId ?? null, a.projectId ?? null, actor.id, t, t],
  );
  if (!r.changes) return null; // already created: idempotent
  await classify(db, "assignments", assignmentId, { companyId: a.companyId, opportunityId: a.opportunityId, projectId: a.projectId });
  await record(db, actor, { kind: "assignment.created", summary: `${CAPABILITY_LABEL[a.capability]}: ${a.title} (${adapter.label}${adapter.id === "test" ? ", test" : ""})`, companyId: a.companyId, opportunityId: a.opportunityId, projectId: a.projectId, entity: { kind: "assignment", id: assignmentId } });
  return assignmentId;
}

/** Test adapter only: move an assignment, as a connected workforce would report. */
export async function testAdapterUpdate(db: Db, assignmentId: string, status: AssignmentStatus, result?: string) {
  const a = await db.get<{ adapter: string; title: string; company_id: string | null; opportunity_id: string | null; project_id: string | null }>("SELECT * FROM assignments WHERE id = ?", [assignmentId]);
  if (!a || a.adapter !== "test") throw new Error("Only test-adapter assignments can be moved this way.");
  await db.run("UPDATE assignments SET status = ?, result = ?, updated_at = ? WHERE id = ?", [status, result ?? null, now(), assignmentId]);
  await record(db, { kind: "workforce", id: null, name: "Test adapter" }, { kind: `assignment.${status}`, summary: `${a.title}: ${status.replace("_", " ")} (test adapter)`, companyId: a.company_id, opportunityId: a.opportunity_id, projectId: a.project_id });
}
