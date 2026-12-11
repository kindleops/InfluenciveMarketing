"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { portion, useSimulation, type Sim, type Step } from "@/components/demo/sim";
import { Controls, Segmented, Tabs } from "@/components/demo/ui";
import s from "./saas.module.css";

/*
 * B2B SaaS: product engineering crossed with a growth instrument.
 *
 * One feature of a fictional product ("Fernbrook Planner") travels from a
 * commit to a preview to a feature flag, and is rolled out by cohort:
 * staff, then 10 accounts, then 25, then everyone but a standing holdout.
 * Every panel reads one model: cumulative trial users and activations
 * (plan.shared within 7 days) per cohort at each stage. Rates are always
 * computed from the counts on screen; differences from the rounded rates.
 * The rollback switch turns the flag off for everyone, and the waffle,
 * readings, trial journeys and release card all follow it.
 */

type Stage = "none" | "internal" | "w1" | "w2" | "all";
type Wave = "w1" | "w2" | "w3" | "hold";
type Lens = "rollout" | "journey" | "release";
type Count = { users: number; aha: number };
type Reading = {
  staff?: number;
  w1?: Count;
  w2?: Count;
  w3?: Count;
  control: Count;
  guard?: [string, string, string, string, string];
};

const STAGES: Stage[] = ["none", "internal", "w1", "w2", "all"];
const FLAG = "setup_checklist_v2";
const COMMIT = "a41f2c9";
const PREVIEW = "pr-218.preview.example.com";
const ACCOUNTS = 180;
const STAFF = 14;
const SIZE: Record<Wave, number> = { w1: 10, w2: 15, w3: 146, hold: 9 };

/* Cumulative since the flag went on. Control = trial users on accounts with the flag off at signup. */
const READ: Record<Exclude<Stage, "none">, Reading> = {
  internal: { staff: 31, control: { users: 288, aha: 89 } },
  w1: {
    w1: { users: 24, aha: 11 },
    control: { users: 696, aha: 217 },
    guard: ["12 min", "27 min", "2.9", "3.4", "0.21%"],
  },
  w2: {
    w1: { users: 52, aha: 24 },
    w2: { users: 42, aha: 19 },
    control: { users: 1130, aha: 351 },
    guard: ["11 min", "27 min", "3.0", "3.4", "0.18%"],
  },
  all: {
    w1: { users: 80, aha: 36 },
    w2: { users: 84, aha: 37 },
    w3: { users: 409, aha: 176 },
    control: { users: 1155, aha: 359 },
    guard: ["11 min", "26 min", "3.1", "3.3", "0.16%"],
  },
};

const rate = (c?: Count) => (c && c.users ? Math.round((c.aha / c.users) * 1000) / 10 : null);
const pct = (v: number | null) => (v == null ? "—" : `${v.toFixed(1)}%`);
const fmt = (n: number) => n.toLocaleString("en-US");
const sum = (cs: (Count | undefined)[]): Count =>
  cs.reduce<Count>(
    (a, c) => ({
      users: a.users + (c?.users ?? 0),
      aha: a.aha + (c?.aha ?? 0),
    }),
    { users: 0, aha: 0 },
  );
const exposed = (r: Reading) => sum([r.w1, r.w2, r.w3]);
const onAccounts = (st: Stage) => (st === "w1" ? 10 : st === "w2" ? 25 : st === "all" ? 171 : 0);
const diff = (a: number | null, b: number | null) => (a == null || b == null ? null : Math.round((a - b) * 10) / 10);

/* ---- Hero: the release train and the activation curve ------------------ */

const HERO: {
  id: Exclude<Stage, "none">;
  label: string;
  short: string;
  end: number;
  flag: string;
  cohorts: string;
}[] = [
  {
    id: "internal",
    label: "Internal",
    short: "Staff",
    end: 4,
    flag: "staff only",
    cohorts: `${STAFF} staff`,
  },
  {
    id: "w1",
    label: "10 accounts",
    short: "10 accts",
    end: 10,
    flag: "on · 10",
    cohorts: `10 / ${ACCOUNTS}`,
  },
  {
    id: "w2",
    label: "25 accounts",
    short: "25 accts",
    end: 17,
    flag: "on · 25",
    cohorts: `25 / ${ACCOUNTS}`,
  },
  {
    id: "all",
    label: "All accounts",
    short: "All",
    end: 24,
    flag: "on · 171",
    cohorts: `171 / ${ACCOUNTS}`,
  },
];
/* Cumulative activation by day (flag on from day 5; control throughout). */
const CURVE_ON = [, , , , , , 41.0, 47.5, 44.1, 46.3, 45.8, 45.9, 46.4, 45.6, 46.0, 45.5, 45.9, 45.7, 45.2, 44.6, 44.3, 44.0, 43.8, 43.6, 43.5] as (number | undefined)[];
const CURVE_OFF = [, 29.8, 30.6, 31.2, 30.9, 31.0, 31.3, 31.1, 31.4, 31.2, 31.2, 31.1, 31.0, 31.2, 31.1, 31.0, 31.1, 31.1, 31.2, 31.1, 31.0, 31.1, 31.1, 31.1, 31.1] as (number | undefined)[];
const DAYS = 24;
const X = (d: number) => (d / DAYS) * 240;
const Y = (v: number) => ((50 - v) / 25) * 100;
const line = (vals: (number | undefined)[], end: number) =>
  vals
    .map((v, d) => (v == null || d > end ? "" : `${X(d).toFixed(1)} ${Y(v).toFixed(1)}`))
    .filter(Boolean)
    .map((p, i) => `${i ? "L" : "M"}${p}`)
    .join(" ");

