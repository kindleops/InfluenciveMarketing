import type { Db } from "./db";
import { id, json, nextRef, now } from "./db";
import type { Actor } from "./auth/users";
import { clientCan, Forbidden, staffCan } from "./auth/roles";
import { record } from "./activity";
import { assertStaff } from "./crm";
import { decide } from "./policy";
import { notifyStaff } from "./comms";
import { TEMPLATES, type EngagementType } from "./lifecycle";

/**
 * Project Operating System.
 *
 * Hierarchy, adapted to the records that exist:
 *   Company → Engagement (opportunity + agreement) → Project
 *     → Workstream (milestones.workstream, tasks.workstream)
 *       → Milestone (ordered, optional depends_on) → Task (tasks.project_id/milestone_id)
 *       → Deliverable (internal review → client approval)
 *   Risks (project_risks) and scope changes (change_requests) hang off the project.
 *
 * Progress is milestones completed / total. Task counts are never turned into
 * a percentage: they say nothing about how much of the outcome is done.
 *
 * Status is derived from recorded data plus the manual `health` field, with a
 * fixed precedence and a one-line definition for each state.
 */

/* ---- Derived status ---------------------------------------------------- */

export type DerivedStatus = "completed" | "blocked" | "at_risk" | "awaiting_client" | "awaiting_review" | "on_track";

export const STATUS_DEFS: Record<DerivedStatus, { label: string; definition: string; tone: "done" | "blocked" | "attention" | "progress" | "positive" }> = {
  on_track: { label: "On track", definition: "Nothing is overdue, blocked or waiting on anyone; work is moving to plan.", tone: "positive" },
  at_risk: { label: "At risk", definition: "Delivery is threatened: the team marked it at risk, a milestone is past its due date, or a high-severity risk is open.", tone: "attention" },
  blocked: { label: "Blocked", definition: "Work cannot move: the team recorded it as blocked, or a critical risk is open.", tone: "blocked" },
  awaiting_client: { label: "Awaiting client", definition: "Waiting on the client: a deliverable approval, an onboarding answer or a scope change needs their decision.", tone: "attention" },
  awaiting_review: { label: "Awaiting internal review", definition: "A deliverable is waiting for studio review before it goes to the client.", tone: "progress" },
  completed: { label: "Completed", definition: "The project is recorded as delivered or closed.", tone: "done" },
};

/** Precedence: the first state that applies is the headline; the rest are listed as signals. */
export const STATUS_ORDER: DerivedStatus[] = ["completed", "blocked", "at_risk", "awaiting_client", "awaiting_review", "on_track"];

export type ProjectFacts = {
  status: string;
  health: string;
  milestones: { status: string; due_at: string | null; name?: string }[];
  /** Deliverables submitted to the client and not yet decided. */
  clientApprovals: number;
  /** Client-owned onboarding items still to do. */
  clientOnboarding: number;
  /** Studio-proposed scope changes waiting for the client. */
  changesAwaitingClient: number;
  /** Deliverables with review_state = 'pending'. */
  internalReviews: number;
  /** Open risks by severity. Leave empty for client-facing views: the risk register is internal. */
  openRisks: { severity: string }[];
};

export type StatusView = { key: DerivedStatus; label: string; definition: string; tone: (typeof STATUS_DEFS)[DerivedStatus]["tone"]; reasons: string[]; signals: DerivedStatus[] };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function deriveProjectStatus(f: ProjectFacts, at = Date.now()): StatusView {
  const reasons: Partial<Record<DerivedStatus, string[]>> = {};
  const add = (k: DerivedStatus, why: string) => (reasons[k] = [...(reasons[k] ?? []), why]);

  if (f.status === "delivered" || f.status === "closed") add("completed", f.status === "closed" ? "Recorded as closed." : "Recorded as delivered.");
  if (f.health === "blocked") add("blocked", "The team recorded the project as blocked.");
  const critical = f.openRisks.filter((r) => r.severity === "critical").length;
  if (critical) add("blocked", `${plural(critical, "critical risk")} open.`);
  if (f.health === "at_risk") add("at_risk", "The team recorded the project as at risk.");
  const overdue = f.milestones.filter((m) => m.status !== "done" && m.due_at && Date.parse(m.due_at) < at);
  if (overdue.length) add("at_risk", `${plural(overdue.length, "milestone")} past due${overdue[0].name ? ` (${overdue[0].name})` : ""}.`);
  const high = f.openRisks.filter((r) => r.severity === "high").length;
  if (high) add("at_risk", `${plural(high, "high-severity risk")} open.`);
  if (f.clientApprovals) add("awaiting_client", `${plural(f.clientApprovals, "deliverable")} awaiting client approval.`);
  if (f.clientOnboarding) add("awaiting_client", `${plural(f.clientOnboarding, "onboarding item")} with the client.`);
  if (f.changesAwaitingClient) add("awaiting_client", `${plural(f.changesAwaitingClient, "scope change")} awaiting the client's decision.`);
  if (f.internalReviews) add("awaiting_review", `${plural(f.internalReviews, "deliverable")} awaiting internal review.`);

  const applicable = STATUS_ORDER.filter((k) => reasons[k]?.length);
  // A completed project is completed, whatever else is still recorded.
  const key: DerivedStatus = applicable.includes("completed") ? "completed" : (applicable[0] ?? "on_track");
  const def = STATUS_DEFS[key];
  return { key, label: def.label, definition: def.definition, tone: def.tone, reasons: reasons[key] ?? ["No overdue milestones, open decisions or recorded blockers."], signals: key === "completed" ? [] : applicable.filter((k) => k !== key) };
}

