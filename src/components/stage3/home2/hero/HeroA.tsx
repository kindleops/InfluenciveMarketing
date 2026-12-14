"use client";

import { useRef } from "react";
import { brand } from "@/config/brand";
import { useLive, useTimeline, ease, span, type Beat } from "../live/hooks";
import { Transport } from "../live/Controls";
import { Ctas } from "./Ctas";
import { usePointerVars } from "./pointer";
import sh from "./shared.module.css";
import s from "./heroA.module.css";

/* Hero A, "The working system".
   Monumental type over a dimensional room: three panes of optical glass in
   machined titanium rails, standing on a black chrome floor. A business
   objective enters at the left, a cobalt thread carries it across the floor,
   and each pane does its part: the software is assembled (Build), an agent
   works a real request (Automate), demand rises once the system is live
   (Grow). The outcome lands at the right, verified.
   Everything renders from the timeline's (i, p), so the server render and
   the reduced-motion render are the finished frame. */

const BEATS: readonly (Beat & { label: string })[] = [
  { id: "objective", dur: 2.8, label: "Objective set" },
  { id: "build", dur: 4.6, label: "Software assembled" },
  { id: "automate", dur: 5.6, label: "Agent at work" },
  { id: "grow", dur: 4.4, label: "Demand rising" },
  { id: "outcome", dur: 3.8, label: "Outcome verified" },
];

const OBJECTIVE = "Answer every demo request within five minutes, qualified and booked.";

const LAYERS = ["Schema", "API", "Auth", "Interface", "Tests"];
const NAV = ["Requests", "Accounts", "Calls", "Reports"];
const ROWS = [
  { co: "Lumen Freight", src: "Referral", st: "Booked" },
  { co: "Varnholt Labs", src: "Paid", st: "Booked" },
  { co: "Aldmere Supply", src: "Search", st: "Nurture" },
];

const STEPS = [
  { t: "Read the request", m: "intent: demo, high" },
  { t: "Find the account", m: "crm.search → 1 match" },
  { t: "Check the fit", m: "size, region, use → fit" },
  { t: "Draft the reply", m: "from the sales playbook" },
  { t: "Owner signs off", m: "approved by the owner", wait: "waiting for the owner" },
  { t: "Book and log", m: "calendar.book → Thu 10:30" },
];

// Qualified requests per week, synthetic. The system goes live after week 8.
const WEEKS = [14, 16, 15, 17, 16, 18, 17, 18, 24, 31, 38, 47];
const LIVE_AT = 7;
const CHANNELS = [
  { k: "Search", from: 22, to: 41 },
  { k: "Paid", from: 14, to: 23 },
  { k: "Referral", from: 7, to: 9 },
];

const OUTCOME = ["Reply sent in 3 min", "Call booked, Thu 10:30", "Every step in the trace"];

const stage = (i: number, p: number, k: number) => (i > k ? 1 : i < k ? 0 : p);

/* ---------------------------------------------------------------- panes */

function Rail({ on, label, n }: { on: boolean; label: string; n: string }) {
  return (
    <div className={s.rail} data-on={on || undefined}>
      <span className={s.railN}>{n}</span>
      <span className={s.railL}>{label}</span>
      <i aria-hidden="true" />
    </div>
  );
}

