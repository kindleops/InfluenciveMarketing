import type { Db } from "./db";
import { id, now } from "./db";
import type { Actor } from "./auth/users";
import { record } from "./activity";
import { decide } from "./policy";
import { classify } from "./classification";
import { isProductionDeployment } from "./env-guard";

/**
 * The workforce boundary.
 *
 * ASCNDIX is the commercial and client-facing system; the intended execution
 * layer is AGNTEI. Adapters:
 *
 *   none    (production default) assignments are recorded as `queued` for
 *           a person to pick up. Nothing claims to be working on them.
 *   test    a labelled adapter for tests and local runs: accepts
 *           assignments, lets a test move them through states, and returns
 *           a deliverable for internal review on completion.
 *   agntei  refuses honestly. As reviewed on 2026-12-09, AGNTEI has no
 *           remote interface this system can call (see AGNTEI_MISSING; the
 *           integration requirements contract is kept with the founder). An assignment routed to it is
 *           recorded as `failed` with the exact refusal, never silently
 *           dropped and never shown as in progress.
 *
 * Interface every adapter implements, and what AGNTEI would need to provide:
 *   dispatch(assignment: capability, title, brief, context refs, idempotency key) → external id
 *   status updates (accepted, in_progress, blocked, completed, failed)
 *   deliverables / findings / review requirements attached to completion
 *   blockers and completion events delivered by a verified (signed) webhook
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

/** What AGNTEI would have to expose before this adapter can dispatch anything (facts verified 2026-12-09). */
export const AGNTEI_MISSING = [
  "a hosted, network-reachable API endpoint",
  "scoped machine credentials per integration",
  "a task type for non-code work (assignments not tied to a source repository)",
  "an idempotency key and external-reference field on assignment creation",
  "signed outbound webhooks for status, blocker and completion events",
  "a deployed, authenticated control plane for remote execution",
] as const;

export const AGNTEI_REFUSAL = `AGNTEI cannot receive assignments yet. Missing: ${AGNTEI_MISSING.join("; ")}.`;

export function adapterInUse(): { id: AdapterId; label: string; connected: boolean; note: string } {
  const configured = process.env.WORKFORCE_ADAPTER?.trim() as AdapterId | undefined;
  // The test adapter can never run in a production deployment.
  const pick = configured === "test" && isProductionDeployment() ? "none" : (configured ?? (process.env.NODE_ENV === "production" ? "none" : "test"));
  if (pick === "agntei") return { id: "agntei", label: "AGNTEI", connected: false, note: `Not connected. ${AGNTEI_REFUSAL} Assignments routed here are recorded as failed with this reason.` };
  if (pick === "test") return { id: "test", label: "Test adapter", connected: true, note: "TEST ADAPTER — assignments are recorded and moved by tests only. No agents run." };
  return { id: "none", label: "Manual queue", connected: true, note: "Assignments are queued for a person; no automated workforce is connected." };
}

/** Dispatch to the adapter. Only AGNTEI would call out; today it refuses with the missing interfaces. */
function dispatch(adapter: AdapterId): { ok: true; error?: undefined } | { ok: false; error: string } {
  if (adapter === "agntei") return { ok: false, error: AGNTEI_REFUSAL };
  return { ok: true };
}

/**
 * Record an assignment (idempotent by `key`). Returns the new id, or null
 * when an assignment with that key already exists. With the AGNTEI adapter
 * the row is still written, as `failed` with the refusal, so the work is
 * visible and can be picked up by a person.
 */
export async function createAssignment(
  db: Db,
  actor: Actor,
  a: { key: string; capability: Capability; title: string; brief: string; companyId?: string | null; opportunityId?: string | null; projectId?: string | null; originEventId?: string | null; assignee?: string | null },
) {
  const d = await decide(db, "workforce.assign", actor.kind === "staff" ? actor.role : null);
  if (!d.allowed) throw new Error(d.reason);
  const adapter = adapterInUse();
  const assignmentId = id("asg");
  const t = now();
  const r = await db.run(
    "INSERT INTO assignments (id, idempotency_key, adapter, capability, title, brief, status, company_id, opportunity_id, project_id, origin_event_id, assignee, created_by, created_at, updated_at) VALUES (?,?,?,?,?,?, 'queued', ?,?,?,?,?,?,?,?) ON CONFLICT (idempotency_key) DO NOTHING",
    [assignmentId, a.key, adapter.id, a.capability, a.title.slice(0, 300), a.brief.slice(0, 4000), a.companyId ?? null, a.opportunityId ?? null, a.projectId ?? null, a.originEventId ?? null, a.assignee?.slice(0, 200) ?? null, actor.id, t, t],
  );
  if (!r.changes) return null; // already created: idempotent
  await classify(db, "assignments", assignmentId, { companyId: a.companyId, opportunityId: a.opportunityId, projectId: a.projectId });
  const sent = dispatch(adapter.id);
  if (!sent.ok) await db.run("UPDATE assignments SET status = 'failed', error = ?, updated_at = ? WHERE id = ?", [sent.error, now(), assignmentId]);
  await record(db, actor, {
    kind: sent.ok ? "assignment.created" : "assignment.refused",
    summary: `${CAPABILITY_LABEL[a.capability]}: ${a.title} (${adapter.label}${adapter.id === "test" ? ", test" : ""})${sent.ok ? "" : " — not dispatched: AGNTEI has no remote interface yet"}`,
    companyId: a.companyId,
    opportunityId: a.opportunityId,
    projectId: a.projectId,
    entity: { kind: "assignment", id: assignmentId },
    detail: sent.ok ? undefined : { error: sent.error },
  });
  return assignmentId;
}

