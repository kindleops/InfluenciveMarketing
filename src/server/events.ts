import type { Db } from "./db";
import { id, json, now } from "./db";
import type { Actor } from "./auth/users";
import { classify, refsFromPayload } from "./classification";
import { Forbidden, staffCan } from "./auth/roles";

/**
 * The outbox. Business events are written in the same transaction as the
 * change that caused them; handlers run afterwards (right after the request,
 * and again from the scheduled runner for retries).
 *
 *   idempotency   events are unique by key; emitting twice is a no-op
 *   claiming      one worker at a time: a conditional UPDATE takes the row
 *                 and only the worker whose UPDATE changed it proceeds. The
 *                 claim's `locked_until` doubles as a fencing token: it is
 *                 renewed before every handler and every write checks it, so
 *                 a worker that lost its claim stops instead of racing.
 *   stalled       a claim whose `locked_until` has passed (crashed worker,
 *                 killed function) is re-claimed by the next run. Attempts
 *                 are counted at claim time, so a crash loop still ends in
 *                 the dead letter queue.
 *   per-handler   a handler that already succeeded for an event is skipped
 *                 on retry (checked again right before each run), so a
 *                 partial failure never repeats side effects
 *   time limit    each handler runs under a timeout (default 30 s, below the
 *                 claim length); a timeout is recorded as a retryable failure
 *   classification
 *                 errors are retryable unless the handler throws a
 *                 `PermanentError` (or an error with `permanent: true`):
 *                 then the event goes straight to the dead letter queue
 *   retries       exponential backoff, then `dead` after MAX_ATTEMPTS
 *   operators     dead letters stay visible until a person retries them or
 *                 resolves them with a note (`events.manage`)
 *   history       every handler run, retry and resolution is an `executions` row
 *   scheduled     `notBefore` holds an event until a future time (a recurring
 *                 billing cycle); the scheduled runner picks it up when due,
 *                 and a request-scoped drain never runs it early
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
  | "payment.recorded"
  | "billing.cycle_due"
  | "signature.completed"
  | "assignment.completed";

export type EventRow = {
  id: string;
  type: EventType;
  idempotency_key: string;
  correlation_id: string;
  payload: string;
  status: "pending" | "processing" | "done" | "failed" | "dead";
  attempts: number;
  next_attempt_at: string;
  locked_until: string | null;
  last_error: string | null;
  actor_id: string | null;
  created_at: string;
  processed_at: string | null;
};

export type Handler = {
  name: string;
  run: (db: Db, payload: Record<string, unknown>, event: EventRow) => Promise<string | void>;
  /** Execution time limit for this handler; defaults to HANDLER_TIMEOUT_MS. */
  timeoutMs?: number;
};

export const MAX_ATTEMPTS = 5;
export const HANDLER_TIMEOUT_MS = 30_000;
/** How long a claim lasts. Renewed before each handler; always longer than a handler's time limit. */
export const CLAIM_MS = 120_000;
/** The execution row that marks a dead event resolved by a person. */
export const RESOLVE_HANDLER = "operator:resolve";
export const RETRY_HANDLER = "operator:retry";

/** Throw from a handler when retrying cannot help (missing record, refused by rule). */
export class PermanentError extends Error {
  readonly permanent = true;
}

export class HandlerTimeout extends Error {}

export const isPermanent = (e: unknown) => e instanceof PermanentError || (typeof e === "object" && e !== null && (e as { permanent?: unknown }).permanent === true);

export async function emit(
  db: Db,
  e: { type: EventType; key: string; payload: Record<string, unknown>; correlationId?: string; actorId?: string | null; notBefore?: string | null },
): Promise<{ id: string; created: boolean }> {
  const eventId = id("evt");
  const t = now();
  const due = e.notBefore && Date.parse(e.notBefore) > Date.parse(t) ? new Date(e.notBefore).toISOString() : t;
  const r = await db.run(
    "INSERT INTO events (id, type, idempotency_key, correlation_id, payload, status, attempts, next_attempt_at, actor_id, created_at) VALUES (?,?,?,?,?, 'pending', 0, ?, ?, ?) ON CONFLICT (idempotency_key) DO NOTHING",
    [eventId, e.type, `${e.type}:${e.key}`, e.correlationId ?? eventId, JSON.stringify(e.payload), due, e.actorId ?? null, t],
  );
  if (r.changes) {
    await classify(db, "events", eventId, refsFromPayload(e.payload));
    return { id: eventId, created: true };
  }
  const existing = await db.get<{ id: string }>("SELECT id FROM events WHERE idempotency_key = ?", [`${e.type}:${e.key}`]);
  return { id: existing!.id, created: false };
}