/** Milestones done / total, the current milestone and what comes next. */
export function milestoneProgress<T extends { status: string; position?: number; due_at?: string | null; name: string }>(ms: T[]) {
  const ordered = [...ms].sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0));
  const done = ordered.filter((m) => m.status === "done").length;
  const current = ordered.find((m) => m.status === "active") ?? ordered.find((m) => m.status !== "done") ?? null;
  const upcoming = ordered.filter((m) => m.status !== "done" && m !== current).slice(0, 3);
  return { done, total: ordered.length, current, upcoming };
}

type FactRow = {
  id: string;
  status: string;
  health: string;
  approvals: number | string;
  onboarding: number | string;
  changes: number | string;
  reviews: number | string;
};

/** Facts for many projects in two queries. `withRisks` false for client-facing views. */
export async function projectFactsMany(db: Db, projectIds: string[], withRisks = true): Promise<Map<string, ProjectFacts>> {
  const out = new Map<string, ProjectFacts>();
  if (!projectIds.length) return out;
  const marks = projectIds.map(() => "?").join(",");
  const [rows, milestones, risks] = await Promise.all([
    db.all<FactRow>(
      `SELECT p.id, p.status, p.health,
        (SELECT COUNT(*) FROM deliverables d WHERE d.project_id = p.id AND d.status = 'submitted') AS approvals,
        (SELECT COUNT(*) FROM onboarding_items o WHERE o.project_id = p.id AND o.owner = 'client' AND o.status = 'todo') AS onboarding,
        (SELECT COUNT(*) FROM change_requests c WHERE c.project_id = p.id AND c.status = 'proposed' AND c.requested_side = 'studio') AS changes,
        (SELECT COUNT(*) FROM deliverables d WHERE d.project_id = p.id AND d.review_state = 'pending' AND d.status <> 'approved') AS reviews
       FROM projects p WHERE p.id IN (${marks})`,
      projectIds,
    ),
    db.all<{ project_id: string; status: string; due_at: string | null; name: string }>(`SELECT project_id, status, due_at, name FROM milestones WHERE project_id IN (${marks}) ORDER BY position`, projectIds),
    withRisks ? db.all<{ project_id: string; severity: string }>(`SELECT project_id, severity FROM project_risks WHERE status = 'open' AND project_id IN (${marks})`, projectIds) : Promise.resolve([]),
  ]);
  for (const r of rows)
    out.set(r.id, {
      status: r.status,
      health: r.health,
      milestones: milestones.filter((m) => m.project_id === r.id),
      clientApprovals: Number(r.approvals),
      clientOnboarding: Number(r.onboarding),
      changesAwaitingClient: Number(r.changes),
      internalReviews: Number(r.reviews),
      openRisks: risks.filter((k) => k.project_id === r.id),
    });
  return out;
}

export async function projectStatus(db: Db, projectId: string, withRisks = true): Promise<StatusView | null> {
  const f = (await projectFactsMany(db, [projectId], withRisks)).get(projectId);
  return f ? deriveProjectStatus(f) : null;
}

/* ---- Helpers ------------------------------------------------------------- */

type ProjectRow = { id: string; ref: string; company_id: string; name: string; status: string; health: string; template: EngagementType };

async function projectOrThrow(db: Db, projectId: string): Promise<ProjectRow> {
  const p = await db.get<ProjectRow>("SELECT id, ref, company_id, name, status, health, template FROM projects WHERE id = ?", [projectId]);
  if (!p) throw new Error("Project not found.");
  return p;
}

const clean = (s: unknown, max: number) => (typeof s === "string" ? s.trim().slice(0, max) : "");

/* ---- Risks --------------------------------------------------------------- */

export const RISK_SEVERITIES = ["low", "medium", "high", "critical"] as const;
export const RISK_STATUSES = ["open", "mitigated", "closed"] as const;
export type RiskSeverity = (typeof RISK_SEVERITIES)[number];
export type RiskStatus = (typeof RISK_STATUSES)[number];

export async function addRisk(db: Db, actor: Actor, projectId: string, r: { title: string; detail?: string | null; severity: RiskSeverity; mitigation?: string | null; ownerId?: string | null }) {
  assertStaff(actor, "project.write");
  const p = await projectOrThrow(db, projectId);
  const title = clean(r.title, 200);
  if (!title) throw new Error("Name the risk.");
  if (!RISK_SEVERITIES.includes(r.severity)) throw new Error("Choose a severity.");
  if (r.ownerId && !(await db.get("SELECT id FROM users WHERE id = ? AND kind = 'staff'", [r.ownerId]))) throw new Error("The owner must be a studio member.");
  const riskId = id("rsk");
  await db.run("INSERT INTO project_risks (id, project_id, title, detail, severity, status, owner_id, mitigation, created_by, created_at) VALUES (?,?,?,?,?, 'open', ?,?,?,?)", [
    riskId,
    projectId,
    title,
    clean(r.detail, 2000) || null,
    r.severity,
    r.ownerId ?? null,
    clean(r.mitigation, 2000) || null,
    actor.id,
    now(),
  ]);
  await record(db, actor, { kind: "risk.opened", summary: `Risk (${r.severity}): ${title}`, companyId: p.company_id, projectId, entity: { kind: "risk", id: riskId } });
  return riskId;
}

