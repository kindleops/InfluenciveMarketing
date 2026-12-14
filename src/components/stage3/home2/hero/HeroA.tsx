"use client";

import { memo, useId, useRef, type ReactNode } from "react";
import { brand } from "@/config/brand";
import { useLive, useTimeline, ease, span, type Beat } from "../live/hooks";
import { Transport } from "../live/Controls";
import { Ctas } from "./Ctas";
import { usePointerVars } from "./pointer";
import { useStageFit } from "./heroA-fit";
import sh from "./shared.module.css";
import s from "./heroA.module.css";

/* Hero A, "The working system".
   Monumental type over a dimensional room: three slabs of optical glass in
   machined titanium rails, standing on a black chrome floor that reflects
   them. A business objective enters on the lintel, a cobalt thread carries
   it across the floor, and each pane is a different product doing its part:
   an architecture studio assembles the software (Build), an agent console
   works a real request (Automate), a demand instrument reads the result
   (Grow). The camera moves to whichever pane is working. The outcome lands
   on the lintel, verified.
   Everything renders from the timeline's (i, p), so the server render and
   the reduced-motion render are the finished frame. */

const BEATS: readonly (Beat & { label: string })[] = [
  { id: "objective", dur: 2.8, label: "Objective set" },
  { id: "build", dur: 4.6, label: "Software assembled" },
  { id: "automate", dur: 5.6, label: "Agent at work" },
  { id: "grow", dur: 4.4, label: "Demand rising" },
  { id: "outcome", dur: 3.8, label: "Outcome verified" },
];

const OBJECTIVE =
  "Answer every demo request within five minutes, qualified and booked.";

/* ------------------------------------------------ Build: Halden Studio */
const LAYERS = ["Schema", "API", "Auth", "Interface", "Tests"];
const FIELDS: [string, string][] = [
  ["id", "uuid"],
  ["company", "text"],
  ["source", "enum"],
  ["status", "enum"],
  ["owner", "→ users"],
];
const ROUTES: { m: string; p: string; lock?: boolean }[] = [
  { m: "GET", p: "/requests" },
  { m: "POST", p: "/requests" },
  { m: "PATCH", p: "/:id", lock: true },
];
const TREE = [
  '<RequestsPage route="/requests">',
  "  <Tabs items={nav} />",
  "  <RequestList query={open}>",
  "    <RequestRow company source",
  "      status={<StatusPill />} />",
  "  </RequestList>",
];
const NAV = ["Requests", "Accounts", "Calls", "Reports"];
const ROWS = [
  { co: "Lumen Freight", src: "Referral", st: "Booked" },
  { co: "Varnholt Labs", src: "Paid", st: "Booked" },
  { co: "Aldmere Supply", src: "Search", st: "Nurture" },
];

/* --------------------------------------------- Automate: intake console */
const STEPS = [
  {
    t: "Read the request",
    m: "intent: demo, high",
    plan: "classify.intent",
    d: "0.4s",
    at: [0, 5],
  },
  {
    t: "Find the account",
    m: "crm.search → 1 match",
    plan: "crm.search",
    d: "0.9s",
    at: [5, 13],
  },
  {
    t: "Check the fit",
    m: "size, region, use → fit",
    plan: "rules.fit",
    d: "1.2s",
    at: [13, 23],
  },
  {
    t: "Draft the reply",
    m: "from the sales playbook",
    plan: "playbook.draft",
    d: "3.1s",
    at: [23, 38],
  },
  {
    t: "Owner signs off",
    m: "approved by the owner",
    wait: "waiting for the owner",
    plan: "approval.owner",
    d: "2m 51s",
    at: [38, 88],
  },
  {
    t: "Book and log",
    m: "calendar.book → Thu 10:30",
    plan: "calendar.book",
    d: "1.6s",
    at: [88, 100],
  },
];
const RUN_SECONDS = 178;

