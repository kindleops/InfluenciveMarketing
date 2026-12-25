/*
 * The orders service, simulated (Recorder.tsx draws it). Pure and
 * deterministic: the same seed and the same interventions give the same
 * tape, so the server renders the very frame the browser continues from.
 * Only arithmetic every engine agrees on is used (no Math.pow, no trig).
 *
 * One order's path: the edge checks it, a worker takes it, a first
 * transaction claims its idempotency key, holds the pickup slot and writes
 * the order; the card is authorized with no connection held; a second
 * transaction places the order and writes its follow-up to an outbox; the
 * shopper is answered. A relay moves the outbox to a queue and a consumer
 * tells the CRM, trying again with backoff and parking what still fails.
 *
 * The rules the page states are the rules here: one worker takes up to 180
 * requests a second; the service runs 2 to 12 of them, adding one when they
 * pass 8 in 10 busy; past 97 in 100 it answers 429. Traffic is one number;
 * the orders drawn are a sample of it, each one worked through in full.
 */

export const PER = 180;
export const MIN_W = 2;
export const MAX_W = 12;
export const FIXED_W = 4;
export const BOOT = 2400;
/** Waits between tries at the CRM, ms. After the fifth try a job is parked. */
export const BACKOFF = [500, 1000, 2000, 4000];
export const POOL = 40;
export const DB_ROWS = 6;
export const CRM_ROWS = 5;
const TICK = 50;
/** How much of the past is kept, ms. */
export const KEEP = 60_000;

export type StepKey = "edge" | "wait" | "validate" | "claim" | "hold" | "write" | "pay" | "place" | "reply" | "replay" | "resume" | "busy";
export type Step = { k: StepKey; a: number; b: number; cut?: boolean; /** ms of it spent waiting on the migration's lock */ lock?: number };
export type Try = {
  /** When it reached the edge. */
  at: number;
  worker: number;
  steps: Step[];
  /** When the reply left, or the worker stopped. */
  end: number;
  result: "placed" | "replayed" | "busy" | "cut" | "running";
};
export type Order = {
  id: string;
  key: string;
  n: number;
  tries: Try[];
  /** The same request sent again on purpose. */
  twice?: boolean;
  /** Rows written for it in the orders table. */
  rows: number;
  charged: number;
  answered: number | null;
  dbRow: number;
  job: { row: number; at: number; tries: { a: number; b: number; ok: boolean }[]; due: number; state: "none" | "queued" | "sent" | "dead" };
  retryAt: number | null;
};
export type Worker = { state: "off" | "boot" | "up"; since: number; /** periods it ran: [from, to | null, how it ended] */ runs: { boot: number; from: number; to: number | null; lost: boolean }[] };
export type Flag = { t: number; label: string; tone: "bad" | "ok" | "info" };
export type Sample = { t: number; rps: number; auto: boolean; up: number; busy: number; shed: number; p95: number; depth: number; dead: number; crm: boolean; conns: number };
export type Migration = { start: number; steps: { k: "add" | "fill" | "index" | "check" | "validate"; a: number; b: number }[]; locks: { a: number; b: number }[]; end: number };

export type Sim = {
  t: number;
  seed: number;
  rps: number;
  auto: boolean;
  crm: boolean;
  workers: Worker[];
  orders: Order[];
  nextAt: number;
  count: number;
  sendTwice: boolean;
  cohorts: { n: number; tries: number; due: number }[];
  dead: number;
  shrinkAt: number;
  migration: Migration | null;
  migrated: boolean;
  flags: Flag[];
  samples: Sample[];
  lastLock: number;
  /** Counters over the whole run. */
  sent: number;
  placed: number;
  answered: number;
  doubled: number;
  lastStop: { t: number; worker: number; moved: number } | null;
  lastTwice: { t: number; id: string } | null;
};

export const TOTAL_ROWS = 1_284_000;
export const BATCH = 5_000;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** mulberry32: integer maths only. */
function rnd(s: Sim) {
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let x = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}
const ABC = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
function ident(n: number) {
  // The first order is ord_8HX2, the one the hero follows.
  let x = (Math.imul(n, 7919) + 0) >>> 0;
  if (n === 0) return "8HX2";
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += ABC[(x + i * 11) % ABC.length];
    x = Math.floor(x / ABC.length) + n * (i + 3);
  }
  return out;
}
const HEX = "0123456789abcdef";
function keyOf(n: number) {
  if (n === 0) return "3f6c1e0a";
  let x = (Math.imul(n + 11, 2654435761) ^ (n * 40503)) >>> 0;
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += HEX[x & 15];
    x >>>= 4;
  }
  return out;
}

