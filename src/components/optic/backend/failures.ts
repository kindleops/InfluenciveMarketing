import type { Act } from "../film";

/*
 * The three failures of the back-end film. Each is one short piece of code
 * run twice: as it is usually first written, and again with the lines that
 * hold it. The film steps through the code as a debugger would, so the
 * change in the path is the explanation.
 *
 * The business is invented and the traffic is simulated; the code is the
 * real shape of each fix (an idempotency key, an outbox with retries, a
 * migration in committed batches). Lines stay under 47 characters so they
 * fit a phone.
 */

/** One slot of code: the line before the fix, the line after it, or both. */
export type Slot = { before?: string; after?: string };
/** What a beat shows: which version, which slot is running and for whom, and where the outcome stands. */
export type Beat = {
  phase: "before" | "after";
  at?: number;
  who?: string;
  /** The slot is stuck: it waits on something else. */
  stuck?: boolean;
  /** How far the outcome has got; each act reads it its own way. */
  out: number;
  ms: number;
  say: string;
};
export type Failure = {
  key: string;
  label: string;
  file: string;
  lang: "ts" | "sql";
  slots: Slot[];
  beats: Beat[];
  /** The beat the first run ends on, and the one the second starts from. */
  broke: number;
  fixed: number;
  /** The outcome so far, in words. `bad` once it has gone wrong. */
  verdict: (b: Beat) => { text: string; bad?: boolean };
};

const both = (s: string): Slot => ({ before: s, after: s });

/* ---- A retry ------------------------------------------------------------- */
const RETRY: Slot[] = [
  both("async function placeOrder(req: Request) {"),
  both("  const cart = await req.json();"),
  { after: '  const key = req.header("idempotency-key");' },
  { after: "  const seen = await replies.claim(key);" },
  { after: "  if (seen) return seen.reply;" },
  both("  const order = await orders.insert(cart);"),
  { before: "  await payments.charge(order);", after: "  await payments.charge(order, key);" },
  { before: "  return created(order);", after: "  return replies.keep(key, created(order));" },
  both("}"),
];
const LOST = "The order went through, but the phone lost signal before the reply came back.";
const AGAIN = "So the app sends it again, and the code has no way to know.";
const KEY = "The phone now makes a key once, and sends it with every try.";
const KNOWN = "The key has been here before, so the second try gets the first one’s reply.";
const retry: Beat[] = [
  { phase: "before", out: 0, ms: 700, say: "A shopper taps Place order." },
  { phase: "before", at: 1, who: "First try", out: 0, ms: 420, say: "A shopper taps Place order." },
  { phase: "before", at: 5, who: "First try", out: 0, ms: 420, say: "A shopper taps Place order." },
  { phase: "before", at: 6, who: "First try", out: 1, ms: 620, say: "A shopper taps Place order." },
  { phase: "before", at: 7, who: "First try", out: 1, ms: 1500, say: LOST },
  { phase: "before", at: 1, who: "Second try", out: 1, ms: 420, say: AGAIN },
  { phase: "before", at: 5, who: "Second try", out: 1, ms: 420, say: AGAIN },
  { phase: "before", at: 6, who: "Second try", out: 2, ms: 620, say: AGAIN },
  { phase: "before", out: 2, ms: 2300, say: AGAIN },
  { phase: "after", out: 0, ms: 2100, say: KEY },
  { phase: "after", at: 1, who: "First try", out: 0, ms: 300, say: KEY },
  { phase: "after", at: 2, who: "First try", out: 0, ms: 300, say: KEY },
  { phase: "after", at: 3, who: "First try", out: 0, ms: 420, say: KEY },
  { phase: "after", at: 5, who: "First try", out: 0, ms: 380, say: KEY },
  { phase: "after", at: 6, who: "First try", out: 1, ms: 560, say: KEY },
  { phase: "after", at: 7, who: "First try", out: 1, ms: 1100, say: LOST },
  { phase: "after", at: 2, who: "Second try", out: 1, ms: 380, say: KNOWN },
  { phase: "after", at: 3, who: "Second try", out: 1, ms: 520, say: KNOWN },
  { phase: "after", at: 4, who: "Second try", out: 1, ms: 1500, say: KNOWN },
  { phase: "after", out: 1, ms: 0, say: KNOWN },
];

