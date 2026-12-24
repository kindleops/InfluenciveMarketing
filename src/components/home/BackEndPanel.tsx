"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./engineering.module.css";

/*
 * The back end as a working example: the route, the worker and the table
 * behind one endpoint, and a live trace of requests moving through them.
 * Visitors can send a request, send the same one twice, or take the CRM
 * down and watch the jobs retry with backoff, then drain when it returns.
 * A simulation in the browser with example values, not a live system.
 */

const FILES: { name: string; code: ReactNode }[] = [
  {
    name: "route.ts",
    code: (
      <>
        <span className={s.c}>{"// POST /api/requests"}</span>
        {"\n"}
        <span className={s.k}>export async function</span> <span className={s.f}>POST</span>(req: <span className={s.t}>Request</span>) {"{"}
        {"\n  "}
        <span className={s.k}>const</span> key = req.headers.<span className={s.f}>get</span>(<span className={s.s}>&quot;Idempotency-Key&quot;</span>);
        {"\n  "}
        <span className={s.k}>const</span> seen = <span className={s.k}>await</span> db.requests.<span className={s.f}>findByKey</span>(key);
        {"\n  "}
        <span className={s.k}>if</span> (seen) <span className={s.k}>return</span> <span className={s.t}>Response</span>.<span className={s.f}>json</span>(seen, {"{"} status: <span className={s.n}>200</span> {"}"});
        {"\n  "}
        <span className={s.k}>const</span> input = <span className={s.t}>RequestInput</span>.<span className={s.f}>parse</span>(<span className={s.k}>await</span> req.<span className={s.f}>json</span>());
        {"\n  "}
        <span className={s.k}>const</span> row = <span className={s.k}>await</span> db.requests.<span className={s.f}>insert</span>({"{"} ...input, key {"}"});
        {"\n  "}
        <span className={s.k}>await</span> queue.<span className={s.f}>enqueue</span>(<span className={s.s}>&quot;qualify&quot;</span>, {"{"} id: row.id {"}"});
        {"\n  "}
        <span className={s.k}>return</span> <span className={s.t}>Response</span>.<span className={s.f}>json</span>({"{"} id: row.id {"}"}, {"{"} status: <span className={s.n}>202</span> {"}"});
        {"\n}"}
      </>
    ),
  },
  {
    name: "qualify.worker.ts",
    code: (
      <>
        <span className={s.k}>export const</span> qualify = <span className={s.f}>worker</span>(<span className={s.s}>&quot;qualify&quot;</span>, {"{"}
        {"\n  "}retries: <span className={s.n}>5</span>,
        {"\n  "}backoff: <span className={s.s}>&quot;exponential&quot;</span>, <span className={s.c}>{"// 1 s, 2 s, 4 s, 8 s"}</span>
        {"\n  "}deadLetter: <span className={s.s}>&quot;qualify.failed&quot;</span>,
        {"\n}"}, <span className={s.k}>async</span> ({"{"} id {"}"}) <span className={s.k}>=&gt;</span> {"{"}
        {"\n  "}
        <span className={s.k}>const</span> request = <span className={s.k}>await</span> db.requests.<span className={s.f}>get</span>(id);
        {"\n  "}
        <span className={s.k}>const</span> fit = <span className={s.k}>await</span> models.<span className={s.f}>score</span>(request);
        {"\n  "}
        <span className={s.k}>await</span> crm.deals.<span className={s.f}>upsert</span>({"{"} externalId: id, fit {"}"});
        {"\n  "}
        <span className={s.k}>await</span> db.requests.<span className={s.f}>update</span>(id, {"{"} fit, status: <span className={s.s}>&quot;routed&quot;</span> {"}"});
        {"\n}"});
      </>
    ),
  },
  {
    name: "schema.sql",
    code: (
      <>
        <span className={s.k}>create table</span> requests (
        {"\n  "}id         <span className={s.t}>bigint</span> <span className={s.k}>generated always as identity primary key</span>,
        {"\n  "}key        <span className={s.t}>text</span> <span className={s.k}>unique not null</span>,
        {"\n  "}company    <span className={s.t}>text</span> <span className={s.k}>not null</span>,
        {"\n  "}fit        <span className={s.t}>numeric</span>,
        {"\n  "}status     <span className={s.t}>text</span> <span className={s.k}>not null default</span> <span className={s.s}>&apos;new&apos;</span>,
        {"\n  "}created_at <span className={s.t}>timestamptz</span> <span className={s.k}>not null default</span> <span className={s.f}>now</span>()
        {"\n"});
        {"\n"}
        <span className={s.k}>create index on</span> requests (status, created_at);
      </>
    ),
  },
];

const NODES = ["API", "Queue", "Workers", "Models", "CRM", "Postgres"] as const;
type Node = (typeof NODES)[number];
type Kind = "ok" | "info" | "warn" | "err";
type Line = { id: number; t: number; tag: string; text: string; end: string; kind: Kind };
type Job = { id: number; stage: number; attempt: number; at: number };
type Sim = { now: number; uid: number; seq: number; lines: Line[]; jobs: Job[]; crmDown: boolean; lit: Node | null; n: number; script: number };