/** One order drawn for this many requests. */
export function sampling(rps: number) {
  for (const n of [5, 10, 15, 20, 30, 40, 60, 80, 100, 120]) if (rps / n <= 17) return n;
  return 140;
}
export const wanted = (rps: number, auto: boolean) => (auto ? clamp(Math.ceil(rps / (PER * 0.8)), MIN_W, MAX_W) : FIXED_W);
export const running = (s: Sim) => s.workers.reduce((n, w) => n + (w.state === "up" ? 1 : 0), 0);

/** What the workers up now can do with the traffic there is. */
export function load(s: Sim) {
  const up = Math.max(0, running(s));
  const cap = up * PER;
  const served = Math.min(s.rps, cap * 0.97);
  const busy = cap ? served / cap : 1;
  return { up, cap, served, shed: Math.max(0, Math.round(s.rps - served)), busy, wait: 22 * (busy / (1.0001 - busy)) };
}

export function create(seed = 20260117): Sim {
  const s: Sim = {
    t: 0, seed, rps: 600, auto: true, crm: true,
    workers: Array.from({ length: MAX_W }, () => ({ state: "off", since: 0, runs: [] })),
    orders: [], nextAt: 60, count: 0, sendTwice: false, cohorts: [], dead: 0, shrinkAt: 0,
    migration: null, migrated: false, flags: [], samples: [], lastLock: 0,
    sent: 0, placed: 0, answered: 0, doubled: 0, lastStop: null, lastTwice: null,
  };
  for (let i = 0; i < wanted(s.rps, true); i++) s.workers[i] = { state: "up", since: 0, runs: [{ boot: -5000, from: -5000, to: null, lost: false }] };
  return s;
}

/* ---- One order --------------------------------------------------------------- */

/** When a write arriving at t may go ahead: behind the migration's lock, if one is held. */
function pastLock(s: Sim, t: number) {
  for (const l of s.migration?.locks ?? []) if (t >= l.a && t < l.b) return l.b;
  return t;
}

function pickWorker(s: Sim, t: number) {
  const up = s.workers.map((w, i) => ({ w, i })).filter((x) => x.w.state === "up");
  if (!up.length) return -1;
  const active = new Array(MAX_W).fill(0);
  for (let k = s.orders.length - 1, seen = 0; k >= 0 && seen < 60; k--, seen++) {
    const last = s.orders[k].tries[s.orders[k].tries.length - 1];
    if (last && last.worker >= 0 && last.end > t) active[last.worker]++;
  }
  const from = Math.floor(rnd(s) * up.length);
  let best = up[from];
  for (let k = 0; k < up.length; k++) {
    const c = up[(from + k) % up.length];
    if (active[c.i] < active[best.i]) best = c;
  }
  return best.i;
}

const COMMITTED: StepKey[] = ["write"];

/** Plans one try of an order from the state of the system as it arrives. */
function attempt(s: Sim, o: Order, at: number) {
  const l = load(s);
  const j = (lo: number, hi: number) => lo + rnd(s) * (hi - lo);
  const steps: Step[] = [];
  let t = at;
  const push = (k: StepKey, ms: number, lock = 0) => {
    steps.push({ k, a: t, b: t + ms + lock, ...(lock ? { lock } : null) });
    t += ms + lock;
  };
  push("edge", j(3, 5));
  const worker = pickWorker(s, at);
  const shed = s.rps > 0 ? l.shed / s.rps : 0;
  // A worker that has gone leaves a finished order's key behind: a repeat is answered from it, so it is let in first.
  if (worker < 0 || rnd(s) < shed) {
    push("busy", 1);
    o.tries.push({ at, worker: -1, steps, end: t, result: "busy" });
    o.retryAt = t + 2000 + j(0, 500);
    return;
  }
  push("wait", Math.min(260, l.wait * j(0.12, 0.34) + 0.6));
  push("validate", j(1.4, 2.4));
  const dbWrite = (k: StepKey, lo: number, hi: number) => {
    const free = pastLock(s, t);
    push(k, j(lo, hi), free - t);
  };
  if (o.answered !== null) {
    dbWrite("claim", 1.6, 2.4);
    push("replay", j(1.4, 2.4));
    o.tries.push({ at, worker, steps, end: t, result: "replayed" });
    return;
  }
  const before = o.tries.filter((x) => x.result === "cut");
  const done = (k: StepKey) => before.some((x) => x.steps.some((st) => st.k === k && !st.cut));
  dbWrite("claim", 1.6, 2.6);
  if (done("write")) push("resume", j(1.6, 2.6));
  else {
    dbWrite("hold", 2.2, 3.6);
    dbWrite("write", 2.4, 3.8);
  }
  push("pay", j(38, 52));
  dbWrite("place", 4.2, 6.2);
  push("reply", j(0.8, 1.4));
  o.tries.push({ at, worker, steps, end: t, result: "placed" });
}