const backoffMs = (attempt: number) => Math.min(30_000 * 4 ** (attempt - 1), 6 * 3600_000);

/** A unique future lock value: the fencing token for this claim. */
let lockSeq = 0;
function lockValue(ms = CLAIM_MS) {
  lockSeq = (lockSeq + 1) % 1000;
  // ISO has millisecond precision; nudge by a counter so two claims made in
  // the same millisecond by this process never share a token.
  return new Date(Date.now() + ms + lockSeq).toISOString();
}

function withTimeout<T>(p: Promise<T>, ms: number, name: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new HandlerTimeout(`${name} exceeded its ${Math.round(ms / 1000)} s time limit`)), ms);
  });
  return Promise.race([p, limit]).finally(() => clearTimeout(timer));
}

export type ProcessResult = { id: string; type: string; status: EventRow["status"]; error?: string; permanent?: boolean };

/** Process due events. Returns what happened, for the runner and tests. */
export async function processDue(db: Db, registry: Record<string, Handler[]>, opts: { limit?: number; onlyIds?: string[] } = {}): Promise<ProcessResult[]> {
  const t = now();
  const due = opts.onlyIds?.length
    ? await db.all<EventRow>(
        `SELECT * FROM events WHERE id IN (${opts.onlyIds.map(() => "?").join(",")}) AND ((status IN ('pending','failed') AND NOT (status = 'pending' AND next_attempt_at > ?)) OR (status = 'processing' AND locked_until < ?))`,
        [...opts.onlyIds, t, t],
      )
    : await db.all<EventRow>(
        "SELECT * FROM events WHERE (status IN ('pending','failed') AND next_attempt_at <= ?) OR (status = 'processing' AND locked_until < ?) ORDER BY created_at LIMIT ?",
        [t, t, opts.limit ?? 25],
      );
  const results: ProcessResult[] = [];
  for (const ev of due) {
    const r = await processOne(db, registry, ev);
    if (r) results.push(r);
  }
  return results;
}

async function processOne(db: Db, registry: Record<string, Handler[]>, ev: EventRow): Promise<ProcessResult | null> {
  const t = now();
  let lock = lockValue();
  // The claim: only one concurrent worker's UPDATE can match.
  const claimed = await db.run(
    "UPDATE events SET status = 'processing', locked_until = ?, attempts = attempts + 1 WHERE id = ? AND (status IN ('pending','failed') OR (status = 'processing' AND locked_until < ?))",
    [lock, ev.id, t],
  );
  if (!claimed.changes) return null;
  const row = await db.get<{ attempts: number | string; locked_until: string | null }>("SELECT attempts, locked_until FROM events WHERE id = ?", [ev.id]);
  if (row?.locked_until !== lock) return null; // someone else holds it now
  const attempt = Number(row.attempts);
  const handlers = registry[ev.type] ?? [];
  const payload = json<Record<string, unknown>>(ev.payload, {});
  let error: string | undefined;
  let permanent = false;
  let lost = false;

  for (const h of handlers) {
    // Renew the claim; if it was taken over (we stalled past it), stop.
    const next = lockValue();
    const renewed = await db.run("UPDATE events SET locked_until = ? WHERE id = ? AND status = 'processing' AND locked_until = ?", [next, ev.id, lock]);
    if (!renewed.changes) {
      lost = true;
      break;
    }
    lock = next;
    const already = await db.get("SELECT id FROM executions WHERE event_id = ? AND handler = ? AND status = 'ok'", [ev.id, h.name]);
    if (already) continue;
    const started = now();
    try {
      const detail = await withTimeout(Promise.resolve().then(() => h.run(db, payload, ev)), h.timeoutMs ?? HANDLER_TIMEOUT_MS, h.name);
      await db.run("INSERT INTO executions (id, event_id, handler, attempt, status, detail, started_at, finished_at) VALUES (?,?,?,?, 'ok', ?, ?, ?)", [id("exe"), ev.id, h.name, attempt, typeof detail === "string" ? detail.slice(0, 1000) : null, started, now()]);
    } catch (e) {
      permanent = isPermanent(e);
      error = `${h.name}: ${permanent ? "[permanent] " : e instanceof HandlerTimeout ? "[timeout] " : ""}${e instanceof Error ? e.message : String(e)}`.slice(0, 1000);
      await db.run("INSERT INTO executions (id, event_id, handler, attempt, status, error, started_at, finished_at) VALUES (?,?,?,?, 'failed', ?, ?, ?)", [id("exe"), ev.id, h.name, attempt, error, started, now()]);
      break;
    }
  }
  if (lost) return { id: ev.id, type: ev.type, status: "processing", error: "claim taken over by another worker" };

  if (!error) {
    const fin = await db.run("UPDATE events SET status = 'done', processed_at = ?, locked_until = NULL, last_error = NULL WHERE id = ? AND locked_until = ?", [now(), ev.id, lock]);
    return fin.changes ? { id: ev.id, type: ev.type, status: "done" } : { id: ev.id, type: ev.type, status: "processing", error: "claim lost before completion" };
  }
  const dead = permanent || attempt >= MAX_ATTEMPTS;
  await db.run("UPDATE events SET status = ?, next_attempt_at = ?, locked_until = NULL, last_error = ? WHERE id = ? AND locked_until = ?", [
    dead ? "dead" : "failed",
    new Date(Date.now() + backoffMs(attempt)).toISOString(),
    error,
    ev.id,
    lock,
  ]);
  return { id: ev.id, type: ev.type, status: dead ? "dead" : "failed", error, permanent };
}

