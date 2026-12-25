import { BATCH, BOOT, filled, sampling, startingAt, TOTAL_ROWS, wanted, type Order, type Sample, type Sim, type Step, type StepKey, type Try } from "./sim";

/* The words of the instrument, and the code each step ran. Lines of code stay under 47 characters. */

export const num = (n: number) => Math.round(n).toLocaleString("en-US");
export const ms = (n: number) => (n < 1 ? "under 1 ms" : n < 10 ? `${n.toFixed(1)} ms` : n < 1000 ? `${Math.round(n)} ms` : `${(n / 1000).toFixed(1)} s`);
/** The service's clock: a Saturday morning, 10:02:00 at the start of the tape. */
export function clock(t: number) {
  const s = Math.floor(t / 1000) + 2 * 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return `10:${p(Math.floor(s / 60) % 60)}:${p(((s % 60) + 60) % 60)}`;
}

export type StepText = { title: string; where: string; code: string; note: string };
export const STEPS: Record<StepKey, StepText> = {
  edge: {
    title: "Check who is asking",
    where: "Edge",
    code: `const caller = await verify(bearer(req));
await limiter.take(caller.id, { perMinute: 120 });`,
    note: "The token and the rate limit are settled before a worker is asked for anything.",
  },
  wait: {
    title: "Wait for a worker",
    where: "Worker",
    code: `// A worker takes a fixed number at once.
// Past the ceiling the answer is a quick no.
if (gate.full()) {
  return busy({ status: 429, retryAfter: 2 });
}
await gate.enter();`,
    note: "The one step that grows with traffic. Raise it and open a newer order: this bar gets longer.",
  },
  validate: {
    title: "Read the order",
    where: "Worker",
    code: `const body = OrderBody.safeParse(await req.json());
if (!body.success) {
  return invalid(422, body.error);
}`,
    note: "A body that does not fit the schema stops here, before the database.",
  },
  claim: {
    title: "Claim the key",
    where: "Postgres",
    code: `begin;
insert into idempotency_keys
  (key, request_hash, state)
values ($1, $2, 'started')
on conflict (key) do nothing
returning key;
-- no row back: this order was here before`,
    note: "The phone made the key once and sends it with every try. That is what makes a second try safe.",
  },
  hold: {
    title: "Hold the pickup slot",
    where: "Postgres",
    code: `update pickup_slots
   set remaining = remaining - 1
 where id = $1
   and remaining > 0
returning remaining;
-- one row is locked, until the commit`,
    note: "Two shoppers after the last slot take turns on this row. The second is told it has gone.",
  },
  write: {
    title: "Write the order",
    where: "Postgres",
    code: `insert into orders
  (id, idempotency_key, slot_id, total_cents, state)
values ($1, $2, $3, 8640, 'pending');
commit;`,
    note: "The key, the slot and the order land together. If the worker stops before the commit, none of them did.",
  },
  pay: {
    title: "Authorize the card",
    where: "Payments",
    code: `// No connection is held while we wait.
const charge = await payments.authorize(
  { amount: 8640, currency: "usd", method },
  { idempotencyKey: orderId, timeout: 8_000 },
);`,
    note: "The slowest step belongs to someone else, so nothing in the database waits on it.",
  },
  place: {
    title: "Place it, and note what follows",
    where: "Postgres",
    code: `begin;
update orders
   set state = 'placed', charge_id = $2
 where id = $1;
insert into outbox (topic, payload)
values ('order.placed', $3);
update idempotency_keys
   set state = 'done', reply = $4
 where key = $5;
commit;`,
    note: "The follow-up is written with the order, so there is never one without the other.",
  },
  reply: {
    title: "Answer the shopper",
    where: "Worker",
    code: `return Response.json(
  { id: orderId, state: "placed" },
  { status: 201 },
);`,
    note: "The CRM and the receipt come after this. The shopper does not wait for them.",
  },
  resume: {
    title: "Pick up where it stopped",
    where: "Worker",
    code: `// Started, not finished, and the worker that
// had it no longer renews its lease.
const run = await keys.takeOver(key);
await steps.after(run.lastCommitted);`,
    note: "The order row is already there. The card is asked for again under the same order number, and the provider answers with the same charge.",
  },
  replay: {
    title: "Return the stored reply",
    where: "Worker",
    code: `if (seen.state === "done") {
  return new Response(seen.reply, {
    status: 201,
    headers: { "Idempotent-Replayed": "true" },
  });
}`,
    note: "Nothing is written and nothing is charged. The app gets the answer it missed.",
  },
  busy: {
    title: "Turned away, told when to return",
    where: "Edge",
    code: `return new Response(null, {
  status: 429,
  headers: { "Retry-After": "2" },
});`,
    note: "A fast no keeps every other order quick. The app waits two seconds and sends the same key.",
  },
};
export const FOLLOW = {
  code: `select id, topic, payload from outbox
 where sent_at is null
 order by id
   for update skip locked limit 100;

// Tried again after 0.5, 1, 2 and 4 s,
// then parked in dead letters to replay.
await crm.upsert({ externalId: orderId, ...order });`,
  note: "The CRM is told by order number, so being told twice changes nothing.",
};