function arrive(s: Sim, t: number) {
  const n = s.count++;
  const o: Order = {
    id: `ord_${ident(n)}`, key: keyOf(n), n, tries: [], rows: 0, charged: 0, answered: null, dbRow: n % DB_ROWS,
    job: { row: (n * 3) % CRM_ROWS, at: 0, tries: [], due: 0, state: "none" }, retryAt: null,
  };
  s.sent++;
  attempt(s, o, t);
  if (s.sendTwice) {
    s.sendTwice = false;
    o.twice = true;
    o.retryAt = t + 900;
    s.lastTwice = { t, id: o.id };
    s.flags.push({ t, label: `${o.id} sent twice`, tone: "info" });
  }
  s.orders.push(o);
}

/** Whether a try has done a step by now. */
const did = (x: Try, k: StepKey, t: number) => x.steps.some((st) => st.k === k && !st.cut && st.b <= t);

/** Books what an order's tries have done up to now: rows written, card charged, answer sent, follow-up queued. */
function settle(s: Sim, o: Order) {
  const t = s.t;
  let rows = 0;
  let charged = 0;
  for (const x of o.tries) {
    if (did(x, COMMITTED[0], t)) rows++;
    if (did(x, "pay", t)) charged = 1; // the provider keeps the charge by the order's id
  }
  if (rows > o.rows) {
    if (rows > 1) s.doubled++;
    if (o.rows === 0) s.placed++;
    o.rows = rows;
  }
  o.charged = charged;
  if (o.answered === null) {
    const ok = o.tries.find((x) => x.result === "placed" && x.end <= t);
    if (ok) {
      o.answered = ok.end;
      s.answered++;
      // The relay reads the outbox five times a second.
      const relay = Math.floor(ok.end / 200) * 200 + 200;
      o.job.at = relay;
      o.job.due = relay + 20;
      o.job.state = "queued";
    }
  }
}

/* ---- The system ---------------------------------------------------------------- */

function tick(s: Sim) {
  const t0 = s.t;
  s.t += TICK;
  const t = s.t;

  // Workers: finish starting, then match the count to the load.
  for (const w of s.workers) {
    if (w.state === "boot" && t - w.since >= BOOT) {
      w.state = "up";
      const r = w.runs[w.runs.length - 1];
      r.from = w.since + BOOT;
    }
  }
  const want = wanted(s.rps, s.auto);
  const have = s.workers.reduce((n, w) => n + (w.state === "off" ? 0 : 1), 0);
  if (have < want) {
    s.shrinkAt = 0;
    for (let i = 0, n = want - have; i < MAX_W && n > 0; i++) {
      const w = s.workers[i];
      if (w.state !== "off") continue;
      // A worker's place is taken again a moment after it stopped.
      if (w.runs.length && w.runs[w.runs.length - 1].lost && t - (w.runs[w.runs.length - 1].to ?? 0) < 300) {
        n--;
        continue;
      }
      w.state = "boot";
      w.since = t;
      w.runs.push({ boot: t, from: t + BOOT, to: null, lost: false });
      n--;
    }
  } else if (have > want) {
    if (!s.shrinkAt) s.shrinkAt = t + 2500;
    else if (t >= s.shrinkAt) {
      for (let i = MAX_W - 1; i >= 0; i--) {
        if (s.workers[i].state === "off") continue;
        s.workers[i].state = "off";
        s.workers[i].runs[s.workers[i].runs.length - 1].to = t + 100;
        break;
      }
      s.shrinkAt = t + 500;
    }
  } else s.shrinkAt = 0;

  // Orders arriving, and orders sent again.
  const every = (1000 * sampling(s.rps)) / s.rps;
  while (s.nextAt < t) {
    arrive(s, Math.max(t0, s.nextAt));
    s.nextAt += every * (0.55 + rnd(s) * 0.9);
  }
  for (const o of s.orders) {
    if (o.retryAt !== null && o.retryAt < t) {
      const at = Math.max(t0, o.retryAt);
      o.retryAt = null;
      attempt(s, o, at);
    }
    settle(s, o);
  }

  // The CRM's share of the queue: one job for about every three requests, worked in batches that share a due time.
  const l = load(s);
  s.cohorts.push({ n: (l.served * 0.35 * TICK) / 1000, tries: 0, due: t + 150 });
  let budget = (1500 * TICK) / 1000;
  for (const c of s.cohorts) {
    if (c.due > t || c.n <= 0) continue;
    if (s.crm) {
      const take = Math.min(c.n, budget);
      budget -= take;
      c.n -= take;
    } else {
      c.tries++;
      if (c.tries > BACKOFF.length) {
        s.dead += c.n;
        c.n = 0;
      } else c.due = t + BACKOFF[c.tries - 1];
    }
  }
  s.cohorts = s.cohorts.filter((c) => c.n > 0.001);
  // The drawn orders' own jobs, by the same rule.
  for (const o of s.orders) {
    const job = o.job;
    if (job.state !== "queued" || job.due > t) continue;
    if (s.crm) {
      job.tries.push({ a: job.due, b: job.due + 130 + (o.n % 7) * 14, ok: true });
      job.state = "sent";
    } else {
      job.tries.push({ a: job.due, b: job.due + 45, ok: false });
      const k = job.tries.filter((x) => !x.ok).length;
      if (k > BACKOFF.length) job.state = "dead";
      else job.due += BACKOFF[k - 1] + (o.n % 5) * 24;
    }
  }

  if (s.migration && t >= s.migration.end) {
    s.migration = { ...s.migration };
    if (!s.migrated) {
      s.migrated = true;
      s.flags.push({ t, label: "Migration done", tone: "ok" });
    }
  }
  if (s.migration) for (const k of s.migration.locks) if (t >= k.b && t - TICK < k.b) s.lastLock = Math.round(k.b - k.a);

  // Twice a tick is enough for the read-outs.
  if (Math.round(t / TICK) % 2 === 0) {
    s.samples.push(reading(s));
    if (s.samples.length > KEEP / 100 + 60) s.samples.splice(0, s.samples.length - (KEEP / 100 + 40));
  }
  // An order that is over and out of the window leaves the tape.
  if (s.orders.length > 400) {
    const cut = t - KEEP;
    if (s.orders[0].tries[0].at < cut - 8000) s.orders = s.orders.filter((o) => o.tries[0].at >= cut || (o.answered === null && o.retryAt !== null));
  }
  if (s.flags.length > 40) s.flags.splice(0, 10);
}