/* ---- Operator controls --------------------------------------------------- */

type StaffActor = Extract<Actor, { kind: "staff" }>;

function assertManager(actor: Actor | undefined): asserts actor is StaffActor {
  if (!actor || actor.kind !== "staff" || !staffCan(actor.role, "events.manage")) throw new Forbidden("Your role can't manage automation events.");
}

/**
 * Put a dead or failed event back in the queue. It gets one more attempt
 * (a dead event that fails again returns to the dead letter queue). With an
 * actor, the authority is checked and the retry is recorded in the history.
 */
export async function retryEvent(db: Db, eventId: string, actor?: Actor) {
  if (actor) assertManager(actor);
  const ev = await db.get<{ status: string; attempts: number | string }>("SELECT status, attempts FROM events WHERE id = ?", [eventId]);
  if (!ev || !["failed", "dead"].includes(ev.status)) return false;
  const r = await db.run("UPDATE events SET status = 'pending', next_attempt_at = ?, locked_until = NULL WHERE id = ? AND status IN ('failed','dead')", [now(), eventId]);
  if (r.changes && actor) {
    const t = now();
    await db.run("INSERT INTO executions (id, event_id, handler, attempt, status, detail, started_at, finished_at) VALUES (?,?,?,?, 'skipped', ?, ?, ?)", [id("exe"), eventId, RETRY_HANDLER, Number(ev.attempts), `Retried by ${actor.name} (was ${ev.status}).`, t, t]);
  }
  return r.changes > 0;
}

/**
 * Close a dead event without running it again: the cause was handled some
 * other way. The note is required and kept in the event's history; the
 * event leaves the dead letter queue as done-by-resolution.
 */
export async function resolveEvent(db: Db, actor: Actor, eventId: string, note: string) {
  assertManager(actor);
  const text = note.trim();
  if (text.length < 3) throw new Error("Say how this was resolved.");
  const ev = await db.get<{ status: string; attempts: number | string; last_error: string | null }>("SELECT status, attempts, last_error FROM events WHERE id = ?", [eventId]);
  if (!ev || ev.status !== "dead") throw new Error("Only a dead-letter event can be resolved.");
  const t = now();
  await db.tx(async (tx) => {
    const r = await tx.run("UPDATE events SET status = 'done', processed_at = ?, locked_until = NULL, last_error = ? WHERE id = ? AND status = 'dead'", [t, `Resolved by ${actor.name}: ${text.slice(0, 400)} (last error: ${(ev.last_error ?? "none").slice(0, 400)})`, eventId]);
    if (!r.changes) throw new Error("Only a dead-letter event can be resolved.");
    await tx.run("INSERT INTO executions (id, event_id, handler, attempt, status, detail, started_at, finished_at) VALUES (?,?,?,?, 'skipped', ?, ?, ?)", [id("exe"), eventId, RESOLVE_HANDLER, Number(ev.attempts), `Resolved by ${actor.name}: ${text.slice(0, 900)}`, t, t]);
  });
}

/** Claims that outlived their lock; processDue re-claims them on its next run. */
export async function stalledCount(db: Db) {
  const r = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM events WHERE status = 'processing' AND locked_until < ?", [now()]);
  return Number(r?.n ?? 0);
}