export async function updateRisk(db: Db, actor: Actor, riskId: string, patch: { severity?: RiskSeverity; status?: RiskStatus; mitigation?: string | null; ownerId?: string | null }) {
  assertStaff(actor, "project.write");
  const r = await db.get<{ id: string; project_id: string; title: string; status: string; severity: string }>("SELECT id, project_id, title, status, severity FROM project_risks WHERE id = ?", [riskId]);
  if (!r) throw new Error("Risk not found.");
  const p = await projectOrThrow(db, r.project_id);
  if (patch.severity && !RISK_SEVERITIES.includes(patch.severity)) throw new Error("Choose a severity.");
  if (patch.status && !RISK_STATUSES.includes(patch.status)) throw new Error("Choose a status.");
  if (patch.ownerId && !(await db.get("SELECT id FROM users WHERE id = ? AND kind = 'staff'", [patch.ownerId]))) throw new Error("The owner must be a studio member.");
  const status = patch.status ?? r.status;
  const resolved = status === "open" ? null : now();
  await db.run("UPDATE project_risks SET severity = ?, status = ?, mitigation = COALESCE(?, mitigation), owner_id = COALESCE(?, owner_id), resolved_at = ? WHERE id = ?", [
    patch.severity ?? r.severity,
    status,
    patch.mitigation === undefined ? null : clean(patch.mitigation, 2000) || null,
    patch.ownerId ?? null,
    resolved,
    riskId,
  ]);
  const changes = [patch.severity && patch.severity !== r.severity ? `severity ${patch.severity}` : "", status !== r.status ? status : "", patch.mitigation ? "mitigation updated" : ""].filter(Boolean).join(", ");
  await record(db, actor, { kind: "risk.updated", summary: `Risk: ${r.title}${changes ? ` — ${changes}` : ""}`, companyId: p.company_id, projectId: p.id, entity: { kind: "risk", id: riskId } });
}

export async function listRisks(db: Db, actor: Actor, projectId: string) {
  assertStaff(actor, "project.read");
  return db.all<{ id: string; title: string; detail: string | null; severity: RiskSeverity; status: RiskStatus; owner_id: string | null; owner_name: string | null; mitigation: string | null; created_at: string; resolved_at: string | null; created_by_name: string | null }>(
    `SELECT r.id, r.title, r.detail, r.severity, r.status, r.owner_id, o.name AS owner_name, r.mitigation, r.created_at, r.resolved_at, c.name AS created_by_name
     FROM project_risks r LEFT JOIN users o ON o.id = r.owner_id LEFT JOIN users c ON c.id = r.created_by
     WHERE r.project_id = ?
     ORDER BY CASE r.status WHEN 'open' THEN 0 WHEN 'mitigated' THEN 1 ELSE 2 END, CASE r.severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, r.created_at DESC`,
    [projectId],
  );
}

/* ---- Scope changes ------------------------------------------------------------ */

export type ChangeRow = {
  id: string;
  ref: string;
  project_id: string;
  title: string;
  detail: string | null;
  impact: string | null;
  amount_cents: number | string | null;
  status: "proposed" | "approved" | "rejected" | "withdrawn";
  requested_by: string | null;
  requested_side: "studio" | "client";
  decided_by: string | null;
  decided_at: string | null;
  created_at: string;
};

/**
 * Propose a scope change.
 *   Studio side (`project.write`): goes to the client for a decision. A change
 *   that carries an amount puts a price in front of the client, so proposing
 *   one also needs `scope.change` policy authority.
 *   Client side (`comment` on their own company): goes to the studio. Clients
 *   describe the change; the studio prices it.
 */
