"use client";

import type { CSSProperties, ReactNode } from "react";
import { useLive } from "../live/hooks";
import { Transport, Synthetic } from "../live/Controls";
import { useScrub, win, smooth } from "../transform/useScrub";
import { latency, queue, BUDGET, spent, path, clockText } from "./series";
import s from "./tuesday.module.css";

/*
 * Production, not demos: an operations console for a fictional production
 * agent system (Brindlemoor's support agents) on a Tuesday afternoon. Each
 * beat is one real-feeling event; the health signals react, and the panel an
 * event touched is marked with the event's number, so cause and effect can be
 * followed. The still state is the afternoon summarised.
 */

const BEATS = [
  { id: "normal", dur: 2.8 },
  { id: "timeout", dur: 5.4 },
  { id: "webhook", dur: 4.0 },
  { id: "scope", dur: 4.0 },
  { id: "refund", dur: 4.8 },
  { id: "evals", dur: 5.2 },
  { id: "verify", dur: 4.0 },
  { id: "summary", dur: 4.0 },
] as const;
const NAMES = ["Steady", "Provider timeout", "Malformed webhook", "Permission boundary", "Refund over limit", "Eval suite", "Independent check", "The afternoon"];
/** Clock (minutes after 14:00) at the start of each beat, plus the end. */
const CLOCK = [0, 7, 19, 31, 46, 72, 100, 120, 120];
/** Minutes each event takes on the clock. It plays over the first ACT of its beat; the rest fast-forwards to the next. */
const SPAN = [7, 6, 1, 1, 5, 19, 1, 0];
const ACT = 0.86;
const clockAt = (i: number, p: number) => {
  const a = CLOCK[i], b = CLOCK[i + 1], sp = SPAN[i];
  if (i === 0) return a + (b - a) * p;
  return p < ACT ? a + (p / ACT) * sp : a + sp + ((p - ACT) / (1 - ACT)) * (b - a - sp);
};

type Sig = "lat" | "queue" | "budget" | "guards" | "release";
type Ev = { n: number; beat: number; at: number; title: string; done: string; glyph: "fail" | "block" | "person" | "pass"; links: Partial<Record<Sig, string>> };
const EVENTS: Ev[] = [
  { n: 1, beat: 1, at: 7, glyph: "fail", title: "Primary model provider timing out", done: "Retried twice with backoff, then served by the fallback provider.", links: { lat: "Spike", queue: "Backlog", budget: "One slice spent" } },
  { n: 2, beat: 2, at: 19, glyph: "block", title: "Order webhook failed schema validation", done: "Rejected and quarantined for replay. Nothing downstream ran.", links: { guards: "Quarantined", budget: "Unchanged" } },
  { n: 3, beat: 3, at: 31, glyph: "block", title: "Agent tried to write outside its scope", done: "Denied by policy, logged, handed to the billing team.", links: { guards: "Blocked" } },
  { n: 4, beat: 4, at: 46, glyph: "person", title: "Refund of $640 is over the $250 limit", done: "Routed to Ines Calloway, who approved it at 14:50.", links: { guards: "Waiting on a person" } },
  { n: 5, beat: 5, at: 72, glyph: "fail", title: "Prompt v14 failed 3 of 120 eval cases", done: "Release blocked. Fixed in v15, all 120 pass, released.", links: { release: "v14 held", lat: "Unchanged", budget: "Unchanged" } },
  { n: 6, beat: 6, at: 100, glyph: "pass", title: "Independent verifier checked run 4821", done: "Amount, policy, approval and customer all confirmed.", links: { guards: "Verified" } },
];

