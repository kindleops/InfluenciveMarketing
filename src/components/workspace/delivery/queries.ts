import "server-only";
import type { Db } from "@/server/db";
import { json } from "@/server/db";
import type { Actor } from "@/server/auth/users";
import type { StaffRole } from "@/server/auth/roles";
import { Forbidden } from "@/server/auth/roles";
import type { EngagementType } from "@/server/lifecycle";
import { assertStaff } from "@/server/crm";

/**
 * Read models for the delivery, billing, automation and settings screens.
 * Reads only; every write goes through the domain services in src/server.
 * Each read re-checks the actor's capability, so a screen can never show
 * more than the role allows even if a page forgets to ask.
 */

const n = (v: unknown) => Number(v ?? 0);

/* ---- Projects -------------------------------------------------------------- */

export type ProjectListRow = {
  id: string;
  ref: string;
  name: string;
  template: EngagementType;
  status: string;
  health: string;
  updatedAt: string;
  companyId: string;
  companyName: string;
  isTest: boolean;
  milestonesTotal: number;
  milestonesDone: number;
  onboardingOpen: number;
  onboardingClientOpen: number;
  awaitingClient: number;
};

export async function listProjects(db: Db, actor: Actor): Promise<ProjectListRow[]> {
  assertStaff(actor, "project.read");
  const rows = await db.all<Record<string, unknown>>(
    `SELECT p.id, p.ref, p.name, p.template, p.status, p.health, p.updated_at, c.id AS company_id, c.name AS company_name, c.is_test,
      (SELECT COUNT(*) FROM milestones m WHERE m.project_id = p.id) AS ms_total,
      (SELECT COUNT(*) FROM milestones m WHERE m.project_id = p.id AND m.status = 'done') AS ms_done,
      (SELECT COUNT(*) FROM onboarding_items o WHERE o.project_id = p.id AND o.status = 'todo') AS onb_open,
      (SELECT COUNT(*) FROM onboarding_items o WHERE o.project_id = p.id AND o.status = 'todo' AND o.owner = 'client') AS onb_client,
      (SELECT COUNT(*) FROM deliverables d WHERE d.project_id = p.id AND d.status = 'submitted') AS awaiting
     FROM projects p JOIN companies c ON c.id = p.company_id
     ORDER BY CASE WHEN p.status IN ('delivered','closed') THEN 1 ELSE 0 END, p.updated_at DESC`,
  );
  return rows.map((r) => ({
    id: String(r.id),
    ref: String(r.ref),
    name: String(r.name),
    template: r.template as EngagementType,
    status: String(r.status),
    health: String(r.health),
    updatedAt: String(r.updated_at),
    companyId: String(r.company_id),
    companyName: String(r.company_name),
    isTest: n(r.is_test) === 1,
    milestonesTotal: n(r.ms_total),
    milestonesDone: n(r.ms_done),
    onboardingOpen: n(r.onb_open),
    onboardingClientOpen: n(r.onb_client),
    awaitingClient: n(r.awaiting),
  }));
}

export type ProjectDetail = Awaited<ReturnType<typeof projectDetail>>;