/* ---- An outage ------------------------------------------------------------ */
const OUTAGE: Slot[] = [
  both("async function placeOrder(cart: Cart) {"),
  both("  const order = await orders.insert(cart);"),
  both("  await payments.charge(order);"),
  { before: "  await crm.update(order);", after: '  await orders.paid(order, { outbox: "crm" });' },
  both("  return created(order);"),
  both("}"),
  { after: "" },
  { after: 'outbox.on("crm", async (order) => {' },
  { after: "  await crm.update(order);" },
  { after: "}, { retry: backoff });" },
];
/** Orders placed each minute, 10:00 to 10:44 on a Saturday. */
export const MINUTES = [2, 3, 2, 3, 4, 2, 3, 3, 2, 3, 4, 3, 2, 4, 3, 3, 2, 3, 4, 3, 3, 2, 4, 3, 2, 3, 3, 4, 2, 3, 3, 2, 4, 3, 3, 2, 3, 4, 3, 2, 3, 3, 2, 4, 3];
export const DOWN: [number, number] = [9, 31];
/** Orders placed while the CRM was down, by the end of minute m. */
const placed = (m: number) => MINUTES.slice(DOWN[0], Math.max(DOWN[0], Math.min(m, DOWN[1]))).reduce((a, b) => a + b, 0);
/** CRM updates waiting at the end of each minute, with the fix in: they pile up through the outage and drain after it. */
export const WAITING = MINUTES.reduce<number[]>((w, n, m) => {
  const before = w[m - 1] ?? 0;
  const down = m >= DOWN[0] && m < DOWN[1];
  w.push(down ? before + n : Math.max(0, before + n - 14));
  return w;
}, []);
const CRM = "The CRM stops answering at 10:09. The card is charged, then checkout waits on the CRM and fails.";
const OUTBOX = "Now one write marks the order paid and leaves a note for the CRM, and the shopper is done.";
const DRAIN = "The CRM comes back at 10:31. The updates it missed are sent, oldest first.";
const outage: Beat[] = [
  { phase: "before", out: 0, ms: 600, say: "Saturday morning, orders coming in. Each one updates the CRM before the shopper gets an answer." },
  { phase: "before", at: 4, who: "10:04", out: 5, ms: 700, say: "Saturday morning, orders coming in. Each one updates the CRM before the shopper gets an answer." },
  { phase: "before", at: 3, who: "10:09", stuck: true, out: 10, ms: 700, say: CRM },
  { phase: "before", at: 3, who: "10:15", stuck: true, out: 16, ms: 560, say: CRM },
  { phase: "before", at: 3, who: "10:21", stuck: true, out: 22, ms: 560, say: CRM },
  { phase: "before", at: 3, who: "10:27", stuck: true, out: 28, ms: 560, say: CRM },
  { phase: "before", at: 4, who: "10:34", out: 35, ms: 560, say: CRM },
  { phase: "before", out: 45, ms: 2300, say: CRM },
  { phase: "after", out: 0, ms: 2100, say: OUTBOX },
  { phase: "after", at: 3, who: "10:04", out: 5, ms: 640, say: OUTBOX },
  { phase: "after", at: 4, who: "10:09", out: 10, ms: 560, say: OUTBOX },
  { phase: "after", at: 8, who: "10:15", stuck: true, out: 16, ms: 560, say: OUTBOX },
  { phase: "after", at: 8, who: "10:21", stuck: true, out: 22, ms: 560, say: OUTBOX },
  { phase: "after", at: 8, who: "10:27", stuck: true, out: 28, ms: 560, say: OUTBOX },
  { phase: "after", at: 8, who: "10:34", out: 35, ms: 640, say: DRAIN },
  { phase: "after", out: 45, ms: 0, say: DRAIN },
];