export async function proposeChange(db: Db, actor: Actor, projectId: string, c: { title: string; detail?: string | null; impact?: string | null; amountCents?: number | null }) {
  const p = await projectOrThrow(db, projectId);
  const title = clean(c.title, 200);
  if (!title) throw new Error("Give the change a title.");
  let side: "studio" | "client";
  let amount: number | null = null;
  if (actor.kind === "client") {
    if (p.company_id !== actor.companyId) throw new Forbidden("That project isn't on your account.");
    if (!clientCan(actor.role, "comment")) throw new Forbidden("Your role on this account can't request changes.");
    side = "client";
  } else {
    assertStaff(actor, "project.write");
    side = "studio";
    if (c.amountCents != null) {
      if (!Number.isSafeInteger(c.amountCents) || c.amountCents < 0) throw new Error("The amount must be a whole number of cents, zero or more.");
      amount = c.amountCents || null;
    }
    if (amount) {
      const d = await decide(db, "scope.change", actor.role);
      if (!d.allowed) throw new Forbidden(`Proposing a priced change needs scope authority. ${d.reason}`);
    }
  }
  const crId = id("chg");
  await db.tx(async (tx) => {
    const ref = await nextRef(tx, "change_request", "CR");
    await tx.run("INSERT INTO change_requests (id, ref, project_id, title, detail, impact, amount_cents, status, requested_by, requested_side, created_at) VALUES (?,?,?,?,?,?,?, 'proposed', ?,?,?)", [
      crId,
      ref,
      projectId,
      title,
      clean(c.detail, 4000) || null,
      clean(c.impact, 1000) || null,
      amount,
      actor.id,
      side,
      now(),
    ]);
    await record(tx, actor, {
      kind: "change.proposed",
      summary: side === "client" ? `${actor.name} requested a change: ${title} (${ref}).` : `Scope change proposed for your decision: ${title} (${ref}).`,
      detail: { amountCents: amount, impact: clean(c.impact, 1000) || null },
      companyId: p.company_id,
      projectId,
      entity: { kind: "change_request", id: crId },
      visibility: "client",
    });
  });
  if (side === "client") await notifyStaff(db, ["founder", "executive", "operator"], { kind: "change.requested", title: `Change requested: ${title}`, href: `/workspace/projects/${projectId}?view=scope` });
  return crId;
}

/**
 * Decide a proposed change. The other side decides:
 *   studio-proposed → the client (needs `approve` on that company)
 *   client-requested → the studio (`project.write`; approving one with an
 *   amount needs `scope.change` policy authority)
 */
export async function decideChange(db: Db, actor: Actor, changeId: string, decision: "approved" | "rejected", note?: string, opts: { amountCents?: number | null } = {}) {
  if (decision !== "approved" && decision !== "rejected") throw new Error("Choose approve or reject.");
  const c = await db.get<ChangeRow>("SELECT * FROM change_requests WHERE id = ?", [changeId]);
  if (!c) throw new Error("Change request not found.");
  const p = await projectOrThrow(db, c.project_id);
  if (actor.kind === "client") {
    if (p.company_id !== actor.companyId) throw new Forbidden("That change isn't on your account.");
    if (!clientCan(actor.role, "approve")) throw new Forbidden("Your role on this account can't approve changes.");
    if (c.requested_side !== "studio") throw new Forbidden("The studio decides changes you requested.");
  } else {
    assertStaff(actor, "project.write");
    if (c.requested_side !== "client") throw new Forbidden("The client decides changes the studio proposed.");
    // The studio may price a client's request as it approves it.
    if (opts.amountCents != null) {
      if (!Number.isSafeInteger(opts.amountCents) || opts.amountCents < 0) throw new Error("The amount must be a whole number of cents, zero or more.");
      c.amount_cents = opts.amountCents || null;
    }
    if (decision === "approved" && Number(c.amount_cents ?? 0) > 0) {
      const d = await decide(db, "scope.change", actor.role);
      if (!d.allowed) throw new Forbidden(`Approving a priced change needs scope authority. ${d.reason}`);
    }
  }
  if (c.status !== "proposed") throw new Error("This change has already been decided.");
  const text = clean(note, 2000);
  if (decision === "rejected" && actor.kind === "client" && !text) throw new Error("Say why, so the team can adjust the proposal.");
  await db.tx(async (tx) => {
    const res = await tx.run("UPDATE change_requests SET status = ?, decided_by = ?, decided_at = ?, amount_cents = ? WHERE id = ? AND status = 'proposed'", [decision, actor.id, now(), c.amount_cents == null ? null : Number(c.amount_cents), changeId]);
    if (!res.changes) throw new Error("This change has already been decided.");
    await record(tx, actor, {
      kind: decision === "approved" ? "change.approved" : "change.rejected",
      summary: `${c.title} (${c.ref}): ${decision === "approved" ? "approved" : "declined"} by ${actor.name}${text ? ` — ${text.slice(0, 200)}` : ""}.`,
      detail: { note: text || null, amountCents: c.amount_cents == null ? null : Number(c.amount_cents) },
      companyId: p.company_id,
      projectId: p.id,
      entity: { kind: "change_request", id: changeId },
      visibility: "client",
    });
  });
  if (actor.kind === "client") await notifyStaff(db, ["founder", "executive", "operator"], { kind: "change.decided", title: `${c.ref} ${decision === "approved" ? "approved" : "declined"} by the client`, href: `/workspace/projects/${p.id}?view=scope` });
}

/** The side that raised a change may withdraw it while it is still proposed. */
export async function withdrawChange(db: Db, actor: Actor, changeId: string) {
  const c = await db.get<ChangeRow>("SELECT * FROM change_requests WHERE id = ?", [changeId]);
  if (!c) throw new Error("Change request not found.");
  const p = await projectOrThrow(db, c.project_id);
  if (actor.kind === "client") {
    if (p.company_id !== actor.companyId || c.requested_side !== "client" || !clientCan(actor.role, "comment")) throw new Forbidden();
  } else {
    assertStaff(actor, "project.write");
    if (c.requested_side !== "studio") throw new Forbidden("Only the client can withdraw a change they requested.");
  }
  const res = await db.run("UPDATE change_requests SET status = 'withdrawn', decided_by = ?, decided_at = ? WHERE id = ? AND status = 'proposed'", [actor.id, now(), changeId]);
  if (!res.changes) throw new Error("Only proposed changes can be withdrawn.");
  await record(db, actor, { kind: "change.withdrawn", summary: `${c.title} (${c.ref}) withdrawn.`, companyId: p.company_id, projectId: p.id, entity: { kind: "change_request", id: changeId }, visibility: "client" });
}