/* ----------------------------------------------- Grow: demand instrument */
// Qualified requests per week, synthetic. The system goes live after week 8.
const WEEKS = [14, 16, 15, 17, 16, 18, 17, 18, 24, 31, 38, 47];
const LIVE_AT = 7;
const CHANNELS = [
  { k: "Search", from: 22, to: 41 },
  { k: "Paid", from: 14, to: 23 },
  { k: "Referral", from: 7, to: 9 },
];

const OUTCOME = [
  "Reply sent in 3 min",
  "Call booked, Thu 10:30",
  "Every step in the trace",
];

const STAGE_SPAN = 980;

const stage = (i: number, p: number, k: number) => (i > k ? 1 : i < k ? 0 : p);
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/* The floor's reflections are blurred and faint, so they follow the panes
   in steps rather than every frame: far less painting for the same read. */
const quant = (x: number, n: number) => (x >= 1 ? 1 : Math.floor(x * n) / n);

/* ---------------------------------------------------------------- panes */

const Rail = memo(function Rail({
  on,
  label,
  n,
}: {
  on: boolean;
  label: string;
  n: string;
}) {
  return (
    <div className={s.rail} data-on={on || undefined}>
      <span className={s.railN}>{n}</span>
      <span className={s.railL}>{label}</span>
      <i aria-hidden="true" />
    </div>
  );
});

/* The panes are memoised on the few values they show, so each frame only
   the pane that is working (and its reflection) renders. */
