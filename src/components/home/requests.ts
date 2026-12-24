/*
 * One request, from the button to the database: a small simulation both
 * sides of the homepage's engineering section read from. The interface shows
 * what a person sees of it, the back end shows what happens to it. Nothing
 * here leaves the browser, and every company is invented.
 */

export const NODES = ["API", "Queue", "Workers", "Models", "CRM", "Postgres"] as const;
export type Node = (typeof NODES)[number];
export type Kind = "ok" | "info" | "warn" | "err";
export type Line = { id: number; t: number; tag: string; text: string; end: string; kind: Kind };
export type Job = { id: number; stage: number; attempt: number; at: number };
export type Row = { id: number; company: string; city: string; team: string; again: number };
/** The line of code that just ran: which file, which line. */
export type Hot = { file: 0 | 1; line: number } | null;
export type Sim = {
  now: number;
  uid: number;
  seq: number;
  n: number;
  script: number;
  lines: Line[];
  jobs: Job[];
  rows: Row[];
  failed: number[];
  crmDown: boolean;
  lit: Node | null;
  hot: Hot;
};
export type Act = "send" | "dup" | "down" | "up";

export const TICK = 300;
const MAX_LINES = 6;
const MAX_ROWS = 7;
/** Who is asking, where they are, and the team the request belongs to. */
export const COMPANIES: [company: string, city: string, team: string][] = [
  ["Bellweir Logistics", "Columbus, OH", "sales"],
  ["Dellwyn Dental Group", "Phoenix, AZ", "support"],
  ["Brennick Supply Co.", "Denver, CO", "sales"],
  ["Brindlecove Health", "Chicago, IL", "billing"],
  ["Tolliver Cafe Group", "Austin, TX", "support"],
  ["Fennimore Labs", "Boston, MA", "sales"],
];
const LATENCY = [31, 27, 44, 29, 36, 33, 25, 40];

/** The story, already told once: what is served, and what is shown without motion. */
const TOLD: Line[] = [
  { id: 1, t: 2100, tag: "POST", text: "/api/requests · Dellwyn Dental Group", end: "202 · 27 ms", kind: "ok" },
  { id: 2, t: 3300, tag: "CRM", text: "#1043 upsert deal", end: "503 · retry 2 of 5 in 1 s", kind: "warn" },
  { id: 3, t: 4500, tag: "CRM", text: "#1043 upsert deal", end: "503 · retry 3 of 5 in 2 s", kind: "warn" },
  { id: 4, t: 5100, tag: "POST", text: "/api/requests · same Idempotency-Key", end: "200 · replayed, no new row", kind: "info" },
  { id: 5, t: 6900, tag: "CRM", text: "#1043 upsert deal · attempt 3", end: "201", kind: "ok" },
  { id: 6, t: 7500, tag: "DB", text: "#1043 status routed", end: "done", kind: "ok" },
];

/** Told once when the section arrives: a request, an outage, a second request, the same one sent twice, the recovery. */
export const SCRIPT: [at: number, act: Act][] = [
  [600, "send"],
  [4500, "down"],
  [5100, "send"],
  [9000, "dup"],
  [11400, "up"],
];
export const SCRIPT_END = 16200;