const TICK = 300;
const MAX_LINES = 6;
const COMPANIES = ["Bellweir Logistics", "Dellwyn Dental Group", "Brennick Supply Co.", "Brindlecove Health", "Tolliver Cafe Group", "Fennimore Labs"];
const LAT = [31, 27, 44, 29, 36, 33, 25, 40];

/** The story the reduced-motion view and first paint show, already played. */
const SNAPSHOT: Line[] = [
  { id: 1, t: 2100, tag: "POST", text: "/api/requests · Dellwyn Dental Group", end: "202 · 27 ms", kind: "ok" },
  { id: 2, t: 3300, tag: "CRM", text: "#1043 upsert deal", end: "503 · retry 2 of 5 in 1 s", kind: "warn" },
  { id: 3, t: 4500, tag: "CRM", text: "#1043 upsert deal", end: "503 · retry 3 of 5 in 2 s", kind: "warn" },
  { id: 4, t: 5100, tag: "POST", text: "/api/requests · same Idempotency-Key", end: "200 · replayed, no new row", kind: "info" },
  { id: 5, t: 6900, tag: "CRM", text: "#1043 upsert deal · attempt 3", end: "201", kind: "ok" },
  { id: 6, t: 7500, tag: "DB", text: "#1043 status routed", end: "done", kind: "ok" },
];

const clock = (ms: number) => {
  const sec = 9 * 3600 + 41 * 60 + Math.floor(ms / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(sec / 3600))}:${p(Math.floor(sec / 60) % 60)}:${p(sec % 60)}`;
};

/* Autoplay: a short loop of ordinary traffic, an outage, a duplicate, a recovery. */
const SCRIPT: [number, "send" | "dup" | "down" | "up"][] = [
  [300, "send"],
  [2700, "send"],
  [5400, "down"],
  [5700, "send"],
  [8100, "dup"],
  [9900, "send"],
  [12600, "up"],
  [16500, "send"],
];
const LOOP = 19000;

function log(m: Sim, tag: string, text: string, end: string, kind: Kind, lit: Node) {
  m.uid += 1;
  m.lines = [...m.lines, { id: m.uid, t: m.now, tag, text, end, kind }].slice(-MAX_LINES);
  m.lit = lit;
}
function send(m: Sim) {
  m.seq += 1;
  m.n += 1;
  log(m, "POST", `/api/requests · ${COMPANIES[m.n % COMPANIES.length]}`, `202 · ${LAT[m.n % LAT.length]} ms`, "ok", "API");
  m.jobs = [...m.jobs, { id: m.seq, stage: 0, attempt: 1, at: m.now + TICK * 2 }];
}
function dup(m: Sim) {
  log(m, "POST", "/api/requests · same Idempotency-Key", "200 · replayed, no new row", "info", "API");
}
function setCrm(m: Sim, down: boolean) {
  if (m.crmDown === down) return;
  m.crmDown = down;
  log(m, "CRM", down ? "health check failing" : "health check passing", down ? "503" : "200", down ? "err" : "ok", "CRM");
}
/** One tick: the first job that is due moves one stage, so the trace stays readable. */
function step(m: Sim) {
  m.now += TICK;
  const j = m.jobs.find((x) => m.now >= x.at);
  if (!j) return;
  const next = { ...j, at: m.now + TICK * 2 };
  if (j.stage === 0) {
    log(m, "QUEUE", `enqueue qualify #${j.id}`, `${m.jobs.filter((x) => x.stage < 2).length} waiting`, "info", "Queue");
    next.stage = 1;
  } else if (j.stage === 1) {
    log(m, "WORK", `qualify #${j.id} picked up`, "attempt 1", "info", "Workers");
    next.stage = 2;
  } else if (j.stage === 2) {
    log(m, "MODEL", `#${j.id} score fit`, "ok", "info", "Models");
    next.stage = 3;
  } else if (j.stage === 3 && m.crmDown) {
    next.attempt = j.attempt + 1;
    if (next.attempt > 5) {
      log(m, "DLQ", `#${j.id} moved to qualify.failed`, "owner alerted", "err", "Queue");
      next.stage = 9;
    } else {
      const wait = 2 ** (next.attempt - 2);
      log(m, "CRM", `#${j.id} upsert deal`, `503 · retry ${next.attempt} of 5 in ${wait} s`, "warn", "CRM");
      next.at = m.now + wait * 1000;
    }
  } else if (j.stage === 3) {
    log(m, "CRM", `#${j.id} upsert deal${j.attempt > 1 ? ` · attempt ${j.attempt}` : ""}`, "201", "ok", "CRM");
    next.stage = 4;
  } else {
    log(m, "DB", `#${j.id} status routed`, "done", "ok", "Postgres");
    next.stage = 9;
  }
  m.jobs = m.jobs.map((x) => (x === j ? next : x)).filter((x) => x.stage < 9);
}