export async function projectDetail(db: Db, actor: Actor, projectId: string) {
  assertStaff(actor, "project.read");
  const project = await db.get<{
    id: string;
    ref: string;
    name: string;
    template: EngagementType;
    status: string;
    health: string;
    company_id: string;
    opportunity_id: string | null;
    agreement_id: string | null;
    lead_id: string | null;
    started_at: string | null;
    created_at: string;
    updated_at: string;
  }>("SELECT * FROM projects WHERE id = ?", [projectId]);
  if (!project) return null;
  const [company, lead, opportunity, agreement, milestones, deliverables, onboarding, portalUsers, invitations, threads, assignments, timeline] = await Promise.all([
    db.get<{ id: string; name: string; status: string; is_test: number }>("SELECT id, name, status, is_test FROM companies WHERE id = ?", [project.company_id]),
    project.lead_id ? db.get<{ name: string }>("SELECT name FROM users WHERE id = ?", [project.lead_id]) : undefined,
    project.opportunity_id ? db.get<{ id: string; ref: string; title: string; stage: string }>("SELECT id, ref, title, stage FROM opportunities WHERE id = ?", [project.opportunity_id]) : undefined,
    project.agreement_id
      ? db.get<{ id: string; ref: string; title: string; kind: string; status: string; provider: string; executed_at: string | null }>("SELECT id, ref, title, kind, status, provider, executed_at FROM agreements WHERE id = ?", [project.agreement_id])
      : undefined,
    db.all<{ id: string; name: string; position: number; status: "pending" | "active" | "done"; due_at: string | null; completed_at: string | null }>(
      "SELECT id, name, position, status, due_at, completed_at FROM milestones WHERE project_id = ? ORDER BY position",
      [projectId],
    ),
    db.all<{
      id: string;
      milestone_id: string | null;
      title: string;
      description: string | null;
      link: string | null;
      status: string;
      submitted_at: string | null;
      submitted_by_name: string | null;
      decided_at: string | null;
      decided_by_name: string | null;
      decision_note: string | null;
      review_state: string | null;
      created_at: string;
    }>(
      `SELECT d.id, d.milestone_id, d.title, d.description, d.link, d.status, d.submitted_at, su.name AS submitted_by_name, d.decided_at, du.name AS decided_by_name, d.decision_note, d.review_state, d.created_at
       FROM deliverables d LEFT JOIN users su ON su.id = d.submitted_by LEFT JOIN users du ON du.id = d.decided_by
       WHERE d.project_id = ? ORDER BY d.created_at DESC`,
      [projectId],
    ),
    db.all<{ id: string; key: string; label: string; detail: string | null; owner: "client" | "studio"; status: string; value: string | null; prefilled: number; completed_at: string | null; completed_by_name: string | null }>(
      `SELECT o.id, o.key, o.label, o.detail, o.owner, o.status, o.value, o.prefilled, o.completed_at, u.name AS completed_by_name
       FROM onboarding_items o LEFT JOIN users u ON u.id = o.completed_by WHERE o.project_id = ? ORDER BY o.position`,
      [projectId],
    ),
    db.all<{ id: string; name: string; email: string; role: string; status: string; last_login_at: string | null }>(
      "SELECT u.id, u.name, u.email, m.role, u.status, u.last_login_at FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.company_id = ? ORDER BY u.name",
      [project.company_id],
    ),
    db.all<{ email: string; name: string | null; role: string; created_at: string; expires_at: string; accepted_at: string | null; created_by_name: string | null }>(
      "SELECT i.email, i.name, i.role, i.created_at, i.expires_at, i.accepted_at, u.name AS created_by_name FROM invitations i LEFT JOIN users u ON u.id = i.created_by WHERE i.company_id = ? ORDER BY i.created_at DESC LIMIT 20",
      [project.company_id],
    ),
    db.all<{ id: string; project_id: string | null; subject: string; status: string; ref_label: string | null; updated_at: string }>(
      "SELECT id, project_id, subject, status, ref_label, updated_at FROM threads WHERE project_id = ? OR (company_id = ? AND project_id IS NULL) ORDER BY updated_at DESC",
      [projectId, project.company_id],
    ),
    db.all<{ id: string; adapter: string; capability: string; title: string; brief: string | null; status: string; result: string | null; created_at: string; updated_at: string; created_by_name: string | null }>(
      "SELECT a.id, a.adapter, a.capability, a.title, a.brief, a.status, a.result, a.created_at, a.updated_at, u.name AS created_by_name FROM assignments a LEFT JOIN users u ON u.id = a.created_by WHERE a.project_id = ? ORDER BY a.created_at DESC",
      [projectId],
    ),
    db.all<{ id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string; visibility: string }>(
      "SELECT id, at, actor_kind, actor_label, kind, summary, visibility FROM activities WHERE project_id = ? ORDER BY at DESC LIMIT 60",
      [projectId],
    ),
  ]);
  const threadIds = threads.map((t) => t.id);
  const messages = threadIds.length
    ? await db.all<{ id: string; thread_id: string; author_side: string; author_name: string | null; body: string; created_at: string }>(
        `SELECT m.id, m.thread_id, m.author_side, u.name AS author_name, m.body, m.created_at FROM messages m LEFT JOIN users u ON u.id = m.author_id WHERE m.thread_id IN (${threadIds.map(() => "?").join(",")}) ORDER BY m.created_at`,
        threadIds,
      )
    : [];
  return {
    project,
    company: company ?? { id: project.company_id, name: "Unknown company", status: "unknown", is_test: 0 },
    isTest: n(company?.is_test) === 1,
    leadName: lead?.name ?? null,
    opportunity: opportunity ?? null,
    agreement: agreement ?? null,
    milestones: milestones.map((m) => ({ ...m, position: n(m.position) })),
    deliverables,
    onboarding: onboarding.map((o) => ({ ...o, prefilled: n(o.prefilled) === 1, text: json<{ text?: string } | null>(o.value, null)?.text ?? null })),
    portalUsers,
    invitations,
    threads: threads.map((t) => ({ ...t, messages: messages.filter((m) => m.thread_id === t.id) })),
    assignments,
    timeline,
  };
}