/* ---- One order, as rows ---------------------------------------------------------- */

export type Row = {
  id: string;
  kind: "step" | "try";
  /** What pressing the row asks for. A try that was cut short has a key of its own, so it never answers for the step it stopped in. */
  k: StepKey | "stopped";
  title: string;
  where: string;
  a: number;
  b: number;
  code: string;
  note: string;
  tone?: "bad" | "same";
  tag?: string;
  /** The parts of a try shown on one row. */
  parts?: Step[];
};

const TRY = {
  cut: {
    code: `-- the connection drops with the worker:
-- an open transaction rolls back by itself,
-- a committed one is still there to find.
select state, order_id
  from idempotency_keys
 where key = $1;`,
    note: "The app heard nothing, so it sends the same request with the same key. Another worker takes it.",
  },
};

export function rowsOf(o: Order): { rows: Row[]; tries: Try[]; gaps: number[] } {
  const main = o.tries.find((x) => x.result === "placed") ?? o.tries[o.tries.length - 1];
  const rows: Row[] = [];
  o.tries.forEach((x, i) => {
    if (x === main) {
      for (const st of x.steps) {
        const t = STEPS[st.k];
        rows.push({
          id: `${i}-${st.k}`, kind: "step", k: st.k, a: st.a, b: st.b, title: t.title, where: st.k === "edge" || t.where === "Postgres" || t.where === "Payments" ? t.where : `${t.where} ${x.worker + 1}`,
          code: t.code, note: t.note, tone: st.cut ? "bad" : undefined, tag: st.lock ? `${ms(st.lock)} behind the migration` : undefined,
        });
      }
      return;
    }
    const last = x.steps[x.steps.length - 1];
    if (x.result === "cut") {
      rows.push({ id: `${i}-try`, kind: "try", k: "stopped", a: x.at, b: x.end, title: `Worker ${x.worker + 1} stopped`, where: "First try", code: TRY.cut.code, note: TRY.cut.note, tone: "bad", tag: `while ${DURING[last.k]}`, parts: x.steps });
    } else if (x.result === "busy") {
      rows.push({ id: `${i}-try`, kind: "try", k: "busy", a: x.at, b: x.end, title: "Turned away with 429", where: "Edge", code: STEPS.busy.code, note: STEPS.busy.note, tone: "bad", parts: x.steps });
    } else {
      rows.push({ id: `${i}-try`, kind: "try", k: "replay", a: x.at, b: x.end, title: "Sent again: stored reply", where: `Worker ${x.worker + 1}`, code: STEPS.replay.code, note: STEPS.replay.note, tone: "same", parts: x.steps });
    }
  });
  return { rows, tries: o.tries, gaps: o.tries.slice(1).map((x, i) => x.at - o.tries[i].end) };
}
const DURING: Record<StepKey, string> = {
  edge: "it arrived", wait: "it waited", validate: "reading it", claim: "claiming the key", hold: "holding the slot", write: "writing the order",
  pay: "the card was being authorized", place: "placing it", reply: "answering", replay: "answering", resume: "picking it up", busy: "answering",
};

/** One line on what happened to an order. */
export function story(o: Order, t: number) {
  const cut = o.tries.filter((x) => x.result === "cut").length;
  const busy = o.tries.filter((x) => x.result === "busy").length;
  const again = o.tries.some((x) => x.result === "replayed" && x.end <= t);
  if (o.answered === null || o.answered > t) return "Still on its way.";
  const once = `${o.rows === 1 ? "One order" : `${o.rows} orders`}, ${o.charged === 1 ? "one charge" : "no charge"}.`;
  if (cut) return `Its worker stopped. Sent again with the same key. ${once}`;
  if (again) return `Sent twice with the same key. ${once}`;
  if (busy) return `Turned away, then let in. ${once}`;
  return once;
}
/** Nothing about this order can change any more, unless it is sent again. */
export const settled = (o: Order, t: number) =>
  o.answered !== null && o.tries.every((x) => x.end <= t) && (o.job.state === "sent" || o.job.state === "dead") && o.job.tries.every((x) => x.b <= t);