export type ChangeView = {
  id: string;
  ref: string;
  projectId: string;
  projectName: string;
  title: string;
  detail: string | null;
  impact: string | null;
  amountCents: number | null;
  currency: string;
  status: ChangeRow["status"];
  side: "studio" | "client";
  requestedByName: string | null;
  decidedByName: string | null;
  decidedAt: string | null;
  createdAt: string;
  /** True when the viewer's side is the one that must decide. */
  awaitingViewer: boolean;
};

async function changesWhere(db: Db, where: string, params: string[], viewer: "studio" | "client"): Promise<ChangeView[]> {
  const rows = await db.all<ChangeRow & { project_name: string; currency: string; requested_by_name: string | null; decided_by_name: string | null }>(
    `SELECT c.*, p.name AS project_name, co.currency, ru.name AS requested_by_name, du.name AS decided_by_name
     FROM change_requests c JOIN projects p ON p.id = c.project_id JOIN companies co ON co.id = p.company_id
     LEFT JOIN users ru ON ru.id = c.requested_by LEFT JOIN users du ON du.id = c.decided_by
     WHERE ${where} ORDER BY CASE c.status WHEN 'proposed' THEN 0 ELSE 1 END, c.created_at DESC LIMIT 200`,
    params,
  );
  return rows.map((r) => ({
    id: r.id,
    ref: r.ref,
    projectId: r.project_id,
    projectName: r.project_name,
    title: r.title,
    detail: r.detail,
    impact: r.impact,
    amountCents: r.amount_cents == null ? null : Number(r.amount_cents),
    currency: r.currency || "USD",
    status: r.status,
    side: r.requested_side,
    requestedByName: r.requested_by_name,
    decidedByName: r.decided_by_name,
    decidedAt: r.decided_at,
    createdAt: r.created_at,
    awaitingViewer: r.status === "proposed" && r.requested_side !== viewer,
  }));
}

export async function listChanges(db: Db, actor: Actor, projectId: string) {
  assertStaff(actor, "project.read");
  return changesWhere(db, "c.project_id = ?", [projectId], "studio");
}

/** The signed-in client's scope changes, across their company's projects only. */
export async function clientChanges(db: Db, actor: Actor) {
  if (actor.kind !== "client") throw new Forbidden();
  return changesWhere(db, "p.company_id = ?", [actor.companyId], "client");
}

/* ---- Milestones, workstreams and tasks ---------------------------------------- */

/** depends_on holds one milestone id, or a JSON array of ids. */
export function dependsOnIds(v: string | null | undefined): string[] {
  if (!v) return [];
  if (v.trim().startsWith("[")) return json<string[]>(v, []).filter((x) => typeof x === "string");
  return [v.trim()];
}

export async function addMilestone(db: Db, actor: Actor, projectId: string, m: { name: string; dueAt?: string | null; workstream?: string | null; description?: string | null; dependsOn?: string | null }) {
  assertStaff(actor, "project.write");
  const p = await projectOrThrow(db, projectId);
  const name = clean(m.name, 200);
  if (!name) throw new Error("Name the milestone.");
  if (m.dependsOn && !(await db.get("SELECT id FROM milestones WHERE id = ? AND project_id = ?", [m.dependsOn, projectId]))) throw new Error("A milestone can only depend on another milestone of the same project.");
  const pos = await db.get<{ n: number | string | null }>("SELECT MAX(position) AS n FROM milestones WHERE project_id = ?", [projectId]);
  const msId = id("mls");
  await db.run("INSERT INTO milestones (id, project_id, name, position, status, due_at, workstream, depends_on, description) VALUES (?,?,?,?, 'pending', ?,?,?,?)", [
    msId,
    projectId,
    name,
    pos?.n == null ? 0 : Number(pos.n) + 1,
    m.dueAt ?? null,
    clean(m.workstream, 80) || null,
    m.dependsOn ?? null,
    clean(m.description, 2000) || null,
  ]);
  await record(db, actor, { kind: "milestone.added", summary: `Milestone added: ${name}`, companyId: p.company_id, projectId, entity: { kind: "milestone", id: msId }, visibility: "client" });
  return msId;
}