/* ---- A migration ----------------------------------------------------------- */
const MIGRATION: Slot[] = [
  { before: "begin;" },
  both("alter table orders"),
  both("  add column pickup_window_id bigint;"),
  { after: "" },
  { after: "-- 5,000 rows at a time, each one committed" },
  both("update orders"),
  { before: "  set pickup_window_id = window_for(pickup_at);", after: "  set pickup_window_id = window_for(pickup_at)" },
  { after: "  where id between $1 and $2;" },
  { after: "" },
  { before: "create index on orders (pickup_window_id);", after: "create index concurrently" },
  { after: "  on orders (pickup_window_id);" },
  { before: "commit;" },
];
export const ROWS = 1_284_000;
export const BATCHES = Math.ceil(ROWS / 5000);
/** Orders placed in each two seconds of a minute and a half. */
export const SECONDS = [1, 0, 1, 1, 0, 1, 2, 0, 1, 1, 0, 1, 1, 0, 1, 0, 2, 1, 0, 1, 1, 0, 1, 1, 0, 2, 1, 0, 1, 0, 1, 1, 0, 1, 2, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
export const LOCK: [number, number] = [7, 31];
const HELD = "The alter table takes a lock, and nothing lets go until commit. Every checkout waits.";
const BATCH = "The same change in small, finished steps. No step holds the table for long.";
const migration: Beat[] = [
  { phase: "before", out: 0, ms: 600, say: "A new column on a table of 1,284,000 orders, with the store open." },
  { phase: "before", at: 0, who: "10:02:10", out: 6, ms: 620, say: "A new column on a table of 1,284,000 orders, with the store open." },
  { phase: "before", at: 1, who: "10:02:14", out: 8, ms: 620, say: HELD },
  { phase: "before", at: 5, who: "10:02:16", stuck: true, out: 15, ms: 620, say: HELD },
  { phase: "before", at: 6, who: "10:02:16", stuck: true, out: 23, ms: 620, say: HELD },
  { phase: "before", at: 9, who: "10:02:58", stuck: true, out: 30, ms: 620, say: HELD },
  { phase: "before", at: 11, who: "10:03:02", out: 34, ms: 620, say: HELD },
  { phase: "before", out: 45, ms: 2300, say: HELD },
  { phase: "after", out: 0, ms: 2300, say: BATCH },
  { phase: "after", at: 1, who: "38 ms", out: 5, ms: 560, say: BATCH },
  { phase: "after", at: 5, who: "Batch 40", out: 11, ms: 560, say: BATCH },
  { phase: "after", at: 6, who: "Batch 101", out: 18, ms: 560, say: BATCH },
  { phase: "after", at: 7, who: "Batch 186", out: 27, ms: 560, say: BATCH },
  { phase: "after", at: 7, who: `Batch ${BATCHES}`, out: 35, ms: 560, say: BATCH },
  { phase: "after", at: 9, who: "Built beside", out: 41, ms: 700, say: BATCH },
  { phase: "after", out: 45, ms: 0, say: BATCH },
];

export const FAILURES: Failure[] = [
  { key: "retry", label: "Retry", file: "orders/place.ts", lang: "ts", slots: RETRY, beats: retry, broke: 8, fixed: 9, verdict: (b) => (b.out === 2 ? { text: "Charged twice", bad: true } : { text: b.out ? "Charged once" : "Placing an order" }) },
  { key: "outage", label: "Outage", file: "orders/place.ts", lang: "ts", slots: OUTAGE, beats: outage, broke: 7, fixed: 8, verdict: (b) => {
    const n = placed(b.out);
    if (!n) return { text: "Taking orders" };
    return b.phase === "before" ? { text: `${n} charged, then\u00a0refused`, bad: true } : { text: `${n} charged and confirmed` };
  } },
  { key: "migration", label: "Migration", file: "migrations/0058_pickup_windows.sql", lang: "sql", slots: MIGRATION, beats: migration, broke: 7, fixed: 8, verdict: (b) => {
    const shut = 2 * Math.max(0, Math.min(b.out, LOCK[1]) - LOCK[0]);
    if (b.phase === "after") return { text: b.out === SECONDS.length ? "Open throughout" : "Still taking orders" };
    return shut ? { text: `Shut for ${shut} seconds`, bad: true } : { text: "Taking orders" };
  } },
];

export const ACTS: Act[] = FAILURES.map((f) => ({ key: f.key, label: f.label, beats: f.beats.length - 1, delay: (b) => f.beats[b].ms }));