export function follow(o: Order, t: number) {
  const n = o.job.tries.filter((x) => x.a <= t).length;
  if (o.job.state === "none" || !n) return "Waiting in the queue";
  if (o.job.state === "sent") return n === 1 ? "The CRM has it" : `The CRM has it, on try ${n}`;
  if (o.job.state === "dead") return "Parked in dead letters, ready to replay";
  return `Try ${n} failed. The next is due`;
}

/* ---- What is happening, in a sentence ------------------------------------------------ */

const IN_TEN = (b: number) => (b >= 0.96 ? "full" : `${Math.max(1, Math.round(b * 10))} in 10 busy`);
export const busyText = IN_TEN;

/** `short` is the same thing in a few words, for the count on a phone and for a screen reader. */
export type Verdict = { text: string; short: string; tone: "ok" | "warn" | "bad" };

/** The service at a moment on the tape, said in a sentence. Wound back, the sentence belongs to the moment shown, like every reading beside it. */
export function verdict(s: Sim, x: Sample): Verdict {
  const t = x.t;
  const starting = startingAt(s, t);
  const gone = s.workers.findIndex((w) => w.runs.some((r) => r.lost && r.to !== null && r.to <= t && t - r.to < BOOT + 1500));
  const stop = s.lastStop && s.lastStop.t <= t && t - s.lastStop.t < BOOT + 1500 ? s.lastStop : gone >= 0 ? { worker: gone, moved: 0 } : null;
  if (!x.up) return { text: "No workers are running. The edge tells every request to come back in two seconds.", short: "No workers. Requests are told to come back.", tone: "bad" };
  if (x.shed > 0) {
    if (starting) return { text: `More than ${x.up} workers can take. ${num(x.shed)} requests a second are told to come back in two seconds while ${starting} more ${starting === 1 ? "worker starts" : "workers start"}.`, short: `${num(x.shed)} a second turned away, for now`, tone: "bad" };
    return { text: `Past the ceiling. ${num(x.shed)} requests a second are turned away with 429 and a time to return, so everyone else still gets an answer.`, short: `${num(x.shed)} a second turned away with 429`, tone: "bad" };
  }
  if (stop) {
    const n = stop.moved;
    return {
      text: `Worker ${stop.worker + 1} stopped${n ? ` with ${n} drawn ${n === 1 ? "order" : "orders"} in hand. Sent again with the same ${n === 1 ? "key" : "keys"}, finished elsewhere` : stop === s.lastStop ? " with nothing in hand" : ""}. ${starting ? "A replacement is starting." : wanted(x.rps, x.auto) > x.up ? "A replacement is next." : ""}`.trim(),
      short: n ? `Worker ${stop.worker + 1} stopped. Its orders finish elsewhere.` : `Worker ${stop.worker + 1} stopped${stop === s.lastStop ? " with nothing in hand" : ""}`,
      tone: "warn",
    };
  }
  if (s.migration && t >= s.migration.start - 200 && t < s.migration.end) {
    const done = filled(s.migration, t);
    return { text: `The schema is changing with the store open. ${done && done < TOTAL_ROWS ? `${num(done)} of ${num(TOTAL_ROWS)} rows filled, ${num(BATCH)} at a time.` : "Orders keep going through beside it."}`, short: "Schema changing. Orders keep going through.", tone: "ok" };
  }
  if (!x.crm) return { text: "The CRM is down and checkout has not noticed. Its updates wait in the queue, tried again after longer and longer waits.", short: "CRM down. Checkout has not noticed.", tone: "warn" };
  if (x.dead > 0) return { text: `The CRM is back. ${num(x.dead)} updates ran out of tries while it was down. They are parked, and can be replayed.`, short: `CRM back. ${num(x.dead)} updates are parked.`, tone: "warn" };
  if (x.depth > (x.rps - x.shed) * 0.35 * 0.5 + 40) return { text: "The CRM is back and the queue is emptying.", short: "CRM back. The queue is emptying.", tone: "ok" };
  if (s.lastTwice && s.lastTwice.t <= t && t - s.lastTwice.t < 4000) return { text: `${s.lastTwice.id} was sent twice with one key. The second got the first one’s answer.`, short: "Sent twice, one order", tone: "ok" };
  if (x.busy > 0.9) return { text: "Still answering, but slower. This is where the next worker should already be starting.", short: "Slower. The next worker is due.", tone: "warn" };
  if (starting) return { text: `Busier than 8 in 10, so ${starting} more ${starting === 1 ? "worker is" : "workers are"} starting.`, short: "Busier. Another worker is starting.", tone: "ok" };
  return { text: x.auto ? "Comfortable. Workers are added before the ones running get busy." : "Comfortable for now, on a fixed four workers.", short: "Running normally", tone: "ok" };
}
export { sampling };