export function Hero() {
  const [sel, setSel] = useState(2);
  const [live, setLive] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const st = HERO[sel];
  const r = READ[st.id];
  const on = rate(exposed(r));
  const off = rate(r.control);
  const d = diff(on, off);
  const tipV = st.id === "internal" ? CURVE_OFF[st.end]! : CURVE_ON[st.end]!;
  const onKey = (e: KeyboardEvent, i: number) => {
    const to = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % 4 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + 3) % 4 : -1;
    if (to < 0) return;
    e.preventDefault();
    setSel(to);
    btns.current[to]?.focus();
  };
  const train = [
    { k: "Commit", v: COMMIT, sub: "tests pass" },
    { k: "Preview", v: "pr-218", sub: "example.com" },
    { k: "Flag", v: "checklist_v2", sub: st.flag },
    {
      k: "Cohorts",
      v: st.cohorts,
      sub: st.id === "internal" ? "workspaces" : "accounts",
    },
  ];
  return (
    <div
      ref={root}
      className={`${s.world} ${s.hero}`}
      data-live={live ? "" : undefined}
      role="group"
      aria-label="Example release of a fictional product: a feature flag rolled out by cohort, with activation by stage"
    >
      <i className={s.crop} data-c="tl" aria-hidden="true" />
      <i className={s.crop} data-c="tr" aria-hidden="true" />
      <i className={s.crop} data-c="bl" aria-hidden="true" />
      <i className={s.crop} data-c="br" aria-hidden="true" />
      <div className={s.hHead}>
        <span>Fernbrook · release 2026.12.3</span>
        <span className={s.hLive}>
          <i aria-hidden="true" />
          {st.id === "all" ? "rolled out" : "rolling out"}
        </span>
      </div>
      <div className={s.train}>
        <span className={s.rail} aria-hidden="true">
          <i className={s.pulse} />
        </span>
        <ol aria-label="Release train">
          {train.map((t, i) => (
            <li key={t.k} data-final={i === 3 ? "" : undefined}>
              <i className={s.node} aria-hidden="true" />
              <span className={s.tk}>{t.k}</span>
              <b className={s.tv}>{t.v}</b>
              <span className={s.ts}>{t.sub}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.readout} aria-live="polite">
        <div>
          <b className={s.big}>{pct(on)}</b>
          <span className={s.rl}>{on == null ? `staff only · ${r.staff} users, not measured` : "activation · flag on"}</span>
        </div>
        <dl className={s.rside}>
          <div>
            <dt>Flag off</dt>
            <dd>{pct(off)}</dd>
          </div>
          <div>
            <dt>Difference</dt>
            <dd data-up={d != null ? "" : undefined}>{d == null ? "—" : `+${d.toFixed(1)} pts`}</dd>
          </div>
        </dl>
      </div>
      <div className={s.chart} aria-hidden="true">
        <span className={s.yl} style={{ "--y": 0 } as CSSProperties}>
          50%
        </span>
        <span className={s.yl} style={{ "--y": 0.4 } as CSSProperties}>
          40%
        </span>
        <span className={s.yl} style={{ "--y": 0.8 } as CSSProperties}>
          30%
        </span>
        <div className={s.plot}>
          {HERO.map((h, i) => {
            const from = i ? HERO[i - 1].end : 0;
            return (
              <span
                key={h.id}
                className={s.band}
                data-on={i <= sel ? "" : undefined}
                data-sel={i === sel ? "" : undefined}
                style={{
                  left: `${(from / DAYS) * 100}%`,
                  width: `${((h.end - from) / DAYS) * 100}%`,
                }}
              >
                <em>{i === 0 ? "INT" : i === 3 ? "ALL" : h.id === "w1" ? "10" : "25"}</em>
              </span>
            );
          })}
          <svg viewBox="0 0 240 100" preserveAspectRatio="none">
            {[0, 40, 80].map((y) => (
              <line key={y} x1="0" x2="240" y1={y} y2={y} className={s.grid} />
            ))}
            <path d={line(CURVE_OFF, st.end)} className={s.off} />
            <path d={line(CURVE_ON, st.end)} className={s.on} />
          </svg>
          <i className={s.tip} data-off={st.id === "internal" ? "" : undefined} style={{ left: `${(st.end / DAYS) * 100}%`, top: `${Y(tipV)}%` }} />
        </div>
        <span className={s.xl}>day 0</span>
        <span className={s.xl} data-end="">
          day {DAYS}
        </span>
      </div>
      <div className={s.stages} role="radiogroup" aria-label="Rollout stage">
        {HERO.map((h, i) => (
          <button
            key={h.id}
            ref={(el) => {
              btns.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === sel}
            tabIndex={i === sel ? 0 : -1}
            onClick={() => setSel(i)}
            onKeyDown={(e) => onKey(e, i)}
            aria-label={h.label}
          >
            <span className={s.full}>{h.label}</span>
            <span className={s.short} aria-hidden="true">
              {h.short}
            </span>
          </button>
        ))}
      </div>
      <p className={s.hNote}>Example data · fictional product on example.com</p>
    </div>
  );
}

/* ---- Experience: the release console ---------------------------------- */

const STEPS: (Step & {
  detail: string;
  lens: Lens;
  stage: Stage;
  status: string;
})[] = [
  {
    id: "commit",
    label: "Commit",
    detail: `${COMMIT} · +412 −38`,
    ms: 2600,
    lens: "release",
    stage: "none",
    status: "Commit pushed · checks queued",
  },
  {
    id: "checks",
    label: "Checks",
    detail: "tsc · 212 unit · 18 e2e",
    ms: 3400,
    lens: "release",
    stage: "none",
    status: "Checks running on the commit",
  },
  {
    id: "preview",
    label: "Preview",
    detail: "pr-218 on example.com",
    ms: 3000,
    lens: "release",
    stage: "none",
    status: `Preview live at ${PREVIEW}`,
  },
  {
    id: "flag",
    label: "Flag created",
    detail: "off for every account",
    ms: 2600,
    lens: "release",
    stage: "none",
    status: "Flag created · off for every account",
  },
  {
    id: "internal",
    label: "Internal",
    detail: `${STAFF} staff workspaces`,
    ms: 3000,
    lens: "rollout",
    stage: "internal",
    status: "Flag on for 14 staff workspaces",
  },
  {
    id: "w1",
    label: "10 accounts",
    detail: "wave 1 · early read",
    ms: 3600,
    lens: "rollout",
    stage: "w1",
    status: "Flag on for 10 accounts · early read",
  },
  {
    id: "w2",
    label: "25 accounts",
    detail: "wave 2 · +15 accounts",
    ms: 3600,
    lens: "rollout",
    stage: "w2",
    status: "Flag on for 25 accounts",
  },
  {
    id: "trace",
    label: "Trace a trial",
    detail: "signup → plan.shared",
    ms: 4600,
    lens: "journey",
    stage: "w2",
    status: "Tracing a trial user from signup",
  },
  {
    id: "all",
    label: "All accounts",
    detail: "171 on · 9 held out",
    ms: 3800,
    lens: "rollout",
    stage: "all",
    status: "Flag on for 171 accounts · 9 held out",
  },
  {
    id: "ready",
    label: "Rollback ready",
    detail: "one switch, no deploy",
    ms: 3000,
    lens: "release",
    stage: "all",
    status: "Rolled out · rollback is one switch",
  },
];
const WAVE_STEP: Record<Exclude<Wave, "hold">, number> = {
  w1: 5,
  w2: 6,
  w3: 8,
};
const INTERNAL_STEP = 4;
const TRACE_STEP = 7;

/* 180 trial accounts, cohorts assigned by a fixed shuffle (Park–Miller), so server and client agree. */
const CELLS: { wave: Wave; rank: number }[] = (() => {
  const idx = Array.from({ length: ACCOUNTS }, (_, i) => i);
  let seed = 20261203;
  for (let i = idx.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const out: { wave: Wave; rank: number }[] = new Array(ACCOUNTS);
  idx.forEach((cell, k) => {
    out[cell] = k < 10 ? { wave: "w1", rank: k } : k < 25 ? { wave: "w2", rank: k - 10 } : k < 171 ? { wave: "w3", rank: k - 25 } : { wave: "hold", rank: k - 171 };
  });
  return out;
})();

export function Experience() {
  const sim = useSimulation(STEPS);
  const [manual, setManual] = useState<{ lens: Lens; at: number } | null>(null);
  const [user, setUser] = useState<UserId>("theo");
  const [rolledAt, setRolledAt] = useState<number | null>(null);
  const i = sim.index;
  // Stepping back before the rollback (or replaying) clears it.
  if (rolledAt !== null && i < rolledAt) setRolledAt(null);
  const step = STEPS[i];
  const lens = manual && manual.at === i ? manual.lens : step.lens;
  const rolled = rolledAt !== null && i >= rolledAt;
  const live = sim.playing && sim.progress < 1;
  const p = live ? sim.progress : 1;
  const stage = rolled ? STEPS[rolledAt!].stage : step.stage;
  const sIdx = STAGES.indexOf(stage);

  // Readings count up from the previous stage while a rollout step plays.
  const reading = (() => {
    if (stage === "none") return null;
    const cur = READ[stage];
    const prevStage = STAGES[sIdx - 1];
    if (!live || rolled || step.stage !== stage || i === TRACE_STEP || i === 9 || prevStage === "none") return cur;
    const prev = READ[prevStage as Exclude<Stage, "none">];
    const mix = (a?: Count, b?: Count): Count | undefined => {
      if (!b) return undefined;
      if (!a) {
        const users = Math.round(b.users * p);
        return { users, aha: Math.round((users * b.aha) / b.users) };
      }
      return {
        users: Math.round(a.users + (b.users - a.users) * p),
        aha: Math.round(a.aha + (b.aha - a.aha) * p),
      };
    };
    return {
      ...cur,
      w1: mix(prev.w1, cur.w1),
      w2: mix(prev.w2, cur.w2),
      w3: mix(prev.w3, cur.w3),
      control: mix(prev.control, cur.control)!,
    };
  })();

  const lit = (wave: Wave, rank: number) => {
    if (wave === "hold") return false;
    const at = WAVE_STEP[wave];
    const upTo = rolled ? rolledAt! : i;
    if (upTo !== at) return upTo > at;
    return rolled || !live || rank < portion(SIZE[wave], p);
  };
  const staffOn = (k: number) => (rolled ? rolledAt! >= INTERNAL_STEP : i > INTERNAL_STEP || (i === INTERNAL_STEP && (!live || k < portion(STAFF, p))));
  const flagOn = sIdx >= 1 && !rolled;
  const nOn = rolled ? 0 : CELLS.filter((c) => lit(c.wave, c.rank)).length;

  const pick = (l: Lens) => {
    sim.pause();
    setManual({ lens: l, at: i });
  };
  const rollback = () => {
    sim.pause();
    setRolledAt(i);
  };
  const status = rolled ? `Flag off · rolled back at “${STEPS[rolledAt!].label}”` : step.status;

  return (
    <section ref={sim.ref} className={`${s.world} ${s.exp}`} data-demo="" aria-label="Release console simulation: a feature flag rolled out by cohort in a fictional B2B SaaS product">
      <header className={s.top}>
        <span className={s.mark} aria-hidden="true" />
        <span className={s.crumb}>
          <b>fernbrook planner</b>
          <span>release 2026.12.3</span>
          <code>{FLAG}</code>
        </span>
        <span className={s.state} data-tone={rolled ? "rev" : flagOn ? "on" : "idle"}>
          <i aria-hidden="true" />
          <span>{status}</span>
        </span>
      </header>

      <div className={s.body}>
        <div className={s.spine} tabIndex={0} role="region" aria-label="Release steps (scrollable)">
          <ol aria-label="Release steps">
            {STEPS.map((st, k) => {
              const state = rolled && k > rolledAt! ? "held" : k < i ? "done" : k === i ? (live ? "now" : "done") : "next";
              return (
                <li key={st.id} data-state={state} data-cur={k === i ? "" : undefined}>
                  <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined}>
                    <span className={s.sn}>{String(k + 1).padStart(2, "0")}</span>
                    <span className={s.st}>
                      {st.label}
                      <small>{state === "held" ? "held · flag off" : st.detail}</small>
                    </span>
                    {k === i && live && <i className={s.sbar} style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={s.main}>
          <div className={s.fleet} role="img" aria-label={`${ACCOUNTS} trial accounts: ${nOn} with the flag on${rolled ? ", rolled back" : ""}; ${SIZE.hold} held out as control`}>
            <div className={s.fleetHead}>
              <span>Trial accounts</span>
              <b>
                {nOn} <small>/ {ACCOUNTS} on</small>
              </b>
            </div>
            <div className={s.cells}>
              {CELLS.map((c, k) => {
                const on = lit(c.wave, c.rank);
                return <i key={k} data-s={c.wave === "hold" ? "hold" : on ? (rolled ? "rev" : c.wave) : "off"} />;
              })}
            </div>
            <div className={s.fleetFoot}>
              <span className={s.staff}>
                Staff
                <span className={s.staffCells}>
                  {Array.from({ length: STAFF }, (_, k) => (
                    <i key={k} data-s={staffOn(k) ? (rolled ? "rev" : "staff") : "off"} />
                  ))}
                </span>
              </span>
              <ul className={s.legend}>
                <li data-s="w1">Wave 1 · 10</li>
                <li data-s="w2">Wave 2 · 15</li>
                <li data-s="w3">Wave 3 · 146</li>
                <li data-s="hold">Held out · 9</li>
                {rolled && <li data-s="rev">Rolled back</li>}
              </ul>
            </div>
          </div>

          <div className={s.lensBar}>
            <Tabs<Lens>
              label="Console views"
              value={lens}
              onChange={pick}
              tabs={[
                { id: "rollout", label: "Activation by cohort" },
                { id: "journey", label: "Trial journey" },
                { id: "release", label: "Release" },
              ]}
            />
          </div>

          <div className={s.panel} role="tabpanel" aria-label={lens === "rollout" ? "Activation by cohort" : lens === "journey" ? "Trial journey" : "Release"}>
            {lens === "rollout" && <Rollout reading={reading} stage={stage} rolled={rolled} sim={sim} onRestore={() => setRolledAt(null)} />}
            {lens === "journey" && <Journey user={user} onUser={setUser} stage={stage} rolled={rolled} shown={i === TRACE_STEP && live ? portion(9, p * 1.15) : 9} />}
            {lens === "release" && <Release i={i} p={p} live={live} stage={stage} rolled={rolled} onRollback={rollback} onRestore={() => setRolledAt(null)} />}
          </div>
        </div>
      </div>

      <footer className={s.foot}>
        <span>Simulation · example data · Fernbrook Planner and every account are fictional</span>
        <Controls sim={sim} />
      </footer>
    </section>
  );
}

/* ---- Activation by cohort ---------------------------------------------- */

const NEXT: Record<Stage, { label: string; to: number } | null> = {
  none: { label: "Turn on for staff", to: INTERNAL_STEP },
  internal: { label: "Expand to 10 accounts", to: 5 },
  w1: { label: "Expand to 25 accounts", to: 6 },
  w2: { label: "Expand to all accounts", to: 8 },
  all: null,
};
const DECIDE: Record<Stage, string> = {
  none: "The flag is off for every account. Staff workspaces go first.",
  internal: "Staff workspaces only: a quality pass, not a measurement.",
  w1: "Early read. Twenty-four trial users is a small sample; wave 2 confirms or refutes it.",
  w2: "Both waves sit above the flag-off rate and every guardrail is in range.",
  all: "Everyone but nine accounts. The holdout stays as a standing control.",
};
const SCALE = 60;

function Rollout({ reading, stage, rolled, sim, onRestore }: { reading: Reading | null; stage: Stage; rolled: boolean; sim: Sim; onRestore: () => void }) {
  const ctrl = reading ? rate(reading.control) : null;
  const ex = reading ? exposed(reading) : null;
  const on = ex ? rate(ex) : null;
  const d = diff(on, ctrl);
  const rows: {
    id: string;
    label: string;
    acc: string;
    c?: Count;
    note?: string;
  }[] = [
    {
      id: "staff",
      label: "Internal",
      acc: `${STAFF} staff`,
      note: reading?.staff != null || STAGES.indexOf(stage) > 1 ? "quality pass · not measured" : undefined,
    },
    { id: "w1", label: "Wave 1", acc: "10 accounts", c: reading?.w1 },
    { id: "w2", label: "Wave 2", acc: "15 accounts", c: reading?.w2 },
    { id: "w3", label: "Wave 3", acc: "146 accounts", c: reading?.w3 },
    {
      id: "ctrl",
      label: "Flag off",
      acc: `${rolled ? ACCOUNTS : ACCOUNTS - onAccounts(stage)} accounts now`,
      c: reading?.control,
    },
  ];
  const next = NEXT[stage];
  const g = reading?.guard;
  return (
    <div className={s.roll}>
      <div className={s.bars}>
        <div className={s.barsHead}>
          <span>Cohort</span>
          <span>Trial users</span>
          <span>plan.shared</span>
          <span>Activation · within 7 days</span>
        </div>
        <ol className={s.rows}>
          {rows.map((r) => {
            const v = rate(r.c);
            return (
              <li key={r.id} data-c={r.id} data-empty={!r.c && !r.note ? "" : undefined} data-nocount={!r.c ? "" : undefined}>
                <span className={s.coh}>
                  <i aria-hidden="true" />
                  <b>{r.label}</b>
                  <small>{r.acc}</small>
                </span>
                <span className={s.num}>{r.c ? fmt(r.c.users) : "—"}</span>
                <span className={s.num}>{r.c ? fmt(r.c.aha) : "—"}</span>
                <span className={s.track} style={v != null ? ({ "--w": `${Math.min(100, (v / SCALE) * 100)}%` } as CSSProperties) : undefined}>
                  {ctrl != null && <i className={s.tick} style={{ left: `${(ctrl / SCALE) * 100}%` }} aria-hidden="true" />}
                  {v != null ? (
                    <>
                      <i className={s.fill} />
                      <em>{pct(v)}</em>
                    </>
                  ) : (
                    <em className={s.wait}>{r.note ?? (stage === "none" ? "flag off" : "not exposed yet")}</em>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
        <p className={s.def}>Activation: a trial user shares a plan with a teammate within 7 days of signup. Counts are cumulative since the flag went on; the dashed line is the flag-off rate.</p>
      </div>

      <div className={s.sum} role="group" aria-label="Reading and decision">
        <div className={s.sumTop}>
          <div>
            <span className={s.k}>Flag on</span>
            <b className={s.big}>{pct(on)}</b>
            <small>{ex && ex.users ? `${fmt(ex.aha)} of ${fmt(ex.users)} trial users` : "no exposed trials yet"}</small>
          </div>
          <div>
            <span className={s.k}>Flag off</span>
            <b className={s.mid}>{pct(ctrl)}</b>
            <small>{reading ? `${fmt(reading.control.aha)} of ${fmt(reading.control.users)}` : "—"}</small>
          </div>
        </div>
        <p className={s.delta}>
          <span>Difference</span>
          <b data-up={d != null ? "" : undefined}>{d == null ? "—" : `+${d.toFixed(1)} pts`}</b>
        </p>
        <dl className={s.guard}>
          <div>
            <dt>Setup, median</dt>
            <dd>{g ? `${g[0]} · off ${g[1]}` : "—"}</dd>
          </div>
          <div>
            <dt>Tickets / 100 trials</dt>
            <dd>{g ? `${g[2]} · off ${g[3]}` : "—"}</dd>
          </div>
          <div>
            <dt>Client errors</dt>
            <dd>{g ? `${g[4]} · budget 0.50%` : "—"}</dd>
          </div>
        </dl>
        <p className={s.decide}>{rolled ? `Flag off for every account. The readings stay frozen where the rollback happened.` : DECIDE[stage]}</p>
        {rolled ? (
          <button type="button" className={s.act} onClick={onRestore}>
            Restore the rollout
          </button>
        ) : (
          <button type="button" className={s.act} data-primary="" disabled={!next} onClick={() => next && sim.go(next.to)}>
            {next ? `${next.label} →` : "Fully rolled out"}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---- Trial journey -------------------------------------------------------- */

type UserId = "maya" | "theo" | "ines";
type JRow = [time: string, lane: "p" | "m", label: string, state: "event" | "aha" | "fired" | "down", why: string];

function Journey({ user, onUser, stage, rolled, shown }: { user: UserId; onUser: (u: UserId) => void; stage: Stage; rolled: boolean; shown: number }) {
  const u = USERS.find((x) => x.id === user)!;
  const on = !rolled && STAGES.indexOf(stage) >= STAGES.indexOf(u.wave === "w3" ? "all" : u.wave);
  const rows = on ? u.on : u.off;
  const aha = rows.find((r) => r[3] === "aha");
  const fired = rows.filter((r) => r[3] === "fired").length;
  const down = rows.filter((r) => r[3] === "down").length;
  const waveName = u.wave === "w1" ? "wave 1" : u.wave === "w2" ? "wave 2" : "wave 3";
  return (
    <div className={s.jour}>
      <div className={s.jHead}>
        <Segmented<UserId>
          label="Trial user"
          value={user}
          onChange={onUser}
          options={USERS.map((x) => ({
            id: x.id,
            label: x.name.split(" ")[0],
          }))}
        />
        <p className={s.who}>
          <b>{u.name}</b> · {u.org} · {waveName} ·{" "}
          <span data-on={on ? "" : undefined}>{on ? "flag on: sees the setup checklist" : rolled ? "flag off: rolled back" : "flag off: account not in the rollout yet"}</span>
        </p>
        <dl className={s.jStats}>
          <div>
            <dt>Reached value</dt>
            <dd>{aha ? aha[4].replace("plan.shared · ", "").replace(" after signup", "") : "not in 7 days"}</dd>
          </div>
          <div>
            <dt>Messages fired</dt>
            <dd>{fired}</dd>
          </div>
          <div>
            <dt>Stood down</dt>
            <dd>{down}</dd>
          </div>
        </dl>
      </div>
      <div className={s.jList} key={`${user}-${on}`} tabIndex={0} role="region" aria-label={`${u.name}'s trial, signup to plan.shared (scrollable)`}>
        <ol>
          {rows.map((r, k) => (
            <li key={k} data-lane={r[1]} data-st={r[3]} data-hidden={k >= shown ? "" : undefined} aria-hidden={k >= shown ? true : undefined}>
              <time>{r[0]}</time>
              <span className={s.lane}>{r[1] === "p" ? "Product" : "Message"}</span>
              <span className={s.jl}>
                <b>{r[2]}</b>
                <small>{r[4]}</small>
              </span>
              <span className={s.chip}>{r[3] === "aha" ? "aha" : r[3] === "down" ? "stood down" : r[3]}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className={s.def}>Every message checks the user&apos;s product events before it sends, and stands down when its reason no longer applies.</p>
    </div>
  );
}

/* ---- Release --------------------------------------------------------------- */

const CHECKS: [string, string][] = [
  ["Typecheck", "tsc · 0 errors"],
  ["Unit tests", "212 / 212"],
  ["End-to-end", "18 / 18 flows"],
  ["Accessibility", "axe · 0 serious"],
  ["Bundle", "+3.1 kB · budget 10 kB"],
  ["Migrations", "none required"],
];
const RULES: { who: string; n: string; from: Stage }[] = [
  { who: "Staff workspaces", n: `${STAFF}`, from: "internal" },
  { who: "Wave 1", n: "10", from: "w1" },
  { who: "Wave 2", n: "15", from: "w2" },
  { who: "Wave 3", n: "146", from: "all" },
  { who: "Holdout", n: "9", from: "none" },
];

function Release({ i, p, live, stage, rolled, onRollback, onRestore }: { i: number; p: number; live: boolean; stage: Stage; rolled: boolean; onRollback: () => void; onRestore: () => void }) {
  const checksDone = i > 1 ? 6 : i === 1 ? (live ? portion(6, p) : 6) : 0;
  const previewState = i > 2 || (i === 2 && (!live || p > 0.55)) ? "live" : i === 2 ? "deploying" : "waiting";
  const flagExists = i >= 3;
  const sIdx = STAGES.indexOf(stage);
  return (
    <div className={s.rel} tabIndex={0} role="region" aria-label="Release details (scrollable)">
      <section className={s.card} aria-label="Commit and checks">
        <h3>
          Commit <code>{COMMIT}</code>
        </h3>
        <p className={s.msg}>Add setup checklist v2 behind {FLAG}</p>
        <p className={s.meta}>main · 9 files · +412 −38</p>
        <ul className={s.checks}>
          {CHECKS.map(([k, v], n) => {
            const st = n < checksDone ? "ok" : i === 1 ? "run" : "wait";
            return (
              <li key={k} data-st={st}>
                <i aria-hidden="true" />
                <span>{k}</span>
                <em>{st === "ok" ? v : st === "run" ? "running" : "queued"}</em>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.card} aria-label="Preview">
        <h3>
          Preview{" "}
          <span className={s.pill} data-st={previewState}>
            {previewState}
          </span>
        </h3>
        <div className={s.url}>
          <i aria-hidden="true" />
          <code>{PREVIEW}</code>
        </div>
        <div className={s.mock} aria-label="Preview of the setup checklist" role="img">
          <b>Get your team planning</b>
          {["Create a workspace", "Connect a calendar", "Create a first plan", "Invite a teammate", "Share the plan"].map((t, n) => (
            <span key={t} data-done={n < 2 ? "" : undefined}>
              <i aria-hidden="true" />
              {t}
            </span>
          ))}
          <em>2 of 5</em>
        </div>
        <pre className={s.code} aria-label="Flag check in the product code">
          <code>{`if (flags.on("${FLAG}", { account }))\n  return <SetupChecklist />;\ntrack("plan.shared", { account, user });`}</code>
        </pre>
      </section>

      <section className={s.card} aria-label="Feature flag and rollback">
        <h3>
          Flag <code>{FLAG}</code>
        </h3>
        <p className={s.meta}>{flagExists ? `boolean · default off · ${rolled ? "killed" : sIdx >= 1 ? "targeting on" : "no targets yet"}` : "not created yet"}</p>
        <ul className={s.rules}>
          {RULES.map((r) => {
            const on = flagExists && !rolled && r.from !== "none" && sIdx >= STAGES.indexOf(r.from);
            return (
              <li key={r.who} data-on={on ? "" : undefined}>
                <span>{r.who}</span>
                <small>{r.n}</small>
                <em>{on ? "on" : "off"}</em>
              </li>
            );
          })}
        </ul>
        {rolled ? (
          <>
            <p className={s.log} data-rev="">
              Flag off for every account on its next evaluation. No redeploy; the commit stays in main.
            </p>
            <button type="button" className={s.act} onClick={onRestore}>
              Restore the rollout
            </button>
          </>
        ) : (
          <>
            <p className={s.log}>{sIdx >= 1 ? "Rollback turns the flag off for everyone in one switch. No redeploy." : "Nothing to roll back while the flag is off."}</p>
            <button type="button" className={s.act} data-danger="" disabled={sIdx < 1} onClick={onRollback}>
              Roll back: flag off
            </button>
          </>
        )}
      </section>
    </div>
  );
}

/* ---- Example trial users (fictional, example data) ---------------------- */

const USERS: {
  id: UserId;
  name: string;
  org: string;
  wave: Exclude<Wave, "hold">;
  on: JRow[];
  off: JRow[];
}[] = [
  {
    id: "maya",
    name: "Maya Okafor",
    org: "Harbor Lane Studio",
    wave: "w1",
    on: [
      ["D0 09:12", "p", "Signed up · 14-day trial", "event", "workspace created"],
      ["D0 09:13", "p", "Setup checklist shown", "event", "flag on · 5 steps"],
      ["D0 09:15", "m", "Welcome email", "fired", "sent on signup"],
      ["D0 09:31", "p", "Calendar connected", "event", "checklist 2 of 5"],
      ["D0 10:05", "p", "First plan created", "event", "checklist 4 of 5"],
      ["D1 09:00", "m", "Setup reminder", "down", "checklist 4 of 5 done"],
      ["D1 11:30", "p", "Plan shared with a teammate", "aha", "plan.shared · 26 h after signup"],
      ["D2 09:00", "m", "Invite-your-team nudge", "down", "a teammate already has the plan"],
      ["D3 09:00", "m", "What to try next", "fired", "moved to the activated track"],
    ],
    off: [
      ["D0 09:12", "p", "Signed up · 14-day trial", "event", "workspace created"],
      ["D0 09:13", "p", "Empty workspace shown", "event", "flag off · previous onboarding"],
      ["D0 09:15", "m", "Welcome email", "fired", "sent on signup"],
      ["D1 09:00", "m", "Setup reminder", "fired", "no plan yet"],
      ["D2 16:30", "p", "First plan created", "event", "no checklist"],
      ["D3 09:00", "m", "Invite-your-team nudge", "fired", "plan not shared"],
      ["D4 14:10", "p", "Plan shared with a teammate", "aha", "plan.shared · 101 h after signup"],
      ["D5 09:00", "m", "Sales-assist task", "down", "activated before day 5"],
      ["D5 09:00", "m", "What to try next", "fired", "moved to the activated track"],
    ],
  },
  {
    id: "theo",
    name: "Theo Brandt",
    org: "Pinecrest Survey Co.",
    wave: "w2",
    on: [
      ["D0 14:40", "p", "Signed up · 14-day trial", "event", "workspace created"],
      ["D0 14:41", "p", "Setup checklist shown", "event", "flag on · 5 steps"],
      ["D0 14:43", "m", "Welcome email", "fired", "sent on signup"],
      ["D1 09:00", "m", "Setup reminder", "fired", "checklist 1 of 5"],
      ["D1 10:20", "p", "Project template imported", "event", "checklist 3 of 5"],
      ["D2 09:00", "m", "Invite-your-team nudge", "fired", "no teammate yet"],
      ["D2 15:05", "p", "Plan shared with a teammate", "aha", "plan.shared · 48 h after signup"],
      ["D3 09:00", "m", "What to try next", "fired", "moved to the activated track"],
      ["D5 09:00", "m", "Sales-assist task", "down", "activated before day 5"],
    ],
    off: [
      ["D0 14:40", "p", "Signed up · 14-day trial", "event", "workspace created"],
      ["D0 14:41", "p", "Empty workspace shown", "event", "flag off · previous onboarding"],
      ["D0 14:43", "m", "Welcome email", "fired", "sent on signup"],
      ["D1 09:00", "m", "Setup reminder", "fired", "no plan yet"],
      ["D2 09:00", "m", "Invite-your-team nudge", "down", "no plan to share yet"],
      ["D3 11:15", "p", "First plan created", "event", "not shared"],
      ["D5 09:00", "m", "Sales-assist task", "fired", "no plan.shared by day 5"],
      ["D6 09:00", "m", "Trial check-in email", "fired", "still not activated"],
      ["D7 14:40", "p", "Activation window closed", "event", "no plan.shared in 7 days"],
    ],
  },
  {
    id: "ines",
    name: "Ines Duarte",
    org: "Alder & Finch",
    wave: "w3",
    on: [
      ["D0 09:05", "p", "Signed up · 14-day trial", "event", "workspace created"],
      ["D0 09:06", "p", "Setup checklist shown", "event", "flag on · 5 steps"],
      ["D0 09:08", "m", "Welcome email", "fired", "sent on signup"],
      ["D0 11:30", "p", "Three teammates invited", "event", "checklist 3 of 5"],
      ["D0 15:52", "p", "Plan shared with a teammate", "aha", "plan.shared · 7 h after signup"],
      ["D1 09:00", "m", "Setup reminder", "down", "checklist complete"],
      ["D1 09:00", "m", "What to try next", "fired", "moved to the activated track"],
      ["D2 09:00", "m", "Invite-your-team nudge", "down", "team already invited"],
      ["D5 09:00", "m", "Sales-assist task", "down", "activated before day 5"],
    ],
    off: [
      ["D0 09:05", "p", "Signed up · 14-day trial", "event", "workspace created"],
      ["D0 09:06", "p", "Empty workspace shown", "event", "flag off · previous onboarding"],
      ["D0 09:08", "m", "Welcome email", "fired", "sent on signup"],
      ["D0 13:20", "p", "First plan created", "event", "no checklist"],
      ["D1 09:00", "m", "Setup reminder", "down", "a plan already exists"],
      ["D2 09:00", "m", "Invite-your-team nudge", "fired", "plan not shared"],
      ["D2 17:40", "p", "Plan shared with a teammate", "aha", "plan.shared · 57 h after signup"],
      ["D3 09:00", "m", "What to try next", "fired", "moved to the activated track"],
      ["D5 09:00", "m", "Sales-assist task", "down", "activated before day 5"],
    ],
  },
];