/** Workers still starting at t. */
export const startingAt = (s: Sim, t: number) => s.workers.filter((w) => w.runs.some((r) => r.boot <= t && r.from > t && (r.to === null || r.to > t))).length;

/** What every read-out shows, taken from the system as it stands. */
export function reading(s: Sim): Sample {
  const l = load(s);
  return {
    t: s.t, rps: s.rps, auto: s.auto, up: l.up, busy: l.busy, shed: l.shed, p95: p95(s, s.t),
    depth: Math.round(s.cohorts.reduce((n, c) => n + c.n, 0)), dead: Math.round(s.dead), crm: s.crm,
    conns: Math.min(POOL, Math.max(1, Math.round(l.served * 0.0125) + (migrating(s) ? 1 : 0))),
  };
}

export const migrating = (s: Sim) => !!s.migration && s.t < s.migration.end;

function p95(s: Sim, t: number) {
  const ms: number[] = [];
  for (let i = s.orders.length - 1; i >= 0; i--) {
    const o = s.orders[i];
    if (o.tries[0].at < t - 6000) break;
    for (const x of o.tries) if (x.result === "placed" && x.end <= t && x.end > t - 3500) ms.push(x.end - x.at);
  }
  if (!ms.length) return 0;
  ms.sort((a, b) => a - b);
  return Math.round(ms[Math.min(ms.length - 1, Math.floor(ms.length * 0.95))]);
}

/** Runs the system forward to t. */
export function advance(s: Sim, t: number) {
  while (s.t + TICK <= t) tick(s);
}

/** Orders written down that no one is working on and no one has been told about. The design's answer is none. */
export const lost = (s: Sim) =>
  s.orders.filter((o) => o.answered === null && o.retryAt === null && o.tries[o.tries.length - 1].end + TICK < s.t).length;

/* ---- What a person can do to it --------------------------------------------------- */