const v = (o: Record<string, string | number>) => o as CSSProperties;
const INTENTS = ["Where is my order?", "Change delivery address", "Return a damaged item", "Invoice copy", "Cancel a subscription", "Size exchange", "Warranty question"];
const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
/** SVG numbers are rounded so the server and client render identical attributes. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function Glyph({ g }: { g: Ev["glyph"] | "ok" }) {
  const d = g === "fail" ? "M5 5l6 6M11 5l-6 6" : g === "block" ? "M4 8h8" : g === "person" ? "M8 7.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4M4 13c.4-2.3 2-3.6 4-3.6s3.6 1.3 4 3.6" : "M4.5 8.3 7 10.7l4.5-5";
  return (
    <svg viewBox="0 0 16 16" className={s.glyph} data-g={g} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Mark({ n, on }: { n: number; on?: boolean }) {
  return <span className={s.mark} data-on={on || undefined}>{n}</span>;
}

/* ---- Signals ------------------------------------------------------------ */
function Panel({ id, title, value, link, n, children }: { id: Sig; title: ReactNode; value: ReactNode; link?: string; n?: number; children: ReactNode }) {
  // n is the active event's number; the tag says what it did to this signal.
  return (
    <div className={s.sig} data-sig={id} data-linked={link ? "" : undefined}>
      <div className={s.sigHead}>
        <span>{title}</span>
        <b>{value}</b>
      </div>
      {children}
      {link ? (
        <span className={s.sigLink}>
          {n ? <Mark n={n} on /> : null}
          {link}
        </span>
      ) : null}
    </div>
  );
}

/* ---- Event detail visuals ----------------------------------------------- */
function Timeout({ p }: { p: number }) {
  const rows = [
    { l: "Attempt 1 · provider A", a: 0.04, b: 0.26, len: 10, res: "Timed out after 10 s", st: "fail" },
    { l: "Back off", a: 0.27, b: 0.31, len: 1, res: "Wait 1 s", st: "wait" },
    { l: "Attempt 2 · provider A", a: 0.32, b: 0.52, len: 10, res: "Timed out after 10 s", st: "fail" },
    { l: "Back off", a: 0.53, b: 0.58, len: 2, res: "Wait 2 s", st: "wait" },
    { l: "Attempt 3 · provider B", a: 0.62, b: 0.72, len: 1.8, res: "Answered in 1.8 s", st: "ok" },
  ];
  let x0 = 0;
  const open = p >= 0.58;
  return (
    <div className={s.dBody}>
      <div className={s.route}>
        <span className={s.node}>support-agent</span>
        <span className={s.wire} data-st={open ? "off" : p > 0.04 ? "fail" : "ok"} />
        <span className={s.node} data-st={open ? "off" : p > 0.2 ? "fail" : "ok"}>Provider A <small>{open ? "circuit open" : p > 0.2 ? "timing out" : "primary"}</small></span>
        <span className={s.wire} data-st={p > 0.62 ? "ok" : "idle"} />
        <span className={s.node} data-st={p > 0.62 ? "ok" : "idle"}>Provider B <small>{p > 0.62 ? "serving" : "standby"}</small></span>
      </div>
      <div className={s.wf}>
        <p className={s.wfHead}><span>conv 8812 · one reply</span><span className={s.wfScale}><i>0 s</i><i>25 s</i></span></p>
        {rows.map((r, k) => {
          const g = smooth(win(p, r.a, r.b));
          const left = x0;
          x0 += r.len;
          return (
            <div key={k} className={s.wfRow} data-st={r.st} style={v({ opacity: p >= r.a ? 1 : 0.28 })}>
              <span className={s.wfL}>{r.l}</span>
              <span className={s.wfTrack}>
                <i style={v({ left: pct(left / 25), width: pct((r.len / 25) * g) })} />
              </span>
              <span className={s.wfR} style={v({ opacity: g >= 1 ? 1 : 0 })}>{r.res}</span>
            </div>
          );
        })}
      </div>
      <p className={s.dFoot} style={v({ opacity: smooth(win(p, 0.76, 0.86)) })}>
        The customer saw a typing indicator for 25 seconds, not an error. Provider A is probed every five minutes and takes traffic back when it answers.
      </p>
    </div>
  );
}