type AssignmentRow = { id: string; adapter: string; title: string; status: AssignmentStatus; company_id: string | null; opportunity_id: string | null; project_id: string | null };

/** Test adapter only: move an assignment, as a connected workforce would report. */
export async function testAdapterUpdate(db: Db, assignmentId: string, status: AssignmentStatus, result?: string, opts: { assignee?: string | null; error?: string | null } = {}) {
  const a = await db.get<AssignmentRow>("SELECT * FROM assignments WHERE id = ?", [assignmentId]);
  if (!a || a.adapter !== "test") throw new Error("Only test-adapter assignments can be moved this way.");
  const t = now();
  await db.run("UPDATE assignments SET status = ?, result = ?, assignee = COALESCE(?, assignee), error = ?, completed_at = ?, updated_at = ? WHERE id = ?", [
    status,
    result ?? null,
    opts.assignee ?? (status === "accepted" ? "Test adapter" : null),
    status === "failed" ? (opts.error ?? result ?? "Failed (test adapter).") : null,
    status === "completed" ? t : null,
    t,
    assignmentId,
  ]);
  await record(db, { kind: "workforce", id: null, name: "Test adapter" }, { kind: `assignment.${status}`, summary: `${a.title}: ${status.replace("_", " ")} (test adapter)`, companyId: a.company_id, opportunityId: a.opportunity_id, projectId: a.project_id, entity: { kind: "assignment", id: assignmentId } });
}

/**
 * Test adapter only: the deliverable return path. Completes the assignment
 * and creates a deliverable linked to it (`deliverables.assignment_id`) in
 * `in_progress` with `review_state = 'pending'` (awaiting internal review): the studio reviews it
 * before anything reaches the client. Idempotent per assignment.
 */
export async function testAdapterComplete(db: Db, assignmentId: string, d: { title: string; description?: string | null; link?: string | null; result?: string | null }) {
  const a = await db.get<AssignmentRow>("SELECT * FROM assignments WHERE id = ?", [assignmentId]);
  if (!a || a.adapter !== "test") throw new Error("Only test-adapter assignments can be completed this way.");
  if (!a.project_id) throw new Error("A deliverable needs a project; this assignment has none.");
  if (d.link && !/^https:\/\//.test(d.link)) throw new Error("Links must be https.");
  const existing = await db.get<{ id: string }>("SELECT id FROM deliverables WHERE assignment_id = ?", [assignmentId]);
  if (existing) return { deliverableId: existing.id, created: false };
  const delId = id("dlv");
  const t = now();
  await db.tx(async (tx) => {
    await tx.run("INSERT INTO deliverables (id, project_id, title, description, link, status, review_state, assignment_id, created_at, updated_at) VALUES (?,?,?,?,?, 'in_progress', 'pending', ?, ?, ?)", [
      delId,
      a.project_id,
      `${d.title.trim().slice(0, 180)} (test adapter)`,
      d.description?.trim().slice(0, 4000) ?? null,
      d.link ?? null,
      assignmentId,
      t,
      t,
    ]);
    await tx.run("UPDATE assignments SET status = 'completed', result = ?, completed_at = ?, error = NULL, updated_at = ? WHERE id = ?", [d.result?.slice(0, 1000) ?? "Deliverable returned for internal review (test adapter).", t, t, assignmentId]);
    await record(tx, { kind: "workforce", id: null, name: "Test adapter" }, {
      kind: "assignment.completed",
      summary: `${a.title}: completed; deliverable "${d.title.trim().slice(0, 120)}" returned for internal review (test adapter)`,
      companyId: a.company_id,
      opportunityId: a.opportunity_id,
      projectId: a.project_id,
      entity: { kind: "deliverable", id: delId },
    });
  });
  return { deliverableId: delId, created: true };
}