export async function updateMilestone(db: Db, actor: Actor, milestoneId: string, patch: { dueAt?: string | null; workstream?: string | null; description?: string | null; dependsOn?: string | null }) {
  assertStaff(actor, "project.write");
  const m = await db.get<{ id: string; project_id: string; name: string }>("SELECT id, project_id, name FROM milestones WHERE id = ?", [milestoneId]);
  if (!m) throw new Error("Milestone not found.");
  const p = await projectOrThrow(db, m.project_id);
  if (patch.dependsOn) {
    if (patch.dependsOn === milestoneId) throw new Error("A milestone can't depend on itself.");
    if (!(await db.get("SELECT id FROM milestones WHERE id = ? AND project_id = ?", [patch.dependsOn, m.project_id]))) throw new Error("A milestone can only depend on another milestone of the same project.");
    // No cycles: walk the chain from the new dependency.
    const seen = new Set([milestoneId]);
    let cursor: string | undefined = patch.dependsOn;
    while (cursor) {
      if (seen.has(cursor)) throw new Error("That dependency would create a cycle.");
      seen.add(cursor);
      const next: { depends_on: string | null } | undefined = await db.get<{ depends_on: string | null }>("SELECT depends_on FROM milestones WHERE id = ?", [cursor]);
      cursor = dependsOnIds(next?.depends_on)[0];
    }
  }
  const sets: string[] = [];
  const vals: (string | null)[] = [];
  if (patch.dueAt !== undefined) (sets.push("due_at = ?"), vals.push(patch.dueAt));
  if (patch.workstream !== undefined) (sets.push("workstream = ?"), vals.push(clean(patch.workstream, 80) || null));
  if (patch.description !== undefined) (sets.push("description = ?"), vals.push(clean(patch.description, 2000) || null));
  if (patch.dependsOn !== undefined) (sets.push("depends_on = ?"), vals.push(patch.dependsOn || null));
  if (!sets.length) return;
  await db.run(`UPDATE milestones SET ${sets.join(", ")} WHERE id = ?`, [...vals, milestoneId]);
  await db.run("UPDATE projects SET updated_at = ? WHERE id = ?", [now(), p.id]);
  await record(db, actor, { kind: "milestone.updated", summary: `Milestone updated: ${m.name}${patch.dueAt ? ` — due ${patch.dueAt.slice(0, 10)}` : ""}`, companyId: p.company_id, projectId: p.id, entity: { kind: "milestone", id: milestoneId }, visibility: patch.dueAt !== undefined ? "client" : "internal" });
}

export async function addProjectTask(db: Db, actor: Actor, projectId: string, t: { title: string; detail?: string | null; milestoneId?: string | null; workstream?: string | null; assigneeId?: string | null; dueAt?: string | null }) {
  assertStaff(actor, "project.write");
  const p = await projectOrThrow(db, projectId);
  const title = clean(t.title, 300);
  if (!title) throw new Error("A task needs a title.");
  if (t.milestoneId && !(await db.get("SELECT id FROM milestones WHERE id = ? AND project_id = ?", [t.milestoneId, projectId]))) throw new Error("That milestone isn't on this project.");
  if (t.assigneeId && !(await db.get("SELECT id FROM users WHERE id = ? AND kind = 'staff' AND status = 'active'", [t.assigneeId]))) throw new Error("Assign the task to an active studio member.");
  const taskId = id("tsk");
  await db.run("INSERT INTO tasks (id, title, detail, status, assignee_id, due_at, company_id, project_id, milestone_id, workstream, source, created_by, created_at) VALUES (?,?,?, 'open', ?,?,?,?,?,?, 'project', ?,?)", [
    taskId,
    title,
    clean(t.detail, 2000) || null,
    t.assigneeId ?? null,
    t.dueAt ?? null,
    p.company_id,
    projectId,
    t.milestoneId ?? null,
    clean(t.workstream, 80) || null,
    actor.id,
    now(),
  ]);
  await record(db, actor, { kind: "task.created", summary: `Task: ${title}`, companyId: p.company_id, projectId, entity: { kind: "task", id: taskId } });
  return taskId;
}

export async function setProjectTaskStatus(db: Db, actor: Actor, taskId: string, status: "open" | "done" | "cancelled") {
  assertStaff(actor, "project.write");
  if (!["open", "done", "cancelled"].includes(status)) throw new Error("Choose a status.");
  const t = await db.get<{ id: string; title: string; project_id: string | null; company_id: string | null; status: string }>("SELECT id, title, project_id, company_id, status FROM tasks WHERE id = ?", [taskId]);
  if (!t || !t.project_id) throw new Error("Task not found on a project.");
  if (t.status === status) return;
  await db.run("UPDATE tasks SET status = ?, completed_at = ? WHERE id = ?", [status, status === "done" ? now() : null, taskId]);
  await record(db, actor, { kind: "task.status", summary: `${status === "done" ? "Done" : status === "cancelled" ? "Cancelled" : "Reopened"}: ${t.title}`, companyId: t.company_id, projectId: t.project_id, entity: { kind: "task", id: taskId } });
}

/* ---- Internal review of deliverables ------------------------------------------- */

/** Ask a colleague to review a deliverable before it goes to the client. */
export async function requestInternalReview(db: Db, actor: Actor, deliverableId: string) {
  assertStaff(actor, "project.write");
  const d = await db.get<{ id: string; project_id: string; title: string; status: string; review_state: string | null }>("SELECT id, project_id, title, status, review_state FROM deliverables WHERE id = ?", [deliverableId]);
  if (!d) throw new Error("Deliverable not found.");
  if (!["planned", "in_progress", "changes_requested"].includes(d.status)) throw new Error("Only work that hasn't gone to the client can be sent for internal review.");
  if (d.review_state === "pending") throw new Error("Already awaiting internal review.");
  const p = await projectOrThrow(db, d.project_id);
  await db.run("UPDATE deliverables SET review_state = 'pending', updated_at = ? WHERE id = ?", [now(), deliverableId]);
  await record(db, actor, { kind: "deliverable.review_requested", summary: `Internal review requested: ${d.title}`, companyId: p.company_id, projectId: p.id, entity: { kind: "deliverable", id: deliverableId } });
}