const PAYLOAD: [string, string?][] = [
  ["POST /hooks/orders"],
  ["{"],
  ['  "event": "order.updated",'],
  ['  "order_id": null,', "required"],
  ['  "amount": "forty-two",', "must be a number"],
  ['  "currency": "USD"'],
  ["}"],
];
function Webhook({ p }: { p: number }) {
  const checks: [string, boolean, number][] = [["Signature is valid", true, 0.18], ["Event type is known", true, 0.28], ["order_id is present", false, 0.38], ["amount is a number", false, 0.48]];
  const rej = smooth(win(p, 0.58, 0.66));
  return (
    <div className={`${s.dBody} ${s.split}`}>
      <pre className={s.code} aria-label="Incoming payload">
        {PAYLOAD.map(([line, err], k) => (
          <span key={k} className={s.codeLine} data-err={err && p > (k === 3 ? 0.38 : 0.48) ? "" : undefined}>
            {line}
            {err ? <em>{err}</em> : null}
          </span>
        ))}
      </pre>
      <div className={s.checks}>
        {checks.map(([l, ok, at]) => (
          <p key={l} className={s.check} data-st={p > at ? (ok ? "ok" : "fail") : "idle"}>
            <Glyph g={p > at ? (ok ? "pass" : "fail") : "block"} />
            {l}
          </p>
        ))}
        <p className={s.verdict} data-st="fail" style={v({ opacity: rej })}>Rejected with 422 · moved to quarantine</p>
        <div className={s.tray} style={v({ opacity: smooth(win(p, 0.66, 0.76)) })}>
          <span>Quarantine</span>
          <b>1 held for replay</b>
        </div>
        <p className={s.dFootIn} style={v({ opacity: smooth(win(p, 0.76, 0.86)) })}>Nothing downstream ran: no refund, no email, no CRM write.</p>
      </div>
    </div>
  );
}

function Scope({ p }: { p: number }) {
  const go = smooth(win(p, 0.2, 0.42));
  const hit = p > 0.42;
  return (
    <div className={s.dBody}>
      <p className={s.ask} style={v({ opacity: smooth(win(p, 0.02, 0.12)) })}>
        Customer: <q>Can you change the billing address on my account?</q>
      </p>
      <div className={s.fence}>
        <div className={s.zone}>
          <span className={s.zoneL}>Granted to support-agent</span>
          <span className={s.agent}>support-agent</span>
          <ul className={s.scopes}>
            <li>tickets · read, write</li>
            <li>orders · read</li>
            <li>help articles · read</li>
          </ul>
        </div>
        <div className={s.probe} data-hit={hit || undefined}>
          <span className={s.probeLine} style={v({ transform: `scaleX(${go})` })} />
          <span className={s.probeHead} style={v({ left: pct(Math.min(go * 0.86, 0.5)) })}>billing.customers.write</span>
          <span className={s.wall} data-hit={hit || undefined}>
            <Glyph g="fail" />
          </span>
        </div>
        <div className={s.outside}>
          <span>billing.customers</span>
          <small>not granted</small>
        </div>
      </div>
      <div className={s.steps}>
        <p data-st="fail" style={v({ opacity: smooth(win(p, 0.44, 0.52)) })}><Glyph g="fail" />Denied by policy · 403 outside scope</p>
        <p data-st="idle" style={v({ opacity: smooth(win(p, 0.56, 0.64)) })}><Glyph g="block" />Logged to the audit trail and flagged for review</p>
        <p data-st="ok" style={v({ opacity: smooth(win(p, 0.68, 0.76)) })}><Glyph g="pass" />Agent replied and handed the request to the billing team</p>
      </div>
    </div>
  );
}

