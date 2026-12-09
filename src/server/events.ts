import type { Db } from "./db";
import { id, json, now } from "./db";
import { classify, refsFromPayload } from "./classification";

/**
 * The outbox. Business events are written in the same transaction as the
 * change that caused them; handlers run afterwards (right after the request,
 * and again from the scheduled runner for retries).
 *
 *   idempotency   events are unique by key; emitting twice is a no-op
 *   claiming      a row is processed by one worker at a time (locked_until)
 *   per-handler   a handler that already succeeded for an event is skipped
 *                 on retry, so a partial failure never repeats side effects
 *   retries       exponential backoff, then `dead` after MAX_ATTEMPTS
 *   history       every handler run is an `executions` row
 */
export type EventType =
  | "inquiry.submitted"
  | "opportunity.created"
  | "qualification.completed"
  | "audit.requested"
  | "audit.completed"
  | "blueprint.attached"
  | "proposal.approved"
  | "proposal.shared"
  | "proposal.viewed"
  | "proposal.accepted"
  | "agreement.executed"
  | "client.onboarded"
  | "project.created"
  | "deliverable.submitted"
  | "approval.received"
  | "milestone.completed"
  | "project.blocked"
  | "invoice.issued"
  | "payment.recorded";

export type EventRow = {
  id: string;
  type: EventType;
  idempotency_key: string;
  correlation_id: string;
  payload: string;
  status: "pending" | "processing" | "done" | "failed" | "dead";
  attempts: number;
  next_attempt_at: string;
  last_error: string | null;
  actor_id: string | null;
  created_at: string;
  processed_at: string | null;
};

export type Handler = { name: string; run: (db: Db, payload: Record<string, unknown>, event: EventRow) => Promise<string | void> };

export const MAX_ATTEMPTS = 5;

export async function emit(
  db: Db,
  e: { type: EventType; key: string; payload: Record<string, unknown>; correlationId?: string; actorId?: string | null },
): Promise<{ id: string; created: boolean }> {
  const eventId = id("evt");
  const t = now();
  const r = await db.run(
    "INSERT INTO events (id, type, idempotency_key, correlation_id, payload, status, attempts, next_attempt_at, actor_id, created_at) VALUES (?,?,?,?,?, 'pending', 0, ?, ?, ?) ON CONFLICT (idempotency_key) DO NOTHING",
    [eventId, e.type, `${e.type}:${e.key}`, e.correlationId ?? eventId, JSON.stringify(e.payload), t, e.actorId ?? null, t],
  );
  if (r.changes) {
    await classify(db, "events", eventId, refsFromPayload(e.payload));
    return { id: eventId, created: true };
  }
  const existing = await db.get<{ id: string }>("SELECT id FROM events WHERE idempotency_key = ?", [`${e.type}:${e.key}`]);
  return { id: existing!.id, created: false };
}

const backoffMs = (attempt: number) => Math.min(30_000 * 4 ** (attempt - 1), 6 * 3600_000);

/** Process due events. Returns what happened, for the runner and tests. */
export async function processDue(db: Db, registry: Record<string, Handler[]>, opts: { limit?: number; onlyIds?: string[] } = {}) {
  const t = now();
  const due = opts.onlyIds?.length
    ? await db.all<EventRow>(`SELECT * FROM events WHERE id IN (${opts.onlyIds.map(() => "?").join(",")}) AND status IN ('pending','failed')`, opts.onlyIds)
    : await db.all<EventRow>(
        "SELECT * FROM events WHERE (status IN ('pending','failed') AND next_attempt_at <= ?) OR (status = 'processing' AND locked_until < ?) ORDER BY created_at LIMIT ?",
        [t, t, opts.limit ?? 25],
      );
  const results: { id: string; type: string; status: EventRow["status"]; error?: string }[] = [];
  for (const ev of due) {
    const claimed = await db.run(
      "UPDATE events SET status = 'processing', locked_until = ? WHERE id = ? AND (status IN ('pending','failed') OR (status = 'processing' AND locked_until < ?))",
      [new Date(Date.now() + 120_000).toISOString(), ev.id, t],
    );
    if (!claimed.changes) continue;
    const attempt = Number(ev.attempts) + 1;
    const handlers = registry[ev.type] ?? [];
    const done = new Set((await db.all<{ handler: string }>("SELECT handler FROM executions WHERE event_id = ? AND status = 'ok'", [ev.id])).map((r) => r.handler));
    let error: string | undefined;
    for (const h of handlers) {
      if (done.has(h.name)) continue;
      const started = now();
      try {
        const detail = await h.run(db, json<Record<string, unknown>>(ev.payload, {}), ev);
        await db.run("INSERT INTO executions (id, event_id, handler, attempt, status, detail, started_at, finished_at) VALUES (?,?,?,?, 'ok', ?, ?, ?)", [id("exe"), ev.id, h.name, attempt, typeof detail === "string" ? detail : null, started, now()]);
      } catch (e) {
        error = `${h.name}: ${e instanceof Error ? e.message : String(e)}`.slice(0, 1000);
        await db.run("INSERT INTO executions (id, event_id, handler, attempt, status, error, started_at, finished_at) VALUES (?,?,?,?, 'failed', ?, ?, ?)", [id("exe"), ev.id, h.name, attempt, error, started, now()]);
        break;
      }
    }
    if (!error) {
      await db.run("UPDATE events SET status = 'done', attempts = ?, processed_at = ?, locked_until = NULL, last_error = NULL WHERE id = ?", [attempt, now(), ev.id]);
      results.push({ id: ev.id, type: ev.type, status: "done" });
    } else {
      const dead = attempt >= MAX_ATTEMPTS;
      await db.run("UPDATE events SET status = ?, attempts = ?, next_attempt_at = ?, locked_until = NULL, last_error = ? WHERE id = ?", [
        dead ? "dead" : "failed",
        attempt,
        new Date(Date.now() + backoffMs(attempt)).toISOString(),
        error,
        ev.id,
      ]);
      results.push({ id: ev.id, type: ev.type, status: dead ? "dead" : "failed", error });
    }
  }
  return results;
}

/** Put a dead or failed event back in the queue (operators, from the events view). */
export async function retryEvent(db: Db, eventId: string) {
  await db.run("UPDATE events SET status = 'pending', next_attempt_at = ?, locked_until = NULL WHERE id = ? AND status IN ('failed','dead')", [now(), eventId]);
}