/** The reviewer's decision. Approved work can then be submitted to the client. */
export async function decideInternalReview(db: Db, actor: Actor, deliverableId: string, decision: "approved" | "changes_requested", note?: string) {
  assertStaff(actor, "project.write");
  if (decision !== "approved" && decision !== "changes_requested") throw new Error("Choose a decision.");
  const d = await db.get<{ id: string; project_id: string; title: string; review_state: string | null }>("SELECT id, project_id, title, review_state FROM deliverables WHERE id = ?", [deliverableId]);
  if (!d) throw new Error("Deliverable not found.");
  if (d.review_state !== "pending") throw new Error("This deliverable isn't awaiting internal review.");
  const text = clean(note, 1000);
  if (decision === "changes_requested" && !text) throw new Error("Say what should change.");
  const p = await projectOrThrow(db, d.project_id);
  await db.run("UPDATE deliverables SET review_state = ?, updated_at = ? WHERE id = ?", [decision, now(), deliverableId]);
  await record(db, actor, { kind: "deliverable.reviewed", summary: `Internal review: ${d.title} — ${decision === "approved" ? "ready for the client" : `changes needed: ${text.slice(0, 200)}`}`, companyId: p.company_id, projectId: p.id, entity: { kind: "deliverable", id: deliverableId } });
}

/* ---- Updates to the client ------------------------------------------------------- */

/** A written project update the client sees in their portal feed. */
export async function postProjectUpdate(db: Db, actor: Actor, projectId: string, body: string) {
  assertStaff(actor, "project.write");
  const p = await projectOrThrow(db, projectId);
  const text = clean(body, 4000);
  if (text.length < 3) throw new Error("Write the update first.");
  await record(db, actor, { kind: "project.update", summary: text.slice(0, 480), detail: { body: text }, companyId: p.company_id, projectId, entity: { kind: "project", id: projectId }, visibility: "client" });
  await db.run("UPDATE projects SET updated_at = ? WHERE id = ?", [now(), projectId]);
}

/* ---- Read models --------------------------------------------------------------------- */

export type MilestoneView = { id: string; name: string; position: number; status: "pending" | "active" | "done"; dueAt: string | null; completedAt: string | null; workstream: string | null; description: string | null; dependsOn: string[] };

/** Staff: the operating data the Overview/Timeline/Board/List/Risks/Scope views need. */
export async function projectOS(db: Db, actor: Actor, projectId: string) {
  assertStaff(actor, "project.read");
  const p = await db.get<{ id: string; company_id: string }>("SELECT id, company_id FROM projects WHERE id = ?", [projectId]);
  if (!p) return null;
  const [milestones, tasks, deliverables, risks, changes, status, staff] = await Promise.all([
    db.all<{ id: string; name: string; position: number | string; status: MilestoneView["status"]; due_at: string | null; completed_at: string | null; workstream: string | null; description: string | null; depends_on: string | null }>(
      "SELECT id, name, position, status, due_at, completed_at, workstream, description, depends_on FROM milestones WHERE project_id = ? ORDER BY position",
      [projectId],
    ),
    db.all<{ id: string; title: string; detail: string | null; status: "open" | "done" | "cancelled"; assignee_id: string | null; assignee_name: string | null; due_at: string | null; milestone_id: string | null; workstream: string | null; created_at: string; completed_at: string | null }>(
      `SELECT t.id, t.title, t.detail, t.status, t.assignee_id, u.name AS assignee_name, t.due_at, t.milestone_id, t.workstream, t.created_at, t.completed_at
       FROM tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE t.project_id = ? ORDER BY CASE t.status WHEN 'open' THEN 0 ELSE 1 END, COALESCE(t.due_at, '9999'), t.created_at LIMIT 500`,
      [projectId],
    ),
    db.all<{ id: string; title: string; status: string; review_state: string | null; milestone_id: string | null; submitted_at: string | null; decided_at: string | null; updated_at: string }>(
      "SELECT id, title, status, review_state, milestone_id, submitted_at, decided_at, updated_at FROM deliverables WHERE project_id = ? ORDER BY created_at",
      [projectId],
    ),
    listRisks(db, actor, projectId),
    listChanges(db, actor, projectId),
    projectStatus(db, projectId, true),
    db.all<{ id: string; name: string }>("SELECT id, name FROM users WHERE kind = 'staff' AND status = 'active' ORDER BY name"),
  ]);
  const ms: MilestoneView[] = milestones.map((m) => ({ id: m.id, name: m.name, position: Number(m.position), status: m.status, dueAt: m.due_at, completedAt: m.completed_at, workstream: m.workstream, description: m.description, dependsOn: dependsOnIds(m.depends_on) }));
  const workstreams = [...new Set([...ms.map((m) => m.workstream), ...tasks.map((t) => t.workstream)].filter((w): w is string => !!w))].sort();
  return { milestones: ms, progress: milestoneProgress(milestones.map((m) => ({ ...m, position: Number(m.position) }))), tasks, deliverables, risks, changes, status: status!, staff, workstreams };
}