/* ---- Billing ---------------------------------------------------------------- */

export type InvoiceRow = {
  id: string;
  number: string;
  company_id: string;
  company_name: string;
  is_test: number;
  project_id: string | null;
  project_ref: string | null;
  description: string;
  amount_cents: number;
  currency: string;
  status: "draft" | "issued" | "paid" | "void";
  issued_at: string | null;
  due_at: string | null;
  paid_at: string | null;
  created_at: string;
};

export async function listInvoices(db: Db, actor: Actor): Promise<InvoiceRow[]> {
  assertStaff(actor, "invoice.read");
  const rows = await db.all<InvoiceRow>(
    `SELECT i.id, i.number, i.company_id, c.name AS company_name, c.is_test, i.project_id, p.ref AS project_ref, i.description, i.amount_cents, i.currency, i.status, i.issued_at, i.due_at, i.paid_at, i.created_at
     FROM invoices i JOIN companies c ON c.id = i.company_id LEFT JOIN projects p ON p.id = i.project_id
     ORDER BY i.created_at DESC LIMIT 200`,
  );
  return rows.map((r) => ({ ...r, amount_cents: n(r.amount_cents), is_test: n(r.is_test) }));
}

export async function invoiceOptions(db: Db, actor: Actor) {
  assertStaff(actor, "invoice.read");
  const [companies, projects] = await Promise.all([
    db.all<{ id: string; name: string; is_test: number; currency: string }>("SELECT id, name, is_test, currency FROM companies WHERE status = 'client' ORDER BY name"),
    db.all<{ id: string; ref: string; company_id: string; company_name: string }>(
      "SELECT p.id, p.ref, p.company_id, c.name AS company_name FROM projects p JOIN companies c ON c.id = p.company_id WHERE c.status = 'client' ORDER BY c.name, p.ref",
    ),
  ]);
  return { companies: companies.map((c) => ({ ...c, is_test: n(c.is_test) })), projects };
}

/* ---- Automation -------------------------------------------------------------- */

export const EVENT_STATUSES = ["pending", "processing", "done", "failed", "dead"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export async function eventLog(db: Db, actor: Actor, status: EventStatus | null, limit = 100) {
  assertStaff(actor, "events.manage");
  const [counts, events] = await Promise.all([
    db.all<{ status: string; n: number | string }>("SELECT status, COUNT(*) AS n FROM events GROUP BY status"),
    status
      ? db.all<EventLogRow>("SELECT id, type, idempotency_key, correlation_id, payload, status, attempts, next_attempt_at, last_error, created_at, processed_at FROM events WHERE status = ? ORDER BY created_at DESC LIMIT ?", [status, limit])
      : db.all<EventLogRow>("SELECT id, type, idempotency_key, correlation_id, payload, status, attempts, next_attempt_at, last_error, created_at, processed_at FROM events ORDER BY created_at DESC LIMIT ?", [limit]),
  ]);
  const ids = events.map((e) => e.id);
  const executions = ids.length
    ? await db.all<{ id: string; event_id: string; handler: string; attempt: number; status: string; detail: string | null; error: string | null; started_at: string; finished_at: string }>(
        `SELECT id, event_id, handler, attempt, status, detail, error, started_at, finished_at FROM executions WHERE event_id IN (${ids.map(() => "?").join(",")}) ORDER BY started_at`,
        ids,
      )
    : [];
  const byStatus = Object.fromEntries(EVENT_STATUSES.map((s) => [s, n(counts.find((c) => c.status === s)?.n)])) as Record<EventStatus, number>;
  return {
    counts: byStatus,
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    events: events.map((e) => ({ ...e, attempts: n(e.attempts), executions: executions.filter((x) => x.event_id === e.id).map((x) => ({ ...x, attempt: n(x.attempt) })) })),
  };
}

type EventLogRow = {
  id: string;
  type: string;
  idempotency_key: string;
  correlation_id: string;
  payload: string;
  status: EventStatus;
  attempts: number;
  next_attempt_at: string;
  last_error: string | null;
  created_at: string;
  processed_at: string | null;
};

/* ---- Staff ------------------------------------------------------------------- */

export async function listStaff(db: Db, actor: Actor) {
  if (actor.kind !== "staff") throw new Forbidden();
  return db.all<{ id: string; name: string; email: string; staff_role: StaffRole | null; status: string; created_at: string; last_login_at: string | null }>(
    "SELECT id, name, email, staff_role, status, created_at, last_login_at FROM users WHERE kind = 'staff' ORDER BY created_at",
  );
}