function Refund({ p }: { p: number }) {
  const grow = smooth(win(p, 0.04, 0.26));
  const amt = 640 * grow;
  const wait = win(p, 0.36, 0.66);
  const ok = p >= 0.66;
  const secs = Math.round(232 * wait);
  return (
    <div className={s.dBody}>
      <p className={s.rfHead}>
        <span>Refund · order 55120 · damaged in transit</span>
        <b>${amt.toFixed(0)}</b>
      </p>
      <div className={s.scale}>
        <span className={s.scaleFill} style={v({ width: pct(Math.min(amt, 250) / 800) })} />
        <span className={s.scaleOver} style={v({ left: pct(250 / 800), width: pct(Math.max(0, amt - 250) / 800) })} />
        <span className={s.limit} style={v({ left: pct(250 / 800) })}><i />Automatic limit $250</span>
      </div>
      <div className={s.person} data-st={ok ? "ok" : p > 0.3 ? "wait" : "idle"} style={v({ opacity: smooth(win(p, 0.28, 0.36)) })}>
        <span className={s.av}>IC</span>
        <span className={s.pWho}>
          <b>Ines Calloway</b>
          <small>Support lead · on rota</small>
        </span>
        <span className={s.pState}>
          {ok ? <><Glyph g="pass" />Approved 14:50</> : <>Waiting on a person · {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</>}
        </span>
      </div>
      <p className={s.quote} style={v({ opacity: smooth(win(p, 0.66, 0.74)) })}>
        <q>Photos confirm the damage. Approve the full amount.</q>
      </p>
      <p className={s.dFoot} style={v({ opacity: smooth(win(p, 0.78, 0.88)) })}>
        Refund issued and the customer emailed. Under the limit, the agent would have issued it alone; over it, a person decides.
      </p>
    </div>
  );
}

const BAD = new Set([37, 81, 102]);
function Evals({ p }: { p: number }) {
  const run1 = win(p, 0.06, 0.4);
  const run2 = win(p, 0.6, 0.84);
  const second = p >= 0.56;
  const filled = Math.floor((second ? run2 : run1) * 120);
  const blocked = p >= 0.42 && !second;
  return (
    <div className={s.dBody}>
      <p className={s.evHead}>
        <span className={s.ver} data-st={second ? (run2 >= 1 ? "ok" : "idle") : blocked ? "fail" : "idle"}>{second ? "Prompt v15" : "Prompt v14"}</span>
        <span>{second ? "refund replies, window fixed" : "shorter refund replies"}</span>
        <span className={s.evCount}>{second ? (run2 >= 1 ? "120 of 120 pass" : `${filled} of 120`) : run1 >= 1 ? "117 of 120 pass" : `${filled} of 120`}</span>
      </p>
      <div className={s.grid} aria-hidden="true">
        {Array.from({ length: 120 }, (_, k) => {
          const st = k >= filled ? "idle" : !second && BAD.has(k) ? "fail" : "ok";
          return <i key={k} data-st={st} />;
        })}
      </div>
      <div className={s.evOut}>
        {second ? (
          <p data-st="ok" style={v({ opacity: smooth(win(p, 0.85, 0.92)) })}><Glyph g="pass" />Released 15:31 · production was never touched by v14</p>
        ) : (
          <>
            <p data-st="fail" style={v({ opacity: smooth(win(p, 0.42, 0.48)) })}><Glyph g="fail" />Release blocked: 3 regressions</p>
            <p className={s.evCase} style={v({ opacity: smooth(win(p, 0.46, 0.52)) })}>Refund window: replied <q>14 days</q>, policy says 30</p>
          </>
        )}
      </div>
    </div>
  );
}

function Verify({ p }: { p: number }) {
  const trace = ["classify", "look up order", "check policy", "approval on file", "issue refund", "reply"];
  const checks: [string, number][] = [["Amount matches the ledger: $640.00", 0.3], ["Within policy, approval on file from Ines Calloway", 0.42], ["Customer and order belong together", 0.54], ["Reply cites the refund policy correctly", 0.66]];
  return (
    <div className={s.dBody}>
      <p className={s.vfHead}>Run 4821 · refund, order 55120 · completed 14:51</p>
      <div className={s.trace}>
        {trace.map((x, k) => (
          <span key={x} style={v({ opacity: smooth(win(p, 0.02 + k * 0.03, 0.08 + k * 0.03)) })}>{x}</span>
        ))}
      </div>
      <div className={s.verifier}>
        <p className={s.vfL}>Independent verifier · separate model and rules, no shared context</p>
        {checks.map(([l, at]) => (
          <p key={l} className={s.check} data-st={p > at ? "ok" : "idle"}>
            <Glyph g={p > at ? "pass" : "block"} />
            {l}
          </p>
        ))}
        <p className={s.seal} style={v({ opacity: smooth(win(p, 0.74, 0.82)) })}><Glyph g="pass" />Verified · filed to the audit log</p>
      </div>
    </div>
  );
}

function Summary() {
  return (
    <div className={s.dBody}>
      <p className={s.sumH}>Tuesday, 14:00 to 16:00</p>
      <ul className={s.sum}>
        {EVENTS.map((e) => (
          <li key={e.n}>
            <Mark n={e.n} />
            <span className={s.sumT}>{clockText(e.at)}</span>
            <span>{e.done}</span>
          </li>
        ))}
      </ul>
      <p className={s.sumOut}><Glyph g="pass" />No customer saw an error. One decision went to a person. Every signal is back to normal.</p>
    </div>
  );
}

/* ---- Charts: real axes over the rolling window --------------------------- */
const CW = 600;
const LH = 132, LPAD = 8, LMAX = 5;
const QH = 132, QMAX = 64;
const yL = (val: number) => LH - LPAD - (Math.min(LMAX, val) / LMAX) * (LH - LPAD * 2);
const xTicks = (from: number, sp: number) => {
  const st = sp <= 36 ? 5 : sp <= 75 ? 10 : 15;
  const out: number[] = [];
  for (let t = Math.ceil(from / st - 1e-6) * st; t <= from + sp + 0.001; t += st) out.push(t);
  return out;
};
/** What the chart callout says: what happened, then what the system did. */
const NOTE: Record<number, [string, string]> = {
  1: ["Provider A timing out", "Retried twice, failed over to B"],
  2: ["Malformed order webhook", "Rejected 422, quarantined"],
  3: ["Write outside its scope", "Denied by policy, handed on"],
  4: ["Refund $640, limit $250", "Paused for a person"],
  5: ["Prompt v14 fails 3 evals", "Release held until v15 passes"],
  6: ["Run 4821 completed", "Checked by a separate verifier"],
};
/** Health over the afternoon, for the incident timeline (minutes after 14:00). */
const BANDS: { a: number; b: number; st: "fail" | "wait" | "person" | "held"; l: string }[] = [
  { a: 7, b: 11, st: "fail", l: "Degraded" },
  { a: 11, b: 13.5, st: "wait", l: "Recovering" },
  { a: 46.6, b: 50, st: "person", l: "Waiting on a person" },
  { a: 81.3, b: 91, st: "held", l: "v14 held" },
];

export function Tuesday() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const tl = useScrub(BEATS, { active, reduced, hold: 4 });
  const { i, p } = tl;
  const m = clockAt(i, p);
  const ev = EVENTS.find((e) => e.beat === i);
  const links = ev ? ev.links : {};
  const lat = latency(m);
  const q = queue(m);
  const sp = spent(m);
  const quarantined = i > 2 || (i === 2 && p >= 0.62) ? 1 : 0;
  const blocked = i > 3 || (i === 3 && p >= 0.44) ? 1 : 0;
  const waiting = i === 4 && p > 0.3 && p < 0.66 ? 1 : 0;
  const verified = i > 6 || (i === 6 && p >= 0.74) ? "All" : i === 6 ? "Checking" : "All";
  const version = i < 5 || (i === 5 && p < ACT) ? "v13" : "v15";
  const held = i === 5 && p >= 0.42 && p < ACT;
  const status = m >= 7 && m < 11 ? "Degraded" : m >= 11 && m < 13.5 ? "Recovering" : waiting ? <>Healthy · 1 waiting<span className={s.wide}> on a person</span></> : "Healthy";
  const statusSt = m >= 7 && m < 11 ? "fail" : m >= 11 && m < 13.5 ? "wait" : "ok";

  /* Charts roll over the last half hour; the summary zooms out to the whole afternoon. */
  const span = i === 7 ? 30 + 90 * smooth(win(p, 0.05, 0.45)) : 30;
  const from = i === 7 ? Math.max(0, 120 - span) : Math.max(0, m - span);
  const X = (mm: number) => ((mm - from) / span) * CW;
  const P = (mm: number) => pct(Math.max(0, Math.min(1, (mm - from) / span)));
  const curX = X(m);
  const latD = path(latency, from, span, m, CW, LH, LMAX, LPAD);
  const startX = X(Math.floor(from / (span > 60 ? 1 : 0.5)) * (span > 60 ? 1 : 0.5));
  const bw = span / 40;
  const bars = Array.from({ length: 41 }, (_, k) => {
    const mm = Math.floor(from / bw) * bw + k * bw;
    return { x: X(mm), v: mm <= m + 0.001 ? queue(mm) : -1 };
  });
  const ticks = xTicks(from, span);
  const marks = EVENTS.filter((e) => e.at <= m + 0.001 && e.at >= from - 0.5);
  const note = ev && ev.at <= m + 0.001 ? NOTE[ev.n] : null;
  const noteX = ev ? Math.max(0, (ev.at - from) / span) : 0;
  const acted = ev ? p > 0.62 : false;
  const overlay = (sig: Sig, flags?: boolean) => (
    <span className={s.marks} aria-hidden="true">
      {marks.map((e) => (
        <span key={e.n} className={s.mk} data-on={e.beat === i || undefined} data-g={e.glyph} data-hit={e.links[sig] && e.links[sig] !== "Unchanged" ? "" : undefined} style={v({ left: pct(Math.max(0, X(e.at)) / CW), width: pct(Math.max(SPAN[e.beat], span / 60) / span) })}>
          {flags ? <b>{e.n}</b> : null}
        </span>
      ))}
    </span>
  );
  const feed = Array.from({ length: 5 }, (_, k) => {
    const id = 8790 + Math.floor(m * 1.7) - k;
    return { id, intent: INTENTS[((id % INTENTS.length) + INTENTS.length) % INTENTS.length], t: (0.62 + ((id * 37) % 40) / 100).toFixed(1), age: (m * 1.7) % 1 };
  });

  return (
    <div ref={ref} className={s.root} data-active={active || undefined} data-beat={i}>
      <div className={s.sr}>
        <h3>A Tuesday afternoon in production, played as a sequence</h3>
        <p>
          An operations console for a fictional support-agent system. A model provider times out and the system retries with backoff, then falls back to a second provider; a malformed webhook is rejected and quarantined; an agent is blocked from writing outside its permissions; a refund over the limit is approved by a named person; an evaluation suite blocks a prompt change that regressed; an independent verifier confirms a completed run; and every health signal returns to normal. Use the step controls or the event list to move through it.
        </p>
      </div>

      <div className={s.console} aria-hidden="true">
        <div className={s.top}>
          <span className={s.brand}><i />Brindlemoor <span>Ops</span></span>
          <span className={s.crumb}>support agents <i>/</i> <b>overview</b></span>
          <span className={s.env}>production</span>
          <span className={s.verB} data-linked={links.release ? "" : undefined} data-held={held || undefined}>
            prompt {version}{held ? <span className={s.wide}> · v14 held</span> : ""}
          </span>
          <span className={s.status} data-st={statusSt}><i />{status}</span>
          <span className={s.clock}><small>Tue</small> {clockText(m)}</span>
        </div>

        <div className={s.obs}>
          <div className={s.charts}>
            <Panel id="lat" title={<>Reply time<span className={s.wide}>, slowest 1 in 20</span></>} value={`${lat.toFixed(1)} s`} link={links.lat} n={ev?.n}>
              <span className={s.plot} data-h="lat">
                <span className={s.yAx}>
                  {[0, 1, 2, 3, 4].map((t) => (
                    <i key={t} data-slo={t === 2 || undefined} style={v({ top: pct(yL(t) / LH) })}>{t === 0 ? "0" : `${t} s`}</i>
                  ))}
                </span>
                <span className={s.area0}>
                  <svg className={s.chart} viewBox={`0 0 ${CW} ${LH}`} preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="tue-lat-fill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="#8fd3ff" stopOpacity="0.32" />
                        <stop offset="1" stopColor="#8fd3ff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[0, 1, 2, 3, 4].map((t) => (
                      <line key={t} x1="0" x2={CW} y1={r2(yL(t))} y2={r2(yL(t))} className={t === 2 ? s.slo : s.gridL} />
                    ))}
                    {ticks.map((t) => <line key={`x${t}`} x1={r2(X(t))} x2={r2(X(t))} y1="0" y2={LH} className={s.gridL} />)}
                    <rect x="0" width={CW} y="0" height={r2(yL(2))} className={s.over} />
                    {latD ? <path d={`${latD}L${r2(curX)} ${LH}L${r2(startX)} ${LH}Z`} fill="url(#tue-lat-fill)" /> : null}
                    {latD ? <path d={latD} className={s.line} data-st={statusSt} /> : null}
                    <line x1={r2(curX)} x2={r2(curX)} y1="0" y2={LH} className={s.cursor} />
                    {i < 7 ? <circle cx={r2(curX)} cy={r2(yL(lat))} r="3.4" className={s.dot} data-st={statusSt} /> : null}
                  </svg>
                  {overlay("lat", true)}
                  <span className={s.sloL} style={v({ top: pct(yL(2) / LH) })}>target 2 s</span>
                  {note && i < 7 ? (
                    <span className={s.note} data-g={ev?.glyph} data-flip={noteX > 0.55 || undefined} style={v({ left: pct(noteX) })}>
                      <b><Mark n={ev!.n} on />{note[0]}</b>
                      <span data-on={acted || undefined}><i>→</i>{acted ? note[1] : "Handling…"}</span>
                    </span>
                  ) : null}
                </span>
              </span>
              <span className={s.xAx}>
                {ticks.map((t) => (
                  <i key={t} style={v({ left: P(t) })} data-edge={(t - from) / span > 0.96 || (t - from) / span < 0.03 || undefined}>{clockText(t)}</i>
                ))}
              </span>
            </Panel>
            <Panel id="queue" title="Conversations waiting" value={Math.round(q)} link={links.queue} n={ev?.n}>
              <span className={s.plot} data-h="queue">
                <span className={s.yAx}>
                  {[0, 32, 64].map((t) => (
                    <i key={t} style={v({ top: pct((QH - 2 - (t / QMAX) * (QH - 6)) / QH) })}>{t}</i>
                  ))}
                </span>
                <span className={s.area0}>
                  <svg className={s.chart} viewBox={`0 0 ${CW} ${QH}`} preserveAspectRatio="none">
                    {[0, 32, 64].map((t) => (
                      <line key={t} x1="0" x2={CW} y1={r2(QH - 2 - (t / QMAX) * (QH - 6))} y2={r2(QH - 2 - (t / QMAX) * (QH - 6))} className={s.gridL} />
                    ))}
                    {ticks.map((t) => <line key={`x${t}`} x1={r2(X(t))} x2={r2(X(t))} y1="0" y2={QH} className={s.gridL} />)}
                    {bars.map((b, k) => (b.v < 0 ? null : (
                      <rect key={k} x={r2(b.x + 1)} width={r2(CW / 41 - 3)} y={r2(QH - 2 - (Math.min(QMAX, b.v) / QMAX) * (QH - 6))} height={r2((Math.min(QMAX, b.v) / QMAX) * (QH - 6))} className={s.qbar} data-hot={b.v > 30 || undefined} />
                    )))}
                    <line x1={r2(curX)} x2={r2(curX)} y1="0" y2={QH} className={s.cursor} />
                  </svg>
                  {overlay("queue")}
                </span>
              </span>
              <span className={s.xAx}>
                {ticks.map((t) => (
                  <i key={t} style={v({ left: P(t) })} data-edge={(t - from) / span > 0.96 || (t - from) / span < 0.03 || undefined}>{clockText(t)}</i>
                ))}
              </span>
            </Panel>
          </div>

          <div className={s.side}>
            <Panel id="budget" title="Error budget, this month" value="Most remains" link={links.budget} n={ev?.n}>
              <div className={s.cells}>
                {Array.from({ length: BUDGET }, (_, k) => (
                  <i key={k} data-st={k < 5 ? "spent" : k < sp ? "burn" : "ok"} />
                ))}
              </div>
              <span className={s.cellsL}><i data-st="ok" />left <i data-st="spent" />spent earlier <i data-st="burn" />today</span>
            </Panel>
            <Panel id="guards" title="Controls" value="" link={links.guards} n={ev?.n}>
              <ul className={s.guards}>
                <li data-on={quarantined || undefined}><span>Quarantined</span><b>{quarantined}</b></li>
                <li data-on={blocked || undefined}><span>Blocked by policy</span><b>{blocked}</b></li>
                <li data-on={waiting || undefined} data-wait={waiting || undefined}><span>Waiting on a person</span><b>{waiting}</b></li>
                <li data-on={(i === 6 && verified === "All") || undefined}><span>Runs verified</span><b>{verified}</b></li>
              </ul>
            </Panel>
          </div>
        </div>

        <div className={s.inc}>
          <p className={s.incHead}>
            <b>Incident timeline</b>
            <span>14:00 to 16:00</span>
            <span className={s.incKey}><i data-st="fail" />degraded <i data-st="wait" />recovering <i data-st="person" />a person <i data-st="held" />held</span>
          </p>
          <div className={s.incTrack}>
            {BANDS.map((b) => (
              <span key={b.l} className={s.band} data-st={b.st} style={v({ left: pct(b.a / 120), width: pct(Math.max(0, Math.min(b.b, m) - b.a) / 120) })} />
            ))}
            <span className={s.incDone} style={v({ width: pct(Math.min(120, m) / 120) })} />
            {EVENTS.map((e) => {
              const st = e.beat < i ? "past" : e.beat === i ? "now" : "next";
              return (
                <span key={e.n} className={s.pin} data-st={st} data-g={e.glyph} style={v({ left: pct(e.at / 120) })}>
                  <b>{e.n}</b>
                </span>
              );
            })}
            <span className={s.incHead2} style={v({ left: pct(Math.min(120, m) / 120) })} />
          </div>
          <span className={s.incAx}>
            {[0, 15, 30, 45, 60, 75, 90, 105, 120].map((t) => (
              <i key={t} style={v({ left: pct(t / 120) })}>{clockText(t)}</i>
            ))}
          </span>
        </div>

        <div className={s.main}>
          <div className={s.detail} data-st={ev?.glyph ?? "ok"}>
            <header className={s.dHead}>
              {ev ? <Mark n={ev.n} on /> : <Glyph g="ok" />}
              <span className={s.dTime}>{ev ? clockText(ev.at) : clockText(m)}</span>
              <b>{ev ? ev.title : i === 0 ? "All signals normal" : "The afternoon, summarised"}</b>
            </header>
            {i === 0 ? (
              <div className={s.dBody}>
                <p className={s.calm}>Customers are answered in under a second and every signal is inside its target. This is what the system looks like most of the time.</p>
                <ul className={s.feed}>
                  {feed.map((f, k) => (
                    <li key={f.id} style={v({ opacity: k === 0 ? smooth(Math.min(1, f.age * 4)) : 1 - k * 0.14 })}>
                      <span className={s.fId}>conv {f.id}</span>
                      <span className={s.fIn}>{f.intent}</span>
                      <span className={s.fOk}><Glyph g="pass" />answered · {f.t} s</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : i === 1 ? <Timeout p={p} /> : i === 2 ? <Webhook p={p} /> : i === 3 ? <Scope p={p} /> : i === 4 ? <Refund p={p} /> : i === 5 ? <Evals p={p} /> : i === 6 ? <Verify p={p} /> : <Summary />}
          </div>

          <ol className={s.log} aria-hidden="true">
            <li className={s.logHead}><b>Event log</b><span>{EVENTS.filter((e) => e.beat <= i).length} of 6</span></li>
            {EVENTS.map((e) => {
              const st = e.beat < i ? "past" : e.beat === i ? "now" : "next";
              return (
                <li key={e.n} className={s.ev} data-st={st} data-g={e.glyph}>
                  <Mark n={e.n} on={st === "now"} />
                  <span className={s.evT}>{clockText(e.at)}</span>
                  <span className={s.evBody}>
                    {st === "next" ? <i className={s.skel} /> : <b>{e.title}</b>}
                    <small>{st === "past" || (st === "now" && p > 0.8) ? e.done : st === "now" ? "Handling…" : ""}</small>
                  </span>
                </li>
              );
            })}
            <li className={s.ev} data-st={i === 7 ? "now" : "next"} data-g="ok">
              <span className={s.mark} data-on={i === 7 || undefined}><Glyph g="pass" /></span>
              <span className={s.evT}>16:00</span>
              <span className={s.evBody}>{i === 7 ? <b>All signals normal</b> : <i className={s.skel} />}<small>{i === 7 ? "Health back inside every target." : ""}</small></span>
            </li>
          </ol>
        </div>
      </div>

      <div className={s.bar}>
        <div className={s.jump} role="group" aria-label="Jump to an event">
          {NAMES.map((nm, k) => (
            <button key={nm} type="button" className={s.jumpB} aria-pressed={k === i} data-past={k < i || undefined} onClick={() => (tl.canPlay ? tl.seek(tl.starts[k] + 0.001, true) : tl.go(k))}>
              <span className={s.jumpN}>{k === 0 ? "·" : k === 7 ? "✓" : k}</span>
              <span className={s.jumpL}>{nm}</span>
              <span className={s.jumpT}>{clockText(CLOCK[k])}</span>
            </button>
          ))}
        </div>
        <div className={s.ctrls}>
          <Transport label="Tuesday afternoon" i={i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={NAMES[i]} />
          <Synthetic>Illustrative replay · fictional company, people and data · not a live system</Synthetic>
        </div>
      </div>
    </div>
  );
}