const BuildPane = memo(function BuildPane({
  bp,
  arrived,
  handled,
  count,
}: {
  bp: number;
  arrived: boolean;
  handled: boolean;
  count: number;
}) {
  const L = LAYERS.length + 1;
  const lp = (k: number) => clamp01(bp * L - k);
  const [schema, api, auth, ui, tests] = [0, 1, 2, 3, 4].map(lp);
  const live = bp >= 1;
  return (
    <div className={s.bld}>
      <div className={s.bHead}>
        <span className={s.bMark}>
          <i aria-hidden="true" />
          Studio
        </span>
        <span className={s.bUrl}>app.halden.example</span>
        <span className={s.bVer} data-live={live || undefined}>
          {live ? (
            <>
              v1.0<span className={s.vh}> live</span>
            </>
          ) : (
            `b.${Math.max(1, Math.round(bp * 40))}`
          )}
        </span>
      </div>
      <ol className={s.layers} role="list" aria-label="Build sequence">
        {LAYERS.map((l, k) => (
          <li
            key={l}
            data-done={bp > (k + 1) / L || undefined}
            data-now={(bp > k / L && bp <= (k + 1) / L && bp < 1) || undefined}
          >
            <i aria-hidden="true">
              <b style={{ transform: `scaleX(${lp(k)})` }} />
            </i>
            <span>
              {l}
              {k === 4 && tests > 0 ? (
                <em>{` ${Math.round(tests * 24)}/24`}</em>
              ) : null}
            </span>
          </li>
        ))}
      </ol>

      <div className={s.arch}>
        <div
          className={s.table}
          data-st={schema >= 1 ? "ok" : schema > 0 ? "run" : undefined}
        >
          <p className={s.tName}>
            <span>requests</span>
            <em>
              {schema >= 1 ? "migrated" : schema > 0 ? "migrating" : "draft"}
            </em>
          </p>
          <ul role="list">
            {FIELDS.map(([f, t], k) => (
              <li
                key={f}
                data-ok={schema > (k + 0.5) / FIELDS.length || undefined}
                data-auth={(k === 4 && auth > 0.4) || undefined}
              >
                <span>{f}</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <svg
          className={s.wires}
          viewBox="0 0 40 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {ROUTES.map((r, k) => (
            <path
              key={r.m}
              d={`M0 ${40 + k * 14} C 22 ${40 + k * 14}, 18 ${22 + k * 30}, 40 ${22 + k * 30}`}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - clamp01(api * 1.6 - k * 0.3)}
            />
          ))}
        </svg>
        <ul className={s.routes} role="list">
          {ROUTES.map((r, k) => (
            <li
              key={r.m}
              data-ok={api > (k + 0.6) / ROUTES.length || undefined}
            >
              <b data-m={r.m}>{r.m}</b>
              <span>{r.p}</span>
              {r.lock ? (
                <svg
                  className={s.lock}
                  data-on={auth > 0.4 || undefined}
                  viewBox="0 0 12 12"
                  aria-label={auth > 0.4 ? "owner only" : undefined}
                  role={auth > 0.4 ? "img" : undefined}
                >
                  <rect x="2.5" y="5.5" width="7" height="5" rx="1" />
                  <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
                </svg>
              ) : null}
            </li>
          ))}
          <li className={s.policy} data-ok={auth > 0.7 || undefined}>
            <span>policy</span>
            <span>owner signs replies</span>
          </li>
        </ul>
      </div>

      <div
        className={s.comp}
        data-ui={ui > 0 ? (ui >= 1 ? "done" : "run") : undefined}
      >
        <pre
          className={s.tree}
          style={{ opacity: 1 - ease(clamp01(ui * 2.2)) }}
          aria-hidden={ui >= 1 || undefined}
        >
          {TREE.join("\n")}
        </pre>
        <div
          className={s.preview}
          style={{
            opacity: ease(clamp01(ui * 1.6 - 0.25)),
            transform: `translateY(${(1 - ease(clamp01(ui * 1.6 - 0.25))) * 14}px)`,
          }}
        >
          <ul className={s.tabs} role="list">
            {NAV.map((n, k) => (
              <li key={n} data-cur={k === 0 || undefined}>
                {n}
              </li>
            ))}
          </ul>
          <p className={s.pHead}>
            <b>Requests</b>
            <span>{count} this week</span>
          </p>
          <ul className={s.rows} role="list">
            <li className={s.rowNew} data-in={arrived || undefined}>
              <div
                className={s.row}
                data-st={handled ? "ok" : arrived ? "run" : undefined}
              >
                <span className={s.co}>Brindlemoor</span>
                <span className={s.src}>Search</span>
                <span className={s.st}>
                  {handled ? "Booked" : arrived ? "Agent working" : "—"}
                </span>
              </div>
            </li>
            {ROWS.map((r, k) => (
              <li
                key={r.co}
                className={s.row}
                data-st={r.st === "Booked" ? "ok" : "idle"}
                style={{ opacity: ease(clamp01(ui * 2.2 - 0.6 - k * 0.25)) }}
              >
                <span className={s.co}>{r.co}</span>
                <span className={s.src}>{r.src}</span>
                <span className={s.st}>{r.st}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
});

const AutomatePane = memo(function AutomatePane({ ap }: { ap: number }) {
  const n = STEPS.length;
  const seg = ap * n;
  const done = ap >= 1;
  const arrived = ap > 0.02;
  const states = STEPS.map((st, k) => {
    const local = clamp01(seg - k);
    return seg >= k + 1
      ? "ok"
      : ap > 0 && seg >= k
        ? st.wait && local < 0.62
          ? "wait"
          : "run"
        : "q";
  });
  const waiting = states.includes("wait");
  const secs = Math.round(RUN_SECONDS * ap);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  return (
    <div className={s.con}>
      <div className={s.cHead}>
        <span
          className={s.cAvatar}
          data-st={done ? "ok" : ap > 0 ? "run" : undefined}
          aria-hidden="true"
        />
        <span className={s.cName}>
          Intake agent
          <em>run 2187</em>
        </span>
        <span className={s.cClock}>{clock}</span>
        <span
          className={s.status}
          data-st={done ? "ok" : waiting ? "wait" : ap > 0 ? "run" : "idle"}
        >
          {done ? "Done" : waiting ? "Waiting" : ap > 0 ? "Running" : "Idle"}
        </span>
      </div>

      <div className={s.inbox} data-in={arrived || undefined}>
        <div className={s.msgPrev}>
          <span>Queue clear</span>
          <span>last run 2186 · booked in 2:41</span>
        </div>
        <div className={s.msg}>
          <span className={s.msgFrom}>
            <b>Brindlemoor</b> ops@brindlemoor.example
          </span>
          <span className={s.msgBody}>
            Could we see a demo next week? 40 seats.
          </span>
        </div>
      </div>

      <ol className={s.steps} role="list">
        <i className={s.spine} aria-hidden="true">
          <b style={{ transform: `scaleY(${clamp01(seg / (n - 0.5))})` }} />
        </i>
        {STEPS.map((st, k) => {
          const state = states[k];
          return (
            <li key={st.t} data-st={state}>
              <i aria-hidden="true" />
              <span className={s.stepT}>{st.t}</span>
              <span className={s.stepM}>
                {state === "wait" ? st.wait : state === "q" ? st.plan : st.m}
              </span>
              <span className={s.span} aria-hidden="true">
                <b
                  style={{
                    left: `${st.at[0]}%`,
                    width: `${(st.at[1] - st.at[0]) * (state === "q" ? 0 : state === "ok" ? 1 : clamp01(seg - k))}%`,
                  }}
                />
              </span>
              <span className={s.stepD}>
                {state === "ok"
                  ? st.d
                  : state === "wait"
                    ? "Approve"
                    : state === "run"
                      ? "···"
                      : arrived
                        ? "queued"
                        : "planned"}
              </span>
            </li>
          );
        })}
      </ol>

      <p className={s.cFoot}>
        <span>
          <em>tools</em>crm · mail · calendar
        </span>
        <span>
          <em>trace</em>
          {Math.min(STEPS.length, states.filter((x) => x !== "q").length)} spans
        </span>
      </p>
    </div>
  );
});

const GrowPane = memo(function GrowPane({ gp }: { gp: number }) {
  const uid = useId().replace(/:/g, "");
  const W = 268;
  const H = 112;
  const X0 = 22;
  const max = 50;
  const reveal = LIVE_AT + (WEEKS.length - 1 - LIVE_AT) * ease(gp);
  const x = (k: number) => X0 + 4 + (k / (WEEKS.length - 1)) * (W - X0 - 10);
  const y = (v: number) => H - 16 - (v / max) * (H - 26);
  const pts: [number, number][] = [];
  for (let k = 0; k <= Math.floor(reveal); k++) pts.push([x(k), y(WEEKS[k])]);
  const f = reveal - Math.floor(reveal);
  if (f > 0 && Math.floor(reveal) < WEEKS.length - 1) {
    const k = Math.floor(reveal);
    pts.push([x(k + f), y(WEEKS[k] + (WEEKS[k + 1] - WEEKS[k]) * f)]);
  }
  const line = pts
    .map(([a, c], k) => `${k ? "L" : "M"}${a.toFixed(1)} ${c.toFixed(1)}`)
    .join(" ");
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${H - 16} L${x(0)} ${H - 16} Z`;
  const head = pts[pts.length - 1];
  const now = Math.round(
    WEEKS[Math.floor(reveal)] +
      (Math.floor(reveal) < WEEKS.length - 1
        ? (WEEKS[Math.floor(reveal) + 1] - WEEKS[Math.floor(reveal)]) * f
        : 0),
  );
  const delta = now - WEEKS[LIVE_AT];
  return (
    <div className={s.grw}>
      <div className={s.gHead}>
        <span>Halden Demand</span>
        <span>weeks 1–12</span>
      </div>
      <div className={s.gRead}>
        <b>{now}</b>
        <span>
          <em>qualified requests</em>
          <span>
            a week{delta > 0 ? ` · +${delta} since live` : " · baseline"}
          </span>
        </span>
      </div>
      <svg className={s.chart} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6f8fff" stopOpacity="0.34" />
            <stop offset="1" stopColor="#6f8fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 25, 50].map((v) => (
          <g key={v}>
            <line
              x1={X0}
              x2={W}
              y1={y(v)}
              y2={y(v)}
              className={v ? s.gGrid : s.gBase}
            />
            <text x={X0 - 6} y={y(v) + 4} className={s.gTick} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {WEEKS.map((_, k) => (
          <line
            key={k}
            x1={x(k)}
            x2={x(k)}
            y1={H - 16}
            y2={H - (k % 4 === 0 || k === WEEKS.length - 1 ? 10 : 13)}
            className={s.gBase}
          />
        ))}
        {[0, LIVE_AT, WEEKS.length - 1].map((k) => (
          <text
            key={k}
            x={x(k)}
            y={H - 1}
            className={s.gWk}
            textAnchor="middle"
          >
            {k + 1}
          </text>
        ))}
        <line
          x1={x(LIVE_AT)}
          x2={x(LIVE_AT)}
          y1="4"
          y2={H - 16}
          className={s.liveLine}
        />
        <text x={x(LIVE_AT) - 5} y="12" className={s.liveText} textAnchor="end">
          system live
        </text>
        <path d={area} fill={`url(#${uid}a)`} />
        <path d={line} className={s.gLine} />
        <circle cx={head[0]} cy={head[1]} r="5.5" className={s.gHalo} />
        <circle cx={head[0]} cy={head[1]} r="2.6" className={s.gHeadDot} />
      </svg>
      <ul className={s.chan} role="list">
        {CHANNELS.map((c) => {
          const v = Math.round(c.from + (c.to - c.from) * ease(gp));
          return (
            <li key={c.k}>
              <span>{c.k}</span>
              <b>{v}</b>
              <em>was {c.from}</em>
              <i aria-hidden="true">
                <u style={{ transform: `scaleX(${c.from / 48})` }} />
                <b style={{ transform: `scaleX(${v / 48})` }} />
              </i>
            </li>
          );
        })}
      </ul>
    </div>
  );
});

/* A pane: a glass slab with real thickness, its titanium rail, the contact
   shadow where it meets the floor, and a blurred reflection in the floor. */
function Pane({
  cls,
  kind,
  on,
  dim,
  pos,
  rail,
  children,
  reflection,
}: {
  cls: string;
  kind: string;
  on: boolean;
  dim: boolean;
  pos: number;
  rail: ReactNode;
  children: ReactNode;
  reflection: ReactNode;
}) {
  return (
    <div
      className={`${s.pane} ${cls}`}
      data-on={on || undefined}
      data-dim={dim || undefined}
      data-pos={pos}
    >
      <div className={s.slab}>
        <div className={`${s.glass} ${kind}`}>
          <div className={s.screen}>{children}</div>
        </div>
        <i className={s.edgeL} aria-hidden="true" />
        <i className={s.edgeR} aria-hidden="true" />
        <i className={s.edgeT} aria-hidden="true" />
      </div>
      {rail}
      <i className={s.contact} aria-hidden="true" />
      <div className={s.refl} aria-hidden="true">
        <div className={s.reflIn}>
          <div className={s.slab}>
            <div className={`${s.glass} ${kind}`}>
              <div className={s.screen}>{reflection}</div>
            </div>
          </div>
          {rail}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- floor */

const THREAD =
  "M 430 610 C 560 650, 740 660, 900 660 C 1060 660, 1240 650, 1370 610";

const FloorGrid = memo(function FloorGrid() {
  return (
    <svg className={s.floorStatic} viewBox="0 0 1800 1200">
      <defs>
        <radialGradient id="ha-pool" cx="0.5" cy="0.55" r="0.5">
          <stop offset="0" stopColor="#2f5bff" stopOpacity="0.22" />
          <stop offset="0.5" stopColor="#2f5bff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ha-fade" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="ha-mask">
          <rect width="1800" height="1200" fill="url(#ha-fade)" />
        </mask>
      </defs>
      <rect width="1800" height="1200" fill="url(#ha-pool)" />
      <g mask="url(#ha-mask)" className={s.floorGrid}>
        {Array.from({ length: 31 }, (_, k) => (
          <line key={`v${k}`} x1={k * 60} x2={k * 60} y1="0" y2="1200" />
        ))}
        {Array.from({ length: 21 }, (_, k) => (
          <line key={`h${k}`} y1={k * 60} y2={k * 60} x1="0" x2="1800" />
        ))}
      </g>
    </svg>
  );
});

function Floor({ prog }: { prog: number }) {
  return (
    <div className={s.floor} aria-hidden="true">
      <FloorGrid />
      <svg className={s.floorLive} viewBox="0 0 1800 1200">
        <path d={THREAD} className={s.threadBase} pathLength={1} />
        <path
          d={THREAD}
          className={s.thread}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - prog}
        />
        <path
          d={THREAD}
          className={s.threadHead}
          pathLength={1}
          strokeDasharray="0.04 1"
          strokeDashoffset={0.04 - prog}
        />
      </svg>
    </div>
  );
}

/* ----------------------------------------------------------------- hero */

export function HeroA() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const tl = useTimeline(BEATS, { active, reduced, hold: 3 });
  const { i, p } = tl;
  const heroRef = useRef<HTMLElement>(null);
  usePointerVars(heroRef, ref, !reduced);
  // The rig spans about this many px at scale 1, camera and pointer included.
  useStageFit(ref, STAGE_SPAN);

  const op0 = stage(i, p, 0);
  const bp = stage(i, p, 1);
  const ap = stage(i, p, 2);
  const gp = stage(i, p, 3);
  const oc = stage(i, p, 4);
  const typed = Math.round(OBJECTIVE.length * ease(Math.min(1, op0 * 1.15)));
  // The thread: objective → build → automate → grow → outcome.
  const prog = Math.min(1, (i + (i === 0 ? ease(p) : p)) / BEATS.length + 0.04);
  const focus = i <= 1 ? 0 : i === 2 ? 1 : 2;
  const pos = (k: number) => (k - focus + 3) % 3;
  // while one pane works, the others recede (dimmed, a trace of defocus)
  const working = i >= 1 && i <= 3;

  const arrived = ap > 0.04;
  const handled = ap >= 1;
  const count = 11 + (handled ? 1 : 0) + Math.round(gp * 3);
  const build = (
    <BuildPane bp={bp} arrived={arrived} handled={handled} count={count} />
  );
  const automate = <AutomatePane ap={ap} />;
  const grow = <GrowPane gp={gp} />;

  return (
    <section
      ref={heroRef}
      className={`${sh.hero} ${s.hero}`}
      data-live={active || undefined}
      aria-labelledby="hero-title"
    >
      <div className={s.backdrop} aria-hidden="true" />
      <div className={s.inner}>
        <h1 id="hero-title" className={s.h1}>
          <span className={s.l1}>AI that does the work.</span>{" "}
          <span className={s.l2}>Software that holds it together.</span>
        </h1>
        <div className={s.copy}>
          <p className={sh.lead}>
            {brand.name} designs and engineers <strong>AI agents</strong>,{" "}
            <strong>workflow automation</strong> and the{" "}
            <strong>web apps</strong> around them, front end to back end, and
            runs the search, paid media and conversion work that brings demand
            in. Evaluated, guarded and monitored in production.
          </p>
          <Ctas className={s.ctas} />
        </div>

        <div
          ref={ref}
          className={s.world}
          data-active={active || undefined}
          data-beat={BEATS[i].id}
          role="img"
          aria-label="An illustrative system in three glass panes. An objective, answer every demo request within five minutes, enters at the top. In the first pane an architecture studio assembles a requests portal: schema, routes, access rules, interface and tests. In the second an intake agent works a new request: reads it, finds the account, checks the fit, drafts a reply, waits for the owner to sign off, then books the call and logs it. In the third, a demand instrument shows qualified requests per week rising after the system goes live. The outcome lands at the top: reply sent in three minutes, call booked, every step traced."
        >
          <div className={s.atmos} aria-hidden="true" />
          <div className={s.cam}>
            <div className={s.rig}>
              <Floor prog={prog} />
              <Pane
                cls={s.p1}
                kind={s.gBuild}
                on={i === 1}
                dim={working && i !== 1}
                pos={pos(0)}
                rail={<Rail n="01" label="Build · the software" on={bp > 0} />}
                reflection={
                  <BuildPane
                    bp={quant(bp, 6)}
                    arrived={arrived}
                    handled={handled}
                    count={count}
                  />
                }
              >
                {build}
              </Pane>
              <Pane
                cls={s.p2}
                kind={s.gAuto}
                on={i === 2}
                dim={working && i !== 2}
                pos={pos(1)}
                rail={<Rail n="02" label="Automate · the agents" on={ap > 0} />}
                reflection={<AutomatePane ap={quant(ap, 9)} />}
              >
                {automate}
              </Pane>
              <Pane
                cls={s.p3}
                kind={s.gGrow}
                on={i === 3}
                dim={working && i !== 3}
                pos={pos(2)}
                rail={<Rail n="03" label="Grow · the demand" on={gp > 0} />}
                reflection={<GrowPane gp={quant(gp, 6)} />}
              >
                {grow}
              </Pane>
              <i
                className={`${s.beam} ${s.b1}`}
                data-on={i === 1 || undefined}
                aria-hidden="true"
              />
              <i
                className={`${s.beam} ${s.b2}`}
                data-on={i === 2 || undefined}
                aria-hidden="true"
              />
              <i
                className={`${s.beam} ${s.b3}`}
                data-on={i === 3 || undefined}
                aria-hidden="true"
              />
              <div
                className={s.lintel}
                data-mode={oc > 0 ? "outcome" : "objective"}
                data-on={i === 0 || i === 4 || undefined}
              >
                <span className={s.lintelK}>
                  {oc > 0 ? "Outcome · verified" : "Objective"}
                </span>
                {oc > 0 ? (
                  <ul role="list">
                    {OUTCOME.map((o, k) => (
                      <li
                        key={o}
                        data-ok={
                          span(oc, k * 0.22, k * 0.22 + 0.2) >= 1 || undefined
                        }
                      >
                        {o}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className={s.lintelT}>
                    {OBJECTIVE.slice(0, typed)}
                    <span className={s.ghost}>{OBJECTIVE.slice(typed)}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={s.story}>
          <ol
            className={s.beats}
            role="list"
            aria-label="What the system is doing"
          >
            {BEATS.map((b, k) => (
              <li
                key={b.id}
                data-st={k < i ? "done" : k === i ? "now" : undefined}
              >
                <button
                  type="button"
                  onClick={() => tl.go(k)}
                  aria-current={k === i ? "step" : undefined}
                  title={b.label}
                >
                  <i aria-hidden="true">
                    <b
                      style={{
                        transform: `scaleX(${k < i ? 1 : k === i ? p : 0})`,
                      }}
                    />
                  </i>
                  <span>{b.label}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className={s.storyRow}>
            <Transport
              label="The working system"
              i={i}
              n={BEATS.length}
              playing={tl.playing}
              canPlay={tl.canPlay}
              onToggle={tl.toggle}
              onReplay={tl.replay}
              onPrev={tl.prev}
              onNext={tl.next}
              beatLabel={BEATS[i].label}
            />
          </div>
          <p className={`${sh.syn} ${s.syn}`}>
            Illustrative system · synthetic data · not a live client
          </p>
        </div>
      </div>
    </section>
  );
}