function BuildPane({ bp, ap, gp }: { bp: number; ap: number; gp: number }) {
  const b = (a: number, z: number) => (span(bp, a, z) > 0.5 ? "" : undefined);
  const arrived = ap > 0.04;
  const handled = ap >= 1;
  const count = 11 + (handled ? 1 : 0) + Math.round(gp * 3);
  return (
    <div className={s.app}>
      <div className={s.appBar} data-b={b(0, 0.12)}>
        <span className={s.url}>app.halden.example/requests</span>
        <span className={s.ver}>{bp >= 1 ? "v1.0 live" : "building"}</span>
      </div>
      <ol className={s.layers} role="list" aria-label="Build sequence">
        {LAYERS.map((l, k) => (
          <li key={l} data-done={bp > (k + 1) / (LAYERS.length + 1) || undefined} data-now={(bp > k / (LAYERS.length + 1) && bp <= (k + 1) / (LAYERS.length + 1) && bp < 1) || undefined}>
            {l}
          </li>
        ))}
      </ol>
      <div className={s.appBody}>
        <ul className={s.side} role="list">
          {NAV.map((n, k) => (
            <li key={n} data-b={b(0.12 + k * 0.05, 0.3 + k * 0.05)} data-cur={k === 0 || undefined}>
              <i aria-hidden="true" />
              <span>{n}</span>
            </li>
          ))}
        </ul>
        <div className={s.main}>
          <p className={s.mainHead} data-b={b(0.3, 0.45)}>
            <b>Requests</b>
            <span>{count} this week</span>
          </p>
          <ul className={s.rows} role="list">
            <li className={s.row} data-b={arrived ? "" : undefined} data-new={arrived || undefined} data-st={handled ? "ok" : arrived ? "run" : undefined}>
              <span className={s.co}>Brindlemoor</span>
              <span className={s.src}>Search</span>
              <span className={s.st}>{handled ? "Booked" : arrived ? "Agent working" : "—"}</span>
            </li>
            {ROWS.map((r, k) => (
              <li key={r.co} className={s.row} data-b={b(0.42 + k * 0.1, 0.6 + k * 0.1)} data-st={r.st === "Booked" ? "ok" : "idle"}>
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
}

function AutomatePane({ ap }: { ap: number }) {
  const n = STEPS.length;
  const seg = ap * n;
  const done = ap >= 1;
  return (
    <div className={s.agent}>
      <div className={s.agentHead}>
        <span className={s.agentName}>Intake agent</span>
        <span className={s.run}>run 2187</span>
        <span className={s.status} data-st={done ? "ok" : ap > 0 ? "run" : "idle"}>
          {done ? "Done" : ap > 0 ? "Running" : "Idle"}
        </span>
      </div>
      <ol className={s.steps} role="list">
        {STEPS.map((st, k) => {
          const local = Math.max(0, Math.min(1, seg - k));
          const state = seg >= k + 1 ? "ok" : ap > 0 && seg >= k ? (st.wait && local < 0.62 ? "wait" : "run") : "q";
          const w = 0.32 + ((k * 37) % 50) / 100;
          return (
            <li key={st.t} data-st={state}>
              <i aria-hidden="true" />
              <span className={s.stepT}>{st.t}</span>
              <span className={s.stepM}>{state === "wait" ? st.wait : state === "q" ? "queued" : st.m}</span>
              <span className={s.span} aria-hidden="true">
                <b style={{ left: `${(k / n) * 60}%`, width: `${w * 40 * (state === "q" ? 0 : state === "ok" ? 1 : local)}%` }} />
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function GrowPane({ gp }: { gp: number }) {
  const W = 300;
  const H = 104;
  const max = 52;
  const reveal = LIVE_AT + (WEEKS.length - 1 - LIVE_AT) * ease(gp);
  const x = (k: number) => 6 + (k / (WEEKS.length - 1)) * (W - 12);
  const y = (v: number) => H - 8 - (v / max) * (H - 18);
  const pts: [number, number][] = [];
  for (let k = 0; k <= Math.floor(reveal); k++) pts.push([x(k), y(WEEKS[k])]);
  const f = reveal - Math.floor(reveal);
  if (f > 0 && Math.floor(reveal) < WEEKS.length - 1) {
    const k = Math.floor(reveal);
    pts.push([x(k + f), y(WEEKS[k] + (WEEKS[k + 1] - WEEKS[k]) * f)]);
  }
  const line = pts.map(([a, c], k) => `${k ? "L" : "M"}${a.toFixed(1)} ${c.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${H - 8} L${x(0)} ${H - 8} Z`;
  const head = pts[pts.length - 1];
  const now = Math.round(WEEKS[Math.floor(reveal)] + (Math.floor(reveal) < WEEKS.length - 1 ? (WEEKS[Math.floor(reveal) + 1] - WEEKS[Math.floor(reveal)]) * f : 0));
  return (
    <div className={s.grow}>
      <div className={s.growHead}>
        <span>Qualified requests</span>
        <b>{now}</b>
        <em>per week</em>
      </div>
      <ul className={s.chan} role="list">
        {CHANNELS.map((c) => {
          const v = Math.round(c.from + (c.to - c.from) * ease(gp));
          return (
            <li key={c.k}>
              <span>{c.k}</span>
              <i aria-hidden="true">
                <b style={{ transform: `scaleX(${v / 48})` }} />
              </i>
              <em>{v}</em>
            </li>
          );
        })}
      </ul>
      <svg className={s.chart} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id="ha-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f5bff" stopOpacity="0.42" />
            <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={W} y1={8 + g * (H - 16)} y2={8 + g * (H - 16)} className={s.grid} />
        ))}
        <line x1={x(LIVE_AT)} x2={x(LIVE_AT)} y1="2" y2={H - 8} className={s.liveLine} />
        <text x={x(LIVE_AT) + 5} y="12" className={s.liveText}>
          system live
        </text>
        <path d={area} fill="url(#ha-area)" />
        <path d={line} className={s.line} />
        <circle cx={head[0]} cy={head[1]} r="3.5" className={s.head} />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- floor */

const THREAD = "M 430 610 C 560 650, 740 660, 900 660 C 1060 660, 1240 650, 1370 610";

function Floor({ prog }: { prog: number }) {
  return (
    <div className={s.floor} aria-hidden="true">
      <svg viewBox="0 0 1800 1200">
        <defs>
          <radialGradient id="ha-pool" cx="0.5" cy="0.55" r="0.5">
            <stop offset="0" stopColor="#2f5bff" stopOpacity="0.28" />
            <stop offset="0.5" stopColor="#2f5bff" stopOpacity="0.06" />
            <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ha-fade" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.35" stopColor="#fff" />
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
        <path d={THREAD} className={s.threadBase} pathLength={1} />
        <path d={THREAD} className={s.thread} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog} />
        <path d={THREAD} className={s.threadHead} pathLength={1} strokeDasharray="0.04 1" strokeDashoffset={0.04 - prog} />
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

  return (
    <section ref={heroRef} className={`${sh.hero} ${s.hero}`} aria-labelledby="hero-title">
      <div className={s.backdrop} aria-hidden="true" />
      <div className={s.inner}>
        <h1 id="hero-title" className={s.h1}>
          <span className={s.l1}>AI that does the work.</span> <span className={s.l2}>Software that holds it together.</span>
        </h1>
        <div className={s.copy}>
          <p className={sh.lead}>
            {brand.name} designs and engineers <strong>AI agents</strong>, <strong>workflow automation</strong> and the <strong>web apps</strong> around them,
            front end to back end, and runs the search, paid media and conversion work that brings demand in. Evaluated, guarded and monitored in production.
          </p>
          <Ctas className={s.ctas} />
          <div className={s.legend}>
            <ol className={s.beats} role="list" aria-label="What the system on the right is doing">
              {BEATS.map((b, k) => (
                <li key={b.id} data-st={k < i ? "done" : k === i ? "now" : undefined}>
                  <i aria-hidden="true">
                    <b style={{ transform: `scaleX(${k < i ? 1 : k === i ? p : 0})` }} />
                  </i>
                  <span>{b.label}</span>
                </li>
              ))}
            </ol>
            <Transport label="The working system" i={i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={BEATS[i].label} />
            <p className={sh.syn}>Illustrative system · synthetic data · not a live client</p>
          </div>
        </div>

        <div ref={ref} className={s.world} data-active={active || undefined} data-beat={BEATS[i].id} role="img" aria-label="An illustrative system in three glass panes. An objective, answer every demo request within five minutes, enters at the left. In the first pane a requests portal is assembled, schema to tests. In the second an intake agent works a new request: reads it, finds the account, checks the fit, drafts a reply, waits for the owner to sign off, then books the call and logs it. In the third, qualified requests per week rise after the system goes live. The outcome lands at the right: reply sent in three minutes, call booked, every step traced.">
          <div className={s.rig}>
            <Floor prog={prog} />
            <div className={`${s.pane} ${s.p1}`} data-on={i === 1 || undefined} data-pos={pos(0)}>
              <Rail n="01" label="Build · the software" on={bp > 0} />
              <div className={s.glass}>
                <BuildPane bp={bp} ap={ap} gp={gp} />
              </div>
            </div>
            <div className={`${s.pane} ${s.p2}`} data-on={i === 2 || undefined} data-pos={pos(1)}>
              <Rail n="02" label="Automate · the agents" on={ap > 0} />
              <div className={s.glass}>
                <AutomatePane ap={ap} />
              </div>
            </div>
            <div className={`${s.pane} ${s.p3}`} data-on={i === 3 || undefined} data-pos={pos(2)}>
              <Rail n="03" label="Grow · the demand" on={gp > 0} />
              <div className={s.glass}>
                <GrowPane gp={gp} />
              </div>
            </div>
            <i className={`${s.beam} ${s.b1}`} data-on={i === 1 || undefined} aria-hidden="true" />
            <i className={`${s.beam} ${s.b2}`} data-on={i === 2 || undefined} aria-hidden="true" />
            <i className={`${s.beam} ${s.b3}`} data-on={i === 3 || undefined} aria-hidden="true" />
            <div className={s.lintel} data-mode={oc > 0 ? "outcome" : "objective"} data-on={i === 0 || i === 4 || undefined}>
              <span className={s.lintelK}>{oc > 0 ? "Outcome · verified" : "Objective"}</span>
              {oc > 0 ? (
                <ul role="list">
                  {OUTCOME.map((o, k) => (
                    <li key={o} data-ok={span(oc, k * 0.22, k * 0.22 + 0.2) >= 1 || undefined}>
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
    </section>
  );
}