export function setTraffic(s: Sim, rps: number) {
  s.rps = rps;
}
export function setAuto(s: Sim, auto: boolean) {
  s.auto = auto;
}
/** The worker the next stop would take: the one with the most in hand. */
export function nextToStop(s: Sim) {
  const inHand = new Array(MAX_W).fill(0);
  for (const o of s.orders) {
    const x = o.tries[o.tries.length - 1];
    if (x && x.worker >= 0 && x.at <= s.t && x.end > s.t) inHand[x.worker]++;
  }
  let best = -1;
  s.workers.forEach((w, i) => {
    if (w.state === "up" && (best < 0 || inHand[i] > inHand[best])) best = i;
  });
  return best;
}
export function stopWorker(s: Sim, i = nextToStop(s)) {
  const w = s.workers[i];
  if (!w || w.state !== "up") return;
  const t = s.t;
  let moved = 0;
  // Its work in hand stops where it is. Whatever had not been committed rolls back; the app sends the same key again.
  for (const o of s.orders) {
    const x = o.tries[o.tries.length - 1];
    if (!x || x.worker !== i || x.at > t || x.end <= t) continue;
    x.steps = x.steps.filter((st) => st.a < t).map((st) => (st.b > t ? { ...st, b: t, cut: true } : st));
    x.end = t;
    x.result = "cut";
    o.retryAt = t + 380 + (o.n % 4) * 60;
    moved++;
  }
  w.state = "off";
  const r = w.runs[w.runs.length - 1];
  r.to = t;
  r.lost = true;
  s.lastStop = { t, worker: i, moved };
  s.flags.push({ t, label: `Worker ${i + 1} stopped`, tone: "bad" });
}
export function setCrm(s: Sim, up: boolean) {
  if (s.crm === up) return;
  s.crm = up;
  s.flags.push({ t: s.t, label: up ? "CRM back" : "CRM down", tone: up ? "ok" : "bad" });
}
export function replayDead(s: Sim) {
  if (!s.dead) return;
  // Released in batches, so a CRM that has just come back is not met with all of them at once.
  const parts = 12;
  for (let i = 0; i < parts; i++) s.cohorts.push({ n: s.dead / parts, tries: 0, due: s.t + 60 + i * 120 });
  s.dead = 0;
  s.orders.filter((o) => o.job.state === "dead").forEach((o, i) => {
    o.job.state = "queued";
    o.job.due = s.t + 60 + (i % 12) * 120;
    o.job.tries = o.job.tries.slice(-2);
  });
  s.flags.push({ t: s.t, label: "Dead letters replayed", tone: "ok" });
}
export function sendTwice(s: Sim) {
  s.sendTwice = true;
  s.nextAt = Math.min(s.nextAt, s.t + 1);
}
export function migrate(s: Sim) {
  if (migrating(s)) return;
  s.migrated = false;
  const a = s.t + 200;
  const steps: Migration["steps"] = [];
  let t = a;
  for (const [k, ms] of [["add", 38], ["fill", 5200], ["index", 2400], ["check", 12], ["validate", 1200]] as const) {
    steps.push({ k, a: t, b: t + ms });
    t += ms + 160;
  }
  s.migration = { start: a, steps, locks: [{ a: steps[0].a, b: steps[0].b }, { a: steps[3].a, b: steps[3].b }], end: t - 160 };
  s.flags.push({ t: a, label: "Migration starts", tone: "info" });
}

/** Rows the backfill has done by t. */
export function filled(m: Migration | null, t: number) {
  if (!m) return 0;
  const f = m.steps[1];
  return Math.round((clamp((t - f.a) / (f.b - f.a), 0, 1) * TOTAL_ROWS) / BATCH) * BATCH > TOTAL_ROWS ? TOTAL_ROWS : Math.min(TOTAL_ROWS, Math.round((clamp((t - f.a) / (f.b - f.a), 0, 1) * TOTAL_ROWS) / BATCH) * BATCH);
}

/* ---- The tape the page opens on --------------------------------------------------- */

/** Sixteen seconds already recorded: an order sent twice, a CRM outage that drains, a worker stopped. */
export function opening(): Sim {
  const s = create();
  advance(s, 5400);
  setCrm(s, false);
  advance(s, 8000);
  sendTwice(s);
  advance(s, 9000);
  setCrm(s, true);
  // Stop a worker the moment it has an order part-way through its card authorization.
  for (let k = 0; k < 60; k++) {
    advance(s, s.t + TICK);
    if (s.t < 11_000) continue;
    const o = s.orders.find((x) => {
      const y = x.tries[x.tries.length - 1];
      return y.worker >= 0 && y.steps.some((st) => st.k === "pay" && st.a + 8 < s.t && st.b - 8 > s.t);
    });
    if (o) {
      stopWorker(s, o.tries[o.tries.length - 1].worker);
      break;
    }
  }
  advance(s, 15_600);
  return s;
}

/** The order the page opens: the one that was in the stopped worker's hands. */
export function openingOrder(s: Sim) {
  return s.orders.find((o) => o.tries.some((x) => x.result === "cut" && x.steps.some((st) => st.k === "pay"))) ?? s.orders[0];
}
