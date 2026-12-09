import type { Db } from "@/server/db";
import type { Actor } from "@/server/auth/users";
import { assertStaff } from "@/server/crm";
import { RESOLVE_HANDLER, RETRY_HANDLER } from "@/server/events";

/** Read models for the automation operations screen. Every list is bounded; nothing failed is filtered out silently. */

const n = (v: unknown) => Number(v ?? 0);

export const EVENT_STATUSES = ["pending", "processing", "done", "failed", "dead"] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export type Execution = { id: string; event_id: string; handler: string; attempt: number; status: string; detail: string | null; error: string | null; started_at: string; finished_at: string };
export type EventItem = {
  id: string;
  type: string;
  idempotency_key: string;
  correlation_id: string;
  payload: string;
  status: EventStatus;
  attempts: number;
  next_attempt_at: string;
  locked_until: string | null;
  last_error: string | null;
  is_test: number;
  created_at: string;
  processed_at: string | null;
  executions: Execution[];
};

const EVENT_COLS = "id, type, idempotency_key, correlation_id, payload, status, attempts, next_attempt_at, locked_until, last_error, is_test, created_at, processed_at";

async function withExecutions(db: Db, rows: Omit<EventItem, "executions">[]): Promise<EventItem[]> {
  const ids = rows.map((e) => e.id);
  const executions = ids.length
    ? await db.all<Execution>(`SELECT id, event_id, handler, attempt, status, detail, error, started_at, finished_at FROM executions WHERE event_id IN (${ids.map(() => "?").join(",")}) ORDER BY started_at`, ids)
    : [];
  return rows.map((e) => ({ ...e, attempts: n(e.attempts), is_test: n(e.is_test), executions: executions.filter((x) => x.event_id === e.id).map((x) => ({ ...x, attempt: n(x.attempt) })) }));
}

export async function automationOverview(db: Db, actor: Actor) {
  assertStaff(actor, "events.manage");
  const t = new Date().toISOString();
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const monthAgo = new Date(Date.now() - 30 * 864e5).toISOString();
  const [counts, stalled, resolved, retriedOk, done7d, byType, deadRows, failedRows, approvals, exceptions, webhookFailures, assignmentsFailed, commsFailed] = await Promise.all([
    db.all<{ status: string; n: number | string }>("SELECT status, COUNT(*) AS n FROM events GROUP BY status"),
    db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM events WHERE status = 'processing' AND locked_until < ?", [t]),
    db.get<{ n: number | string }>("SELECT COUNT(DISTINCT event_id) AS n FROM executions WHERE handler = ?", [RESOLVE_HANDLER]),
    db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM events e WHERE e.status = 'done' AND e.attempts > 1 AND NOT EXISTS (SELECT 1 FROM executions x WHERE x.event_id = e.id AND x.handler = ?)", [RESOLVE_HANDLER]),
    db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM events WHERE status = 'done' AND processed_at > ?", [weekAgo]),
    db.all<{ type: string; status: string; n: number | string; last_at: string | null }>("SELECT type, status, COUNT(*) AS n, MAX(created_at) AS last_at FROM events WHERE created_at > ? GROUP BY type, status", [monthAgo]),
    db.all<Omit<EventItem, "executions">>(`SELECT ${EVENT_COLS} FROM events WHERE status = 'dead' ORDER BY created_at DESC LIMIT 50`),
    db.all<Omit<EventItem, "executions">>(`SELECT ${EVENT_COLS} FROM events WHERE status = 'failed' OR (status = 'processing' AND locked_until < ?) ORDER BY next_attempt_at LIMIT 50`, [t]),
    db.all<{ id: string; action: string; subject_kind: string; subject_id: string; summary: string; requested_at: string; requested_by: string | null; requester: string | null }>(
      "SELECT r.id, r.action, r.subject_kind, r.subject_id, r.summary, r.requested_at, r.requested_by, u.name AS requester FROM authority_requests r LEFT JOIN users u ON u.id = r.requested_by WHERE r.status = 'pending' ORDER BY r.requested_at LIMIT 50",
    ),
    db.all<{ id: string; at: string; kind: string; summary: string; company_id: string | null; project_id: string | null; opportunity_id: string | null }>(
      `SELECT id, at, kind, summary, company_id, project_id, opportunity_id FROM activities
       WHERE at > ? AND kind IN ('stage.exception','payment.failed','payment.refunded','invoice.provider_error','communication.bounced','communication.complained','communication.failed','assignment.refused','assignment.failed')
       ORDER BY at DESC LIMIT 30`,
      [monthAgo],
    ),
    db.all<{ id: string; provider: string; external_id: string; type: string; received_at: string; detail: string | null }>("SELECT id, provider, external_id, type, received_at, detail FROM webhook_events WHERE status = 'failed' ORDER BY received_at DESC LIMIT 20"),
    db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM assignments WHERE status = 'failed'"),
    db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM communications WHERE created_at > ? AND (delivery_state IN ('bounced','complained','failed') OR (status = 'failed' AND delivery_state IS NULL))", [monthAgo]),
  ]);
  const byStatus = Object.fromEntries(EVENT_STATUSES.map((s) => [s, n(counts.find((c) => c.status === s)?.n)])) as Record<EventStatus, number>;
  const types = new Map<string, { total: number; done: number; failed: number; dead: number; open: number; lastAt: string | null }>();
  for (const r of byType) {
    const x = types.get(r.type) ?? { total: 0, done: 0, failed: 0, dead: 0, open: 0, lastAt: null };
    const c = n(r.n);
    x.total += c;
    if (r.status === "done") x.done += c;
    else if (r.status === "failed") x.failed += c;
    else if (r.status === "dead") x.dead += c;
    else x.open += c;
    if (r.last_at && (!x.lastAt || r.last_at > x.lastAt)) x.lastAt = r.last_at;
    types.set(r.type, x);
  }
  return {
    counts: byStatus,
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    stalled: n(stalled?.n),
    resolved: n(resolved?.n),
    retriedOk: n(retriedOk?.n),
    done7d: n(done7d?.n),
    byType: types,
    deadLetters: await withExecutions(db, deadRows),
    failures: await withExecutions(db, failedRows),
    approvals,
    exceptions,
    webhookFailures,
    assignmentsFailed: n(assignmentsFailed?.n),
    commsFailed: n(commsFailed?.n),
  };
}

export const PAGE_SIZE = 40;

export async function eventPage(db: Db, actor: Actor, status: EventStatus | null, page: number) {
  assertStaff(actor, "events.manage");
  const offset = Math.max(0, page - 1) * PAGE_SIZE;
  const rows = status
    ? await db.all<Omit<EventItem, "executions">>(`SELECT ${EVENT_COLS} FROM events WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?`, [status, PAGE_SIZE + 1, offset])
    : await db.all<Omit<EventItem, "executions">>(`SELECT ${EVENT_COLS} FROM events ORDER BY created_at DESC LIMIT ? OFFSET ?`, [PAGE_SIZE + 1, offset]);
  return { events: await withExecutions(db, rows.slice(0, PAGE_SIZE)), hasMore: rows.length > PAGE_SIZE };
}

export const isOperatorRow = (handler: string) => handler === RESOLVE_HANDLER || handler === RETRY_HANDLER;