/** Dependency problems a timeline should point out: a milestone due before something it depends on. */
export function timelineConflicts(ms: MilestoneView[]): Map<string, string> {
  const by = new Map(ms.map((m) => [m.id, m]));
  const out = new Map<string, string>();
  for (const m of ms)
    for (const dep of m.dependsOn) {
      const d = by.get(dep);
      if (!d) continue;
      if (m.status === "done" && d.status !== "done") out.set(m.id, `Marked done before “${d.name}”, which it depends on.`);
      else if (m.dueAt && d.dueAt && Date.parse(m.dueAt) < Date.parse(d.dueAt)) out.set(m.id, `Due before “${d.name}”, which it depends on.`);
    }
  return out;
}

export type ClientProjectView = {
  id: string;
  ref: string;
  name: string;
  templateLabel: string;
  stage: string;
  isTest: boolean;
  leadId: string | null;
  startedAt: string | null;
  status: StatusView;
  milestones: MilestoneView[];
  progress: { done: number; total: number; current: MilestoneView | null; upcoming: MilestoneView[] };
  waiting: { approvals: number; onboarding: number; changes: number };
};

/**
 * The signed-in client's projects with milestone progress and a client-facing
 * status: the internal risk register and internal review queue are left out.
 */
export async function clientProjects(db: Db, actor: Actor): Promise<ClientProjectView[]> {
  if (actor.kind !== "client") throw new Forbidden();
  const rows = await db.all<{ id: string; ref: string; name: string; template: EngagementType; status: string; is_test: number | string; lead_id: string | null; started_at: string | null; created_at: string }>(
    "SELECT p.id, p.ref, p.name, p.template, p.status, p.is_test, p.lead_id, p.started_at, p.created_at FROM projects p WHERE p.company_id = ? ORDER BY CASE WHEN p.status IN ('delivered','closed') THEN 1 ELSE 0 END, p.created_at",
    [actor.companyId],
  );
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [facts, milestones] = await Promise.all([
    projectFactsMany(db, ids, false),
    db.all<{ id: string; project_id: string; name: string; position: number | string; status: MilestoneView["status"]; due_at: string | null; completed_at: string | null; workstream: string | null; description: string | null; depends_on: string | null }>(
      `SELECT m.id, m.project_id, m.name, m.position, m.status, m.due_at, m.completed_at, m.workstream, m.description, m.depends_on
       FROM milestones m JOIN projects p ON p.id = m.project_id WHERE p.company_id = ? ORDER BY m.position`,
      [actor.companyId],
    ),
  ]);
  return rows.map((r) => {
    const f = facts.get(r.id)!;
    // The client never sees internal review counts as "waiting".
    const status = deriveProjectStatus({ ...f, internalReviews: 0 });
    const ms: MilestoneView[] = milestones
      .filter((m) => m.project_id === r.id)
      .map((m) => ({ id: m.id, name: m.name, position: Number(m.position), status: m.status, dueAt: m.due_at, completedAt: m.completed_at, workstream: m.workstream, description: m.description, dependsOn: dependsOnIds(m.depends_on) }));
    const prog = milestoneProgress(ms);
    return {
      id: r.id,
      ref: r.ref,
      name: r.name,
      templateLabel: TEMPLATES[r.template]?.label ?? r.template,
      stage: r.status,
      isTest: Number(r.is_test) > 0,
      leadId: r.lead_id,
      startedAt: r.started_at ?? r.created_at,
      status,
      milestones: ms,
      progress: { done: prog.done, total: prog.total, current: prog.current, upcoming: prog.upcoming },
      waiting: { approvals: f.clientApprovals, onboarding: f.clientOnboarding, changes: f.changesAwaitingClient },
    };
  });
}

/** Client-visible project updates written by the studio. */
export async function clientUpdates(db: Db, actor: Actor, limit = 20) {
  if (actor.kind !== "client") throw new Forbidden();
  const rows = await db.all<{ id: string; at: string; actor_id: string | null; actor_label: string; summary: string; detail: string | null; project_id: string | null; project_name: string | null }>(
    `SELECT a.id, a.at, a.actor_id, a.actor_label, a.summary, a.detail, a.project_id, p.name AS project_name
     FROM activities a LEFT JOIN projects p ON p.id = a.project_id AND p.company_id = a.company_id
     WHERE a.company_id = ? AND a.visibility = 'client' AND a.kind = 'project.update'
     ORDER BY a.at DESC LIMIT ?`,
    [actor.companyId, Math.min(100, Math.max(1, limit))],
  );
  return rows.map((r) => ({ id: r.id, at: r.at, authorId: r.actor_id, author: r.actor_label, body: json<{ body?: string }>(r.detail, {}).body ?? r.summary, projectId: r.project_id, projectName: r.project_name }));
}

/** Whether an actor's role may open the scope-change authority path (for UI hints only; the domain re-checks). */
export async function canApprovePricedChange(db: Db, actor: Actor) {
  if (actor.kind !== "staff" || !staffCan(actor.role, "project.write")) return false;
  return (await decide(db, "scope.change", actor.role)).allowed;
}
