import type { Db } from "../db";

/**
 * Application-level AI spend control, safe under concurrent requests.
 *
 * The month's commitment lives in one `counters` row (`ai-committed:YYYY-MM`,
 * micro-dollars). It starts at the ledger's recorded spend for the month and
 * then moves only through two statements:
 *
 *   reserve  UPDATE … SET value = value + :worst WHERE value + :worst <= :budget
 *            A single conditional UPDATE, so two requests can never both take
 *            the last of the budget (row lock in Postgres; one writer in SQLite).
 *   settle   UPDATE … SET value = value + (:committed - :worst)
 *            :committed is the provider-reported cost plus, for every attempt
 *            that ended without a response (network error, deadline), that
 *            attempt's worst case, because the provider may still bill it.
 *
 * A reservation covers every attempt of a call (worst case × attempts), so a
 * call can never commit more than it reserved unless the input-size estimate
 * in worstCaseMicros is wrong. A process that dies mid-call leaves its full
 * reservation held: the error is always toward spending less.
 *
 * This is NOT a provider-side spending limit. The provider bills what it
 * bills; this only stops this application from starting calls. Set a spend
 * limit in the provider console as well.
 */

export const monthStart = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
export const dayStart = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())).toISOString();

const monthKey = (d: Date) => `ai-committed:${d.toISOString().slice(0, 7)}`;
const dayKey = (d: Date) => `ai-public:${d.toISOString().slice(0, 10)}`;
/** counters.value is a 32-bit integer in Postgres. */
const INT_MAX = 2_000_000_000;

/** Recorded spend this calendar month (UTC), from the ledger. Test runs cost nothing. */
export async function monthSpendMicros(db: Db, at = new Date()): Promise<number> {
  const r = await db.get<{ c: number | string | null }>("SELECT SUM(cost_micros) AS c FROM ai_runs WHERE created_at >= ?", [monthStart(at)]);
  return Number(r?.c ?? 0);
}

async function publicRunsToday(db: Db, at = new Date()): Promise<number> {
  const r = await db.get<{ n: number | string }>("SELECT COUNT(*) AS n FROM ai_runs WHERE task = 'architect.blueprint' AND subject_kind = 'public' AND created_at >= ? AND status IN ('ok','invalid_output','failed','refused')", [dayStart(at)]);
  return Number(r?.n ?? 0);
}

async function ensure(db: Db, name: string, init: () => Promise<number>) {
  if (await db.get("SELECT value FROM counters WHERE name = ?", [name])) return;
  const v = Math.min(Math.max(Math.round(await init()), 0), INT_MAX);
  await db.run("INSERT INTO counters (name, value) VALUES (?, ?) ON CONFLICT (name) DO NOTHING", [name, v]);
}

async function readCounter(db: Db, name: string): Promise<number | null> {
  const r = await db.get<{ value: number | string }>("SELECT value FROM counters WHERE name = ?", [name]);
  return r ? Number(r.value) : null;
}

export type Reservation = { key: string; micros: number; settled: boolean };

/** Hold `micros` against this month's budget, or return null if it does not fit. */
export async function reserveBudget(db: Db, micros: number, budgetMicros: number, at = new Date()): Promise<Reservation | null> {
  const key = monthKey(at);
  await ensure(db, key, () => monthSpendMicros(db, at));
  const m = Math.min(Math.max(Math.ceil(micros), 0), INT_MAX);
  const limit = Math.min(Math.max(Math.floor(budgetMicros), 0), INT_MAX);
  const r = await db.run("UPDATE counters SET value = value + ? WHERE name = ? AND value + ? <= ?", [m, key, m, limit]);
  return r.changes === 1 ? { key, micros: m, settled: false } : null;
}

/** Replace the reservation with what the call actually committed. Idempotent. */
export async function settleBudget(db: Db, res: Reservation, committedMicros: number) {
  if (res.settled) return;
  res.settled = true;
  const delta = Math.min(Math.max(Math.ceil(committedMicros), 0), INT_MAX) - res.micros;
  if (delta !== 0) await db.run("UPDATE counters SET value = value + ? WHERE name = ?", [delta, res.key]);
}

/** Recorded spend plus calls in flight plus attempts whose cost is unknown. */
export async function committedMicros(db: Db, at = new Date()): Promise<number> {
  return (await readCounter(db, monthKey(at))) ?? (await monthSpendMicros(db, at));
}

/** Take one of today's public generations, or null when the daily cap is reached. */
export async function takePublicSlot(db: Db, limit: number, at = new Date()): Promise<string | null> {
  const key = dayKey(at);
  await ensure(db, key, () => publicRunsToday(db, at));
  const r = await db.run("UPDATE counters SET value = value + 1 WHERE name = ? AND value < ?", [key, Math.min(Math.max(Math.floor(limit), 0), INT_MAX)]);
  return r.changes === 1 ? key : null;
}

/** Give a slot back when nothing was called (unavailable, over budget). */
export async function releasePublicSlot(db: Db, key: string) {
  await db.run("UPDATE counters SET value = value - 1 WHERE name = ? AND value > 0", [key]);
}

export async function publicToday(db: Db, at = new Date()): Promise<number> {
  return (await readCounter(db, dayKey(at))) ?? (await publicRunsToday(db, at));
}