type View = { lines: Line[]; jobs: Job[]; crmDown: boolean; lit: Node | null };
const view = (m: Sim): View => ({ lines: m.lines, jobs: m.jobs, crmDown: m.crmDown, lit: m.lit });
// The loop picks up after the snapshot, so the log is never empty and its clock runs on.
const fresh = (): Sim => ({ now: 8100, uid: 100, seq: 1043, lines: SNAPSHOT, jobs: [], crmDown: false, lit: "Postgres", n: 0, script: 0 });

export function BackEndPanel() {
  const [file, setFile] = useState(0);
  const sim = useRef<Sim>(null);
  const [v, setV] = useState<View>(() => view(fresh()));
  const [live, setLive] = useState(false);
  const [auto, setAuto] = useState(true);
  const [said, setSaid] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const motion = useRef(true);

  const get = useCallback(() => (sim.current ??= fresh()), []);

  useEffect(() => {
    motion.current = !prefersReducedMotion();
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting) setLive(true);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!live) return;
    const m = get();
    const id = setInterval(() => {
      if (!visible.current) return;
      const runScript = auto && motion.current;
      if (!runScript && m.jobs.length === 0) return;
      if (runScript) {
        const to = m.script + TICK;
        for (const [at, act] of SCRIPT) {
          if (at >= m.script && at < to) {
            if (act === "send") send(m);
            else if (act === "dup") dup(m);
            else setCrm(m, act === "down");
          }
        }
        m.script = to >= LOOP ? 0 : to;
      }
      step(m);
      setV(view(m));
    }, TICK);
    return () => clearInterval(id);
  }, [live, auto, get]);

  // A visitor's click takes over from the autoplay loop.
  const take = (fn: (m: Sim) => void, msg: string) => {
    const m = get();
    setAuto(false);
    fn(m);
    setSaid(msg);
    setV(view(m));
  };

  const depth = v.jobs.filter((j) => j.stage < 2).length;
  const retrying = v.jobs.filter((j) => j.stage === 3 && j.attempt > 1).length;
  const sub: Record<Node, string> = {
    API: "ready",
    Queue: `${depth} waiting`,
    Workers: retrying ? `${retrying} retrying` : `${v.jobs.filter((j) => j.stage >= 2).length} running`,
    Models: "ok",
    CRM: v.crmDown ? (retrying ? `503 · ${retrying} held` : "503") : "ok",
    Postgres: "ok",
  };

  return (
    <div className={s.panel} ref={root}>
      <div className={s.code}>
        <div className={s.tabs} role="tablist" aria-label="Example files">
          {FILES.map((f, i) => (
            <button key={f.name} type="button" role="tab" aria-selected={i === file} data-on={i === file || undefined} onClick={() => setFile(i)}>
              {f.name}
            </button>
          ))}
        </div>
        <pre key={file} className={s.pre} role="tabpanel" aria-label={FILES[file].name} tabIndex={0}>
          <code>{FILES[file].code}</code>
        </pre>
      </div>

      <div className={s.ops}>
        <div className={s.arch} aria-hidden="true">
          {NODES.map((x) => (
            <span key={x} data-lit={v.lit === x || undefined} data-err={(x === "CRM" && v.crmDown) || undefined}>
              {x}
              <small>{sub[x]}</small>
              {x === "CRM" && retrying > 0 && (
                <b className={s.held}>
                  {Array.from({ length: Math.min(retrying, 4) }, (_, i) => (
                    <i key={i} />
                  ))}
                </b>
              )}
            </span>
          ))}
        </div>
        <ol className={s.trace} aria-hidden="true">
          {v.lines.map((l, i) => (
            <li key={l.id} data-kind={l.kind} style={{ "--k": v.lines.length - 1 - i } as CSSProperties}>
              <time>{clock(l.t)}</time>
              <b>{l.tag}</b>
              <span>{l.text}</span>
              <em>{l.end}</em>
            </li>
          ))}
        </ol>
        <div className={s.controls}>
          <button type="button" onClick={() => take(send, "Request sent. It is queued and will be routed.")}>
            Send a request
          </button>
          <button type="button" onClick={() => take(dup, "Same request sent again. Replayed from the first response, no new row.")}>
            Send it twice
          </button>
          <button
            type="button"
            aria-pressed={v.crmDown}
            data-down={v.crmDown || undefined}
            onClick={() =>
              take(
                (m) => setCrm(m, !m.crmDown),
                v.crmDown ? "CRM is back. Waiting jobs retry and drain." : "CRM is down. Jobs that reach it retry with backoff.",
              )
            }
          >
            {v.crmDown ? "Bring the CRM back" : "Take the CRM down"}
          </button>
          {!auto && (
            <button type="button" className={s.resume} onClick={() => setAuto(true)}>
              Resume the loop
            </button>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {said}
        </p>
      </div>
    </div>
  );
}