export const clock = (ms: number) => {
  const sec = 9 * 3600 + 41 * 60 + Math.floor(ms / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(sec / 3600))}:${p(Math.floor(sec / 60) % 60)}:${p(sec % 60)}`;
};

export const fresh = (): Sim => ({
  now: 8100,
  uid: 100,
  seq: 1043,
  n: 1,
  script: 0,
  lines: TOLD,
  jobs: [],
  rows: [
    { id: 1043, company: "Dellwyn Dental Group", city: "Phoenix, AZ", team: "support", again: 0 },
    { id: 1042, company: "Bellweir Logistics", city: "Columbus, OH", team: "sales", again: 0 },
    { id: 1041, company: "Fennimore Labs", city: "Boston, MA", team: "sales", again: 0 },
    { id: 1040, company: "Tolliver Cafe Group", city: "Austin, TX", team: "billing", again: 0 },
    { id: 1039, company: "Kilbride Builders", city: "Charlotte, NC", team: "sales", again: 0 },
    { id: 1038, company: "Thistlewood Clinic", city: "Sacramento, CA", team: "support", again: 0 },
    { id: 1037, company: "Sallowmere Studio", city: "Portland, OR", team: "sales", again: 0 },
  ],
  failed: [],
  crmDown: false,
  lit: "Postgres",
  hot: { file: 1, line: 8 },
});

function log(m: Sim, tag: string, text: string, end: string, kind: Kind, lit: Node, hot: Hot) {
  m.uid += 1;
  m.lines = [...m.lines, { id: m.uid, t: m.now, tag, text, end, kind }].slice(-MAX_LINES);
  m.lit = lit;
  m.hot = hot;
}

/** The company the next request comes from. */
export const nextCompany = (m: Pick<Sim, "n">) => COMPANIES[(m.n + 1) % COMPANIES.length];

export function send(m: Sim) {
  m.seq += 1;
  m.n += 1;
  const [company, city, team] = COMPANIES[m.n % COMPANIES.length];
  log(m, "POST", `/api/requests · ${company}`, `202 · ${LATENCY[m.n % LATENCY.length]} ms`, "ok", "API", { file: 0, line: 6 });
  m.jobs = [...m.jobs, { id: m.seq, stage: 0, attempt: 1, at: m.now + TICK * 2 }];
  m.rows = [{ id: m.seq, company, city, team, again: 0 }, ...m.rows].slice(0, MAX_ROWS);
}

/** The newest request, sent a second time: the key is known, so nothing new is written. */
export function dup(m: Sim) {
  log(m, "POST", "/api/requests · same Idempotency-Key", "200 · replayed, no new row", "info", "API", { file: 0, line: 4 });
  m.rows = m.rows.map((r, i) => (i === 0 ? { ...r, again: m.now + 2400 } : r));
}

export function setCrm(m: Sim, down: boolean) {
  if (m.crmDown === down) return;
  m.crmDown = down;
  log(m, "CRM", down ? "health check failing" : "health check passing", down ? "503" : "200", down ? "err" : "ok", "CRM", { file: 1, line: 7 });
}

export function act(m: Sim, a: Act) {
  if (a === "send") send(m);
  else if (a === "dup") dup(m);
  else setCrm(m, a === "down");
}

/** One tick: the first job that is due moves one stage, so the log stays readable. */
export function step(m: Sim) {
  m.now += TICK;
  const j = m.jobs.find((x) => m.now >= x.at);
  if (!j) return;
  const next = { ...j, at: m.now + TICK * 2 };
  if (j.stage === 0) {
    log(m, "QUEUE", `qualify #${j.id}`, `${m.jobs.filter((x) => x.stage < 2).length} waiting`, "info", "Queue", { file: 0, line: 7 });
    next.stage = 1;
  } else if (j.stage === 1) {
    log(m, "WORK", `qualify #${j.id} picked up`, "attempt 1", "info", "Workers", { file: 1, line: 5 });
    next.stage = 2;
  } else if (j.stage === 2) {
    log(m, "MODEL", `#${j.id} score fit`, "ok", "info", "Models", { file: 1, line: 6 });
    next.stage = 3;
  } else if (j.stage === 3 && m.crmDown) {
    next.attempt = j.attempt + 1;
    if (next.attempt > 5) {
      log(m, "DLQ", `#${j.id} moved to qualify.failed`, "owner alerted", "err", "Queue", { file: 1, line: 3 });
      next.stage = 9;
      m.failed = [...m.failed, j.id];
    } else {
      const wait = 2 ** (next.attempt - 2);
      log(m, "CRM", `#${j.id} upsert deal`, `503 · retry ${next.attempt} of 5 in ${wait} s`, "warn", "CRM", { file: 1, line: 2 });
      next.at = m.now + wait * 1000;
    }
  } else if (j.stage === 3) {
    log(m, "CRM", `#${j.id} upsert deal${j.attempt > 1 ? ` · attempt ${j.attempt}` : ""}`, "201", "ok", "CRM", { file: 1, line: 7 });
    next.stage = 4;
  } else {
    log(m, "DB", `#${j.id} status routed`, "done", "ok", "Postgres", { file: 1, line: 8 });
    next.stage = 9;
  }
  m.jobs = m.jobs.map((x) => (x === j ? next : x)).filter((x) => x.stage < 9);
}

/** What a person is told about a request, while all of that goes on. */
export function told(row: Row, m: Pick<Sim, "jobs" | "failed" | "now">): { text: string; state: "routed" | "moving" | "held" | "again" } {
  if (row.again > m.now) return { text: "Already received", state: "again" };
  if (m.failed.includes(row.id)) return { text: "With a person", state: "held" };
  const j = m.jobs.find((x) => x.id === row.id);
  if (!j) return { text: `With ${row.team}`, state: "routed" };
  if (j.stage === 3 && j.attempt > 1) return { text: "Saved. Will be routed", state: "held" };
  return { text: ["Received", "Received", "Being read", "Being routed", "Being routed"][j.stage] ?? "Being routed", state: "moving" };
}
