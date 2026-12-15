"use client";

import { memo, type CSSProperties } from "react";
import { useLive, useTimeline, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { TransportM } from "./controls";
import s from "./pipe.module.css";

/*
 * Every change, checked: a CI instrument. One pull request moves through
 * eight checks, drawn on a real time axis. The accessibility check fails on
 * an unnamed icon button, the fix is pushed, the checks run again (the
 * unchanged ones from cache, so the first run stays visible as a ghost), a
 * person reviews it and it is ready to merge. Nothing here is deployed; it is
 * an illustration of the gate, and every timing is invented.
 */

const BEATS = [
  { id: "push", label: "A change is pushed", dur: 1.6 },
  { id: "lint", label: "Lint", dur: 1.2 },
  { id: "types", label: "Typecheck", dur: 1.2 },
  { id: "unit", label: "Unit tests", dur: 1.5 },
  { id: "evals", label: "Evals", dur: 1.7 },
  { id: "a11y", label: "Accessibility fails", dur: 2.4 },
  { id: "fix", label: "The fix is pushed", dur: 3.2 },
  { id: "rerun", label: "Checks run again", dur: 2.8 },
  { id: "perf", label: "Performance budgets", dur: 1.6 },
  { id: "preview", label: "Preview build", dur: 1.6 },
  { id: "review", label: "A person reviews", dur: 3 },
  { id: "ready", label: "Ready to merge", dur: 2.6 },
] as const;

const CHECKS = [
  { k: "Lint", ok: "0 problems" },
  { k: "Typecheck", ok: "0 errors" },
  { k: "Unit tests", ok: "214 passed" },
  { k: "Evals", ok: "48 of 48 cases" },
  { k: "Accessibility", ok: "0 violations" },
  { k: "Performance", ok: "within budget" },
  { k: "Preview build", ok: "built in 41 s" },
  { k: "Review", ok: "approved" },
];

/** Seconds on the run's clock: [start, end] per check. Run 1 stops at the failure. */
const RUN1: [number, number][] = [
  [0, 9.2],
  [9.2, 23.8],
  [23.8, 61.9],
  [61.9, 113.9],
  [113.9, 135],
];
const RUN2: [number, number][] = [
  [0, 0.4],
  [0.4, 0.8],
  [0.8, 1.4],
  [1.4, 1.9],
  [1.9, 22.7],
  [22.7, 39.8],
  [39.8, 80.8],
  [80.8, 150],
];
const AXIS = 150;

type CS = "queued" | "run" | "ok" | "fail" | "wait" | "cached";

function derive(i: number, p: number) {
  const st: CS[] = CHECKS.map(() => "queued");
  const detail: string[] = CHECKS.map(() => "");
  const run = (k: number, a = 0.1, b = 0.72) => {
    if (p < a) return;
    st[k] = p < b ? "run" : "ok";
  };
  // First run: lint..a11y in beats 1..5
  for (let k = 0; k < 5; k++) {
    const beat = k + 1;
    if (i > beat || (i >= 6 && k < 4)) st[k] = "ok";
    else if (i === beat) run(k);
  }
  if (i === 5 && p >= 0.62) st[4] = "fail";
  if (i === 6) st[4] = "fail";
  if (i >= 7) {
    if (i === 7) {
      for (let k = 0; k < 4; k++) {
        const a = 0.04 + k * 0.08;
        st[k] = p < a ? "queued" : p < a + 0.07 ? "run" : "cached";
      }
      st[4] = "queued";
      if (p >= 0.38) st[4] = p < 0.82 ? "run" : "ok";
    } else for (let k = 0; k < 5; k++) st[k] = k < 4 ? "cached" : "ok";
  }
  if (i === 8) run(5);
  if (i > 8) st[5] = "ok";
  if (i === 9) run(6);
  if (i > 9) st[6] = "ok";
  if (i === 10) st[7] = p < 0.62 ? "wait" : "ok";
  if (i > 10) st[7] = "ok";
  st.forEach((x, k) => {
    detail[k] = x === "ok" || x === "cached" ? CHECKS[k].ok : x === "fail" ? "1 violation" : x === "run" ? "running" : x === "wait" ? "awaiting a person" : "queued";
  });
  return { st, detail };
}

/** The run being drawn and the playhead on its clock, in seconds. */
function clock(i: number, p: number): { run: 1 | 2; t: number; rewind: number } {
  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
  if (i === 0) return { run: 1, t: 0, rewind: 0 };
  if (i >= 1 && i <= 4) return { run: 1, t: lerp(RUN1[i - 1][0], RUN1[i - 1][1], span(p, 0.1, 0.72)), rewind: 0 };
  if (i === 5) return { run: 1, t: lerp(RUN1[4][0], RUN1[4][1], span(p, 0.1, 0.62)), rewind: 0 };
  if (i === 6) {
    const r = ease(span(p, 0.55, 0.9));
    return p < 0.9 ? { run: 1, t: 135 * (1 - r), rewind: r } : { run: 2, t: 0, rewind: 0 };
  }
  if (i === 7) return { run: 2, t: p < 0.38 ? lerp(0, 1.9, span(p, 0.04, 0.36)) : lerp(1.9, 22.7, span(p, 0.38, 0.82)), rewind: 0 };
  if (i === 8) return { run: 2, t: lerp(22.7, 39.8, span(p, 0.1, 0.72)), rewind: 0 };
  if (i === 9) return { run: 2, t: lerp(39.8, 80.8, span(p, 0.1, 0.72)), rewind: 0 };
  return { run: 2, t: 80.8, rewind: 0 };
}

function consoleLine(i: number, p: number): { tone: "dim" | "err" | "ok" | "wait" | "diff"; text: string[] } {
  if (i === 0) return { tone: "dim", text: [`git push origin feat/quick-assign · a41c9e2 · 8 checks queued`] };
  if (i >= 1 && i <= 4) return { tone: "dim", text: [`running ${CHECKS[i - 1].k.toLowerCase()} on a41c9e2…`] };
  if (i === 5) return p < 0.62 ? { tone: "dim", text: ["axe-core · scanning 6 routes in the preview build…"] } : { tone: "err", text: [`button-name · ArrivalRow.tsx:24 · <IconButton icon="car" /> has no accessible name`] };
  if (i === 6)
    return {
      tone: "diff",
      text: [`- <IconButton icon="car" />`, `+ <IconButton icon="car" label={\`Send a car for \${stay.guest}\`} />`],
    };
  if (i === 7) return p < 0.82 ? { tone: "dim", text: ["re-running on b7d03f1 · unchanged steps reuse their cache"] } : { tone: "ok", text: ["axe-core · 0 violations on 6 routes"] };
  if (i === 8) return { tone: p < 0.72 ? "dim" : "ok", text: [p < 0.72 ? "measuring against the agreed budgets…" : "largest paint 1.8 s of 2.5 s · script 142 kB of 170 kB"] };
  if (i === 9) return { tone: p < 0.72 ? "dim" : "ok", text: [p < 0.72 ? "building preview for b7d03f1…" : "preview ready · pr-418.hollowmere.example"] };
  if (i === 10) return p < 0.62 ? { tone: "wait", text: ["review requested · a named reviewer owns the merge"] } : { tone: "ok", text: ["reviewer approved · “Label reads well with a screen reader.”"] };
  return { tone: "ok", text: ["8 of 8 checks passed on b7d03f1 · ready to merge"] };
}

const fmt = (t: number) => {
  const m = Math.floor(t / 60);
  const sec = t - m * 60;
  return `${String(m).padStart(2, "0")}:${sec.toFixed(1).padStart(4, "0")}`;
};
const secs = (x: number) => `${x.toFixed(1)} s`;
const X = (t: number) => `${(Math.max(0, Math.min(AXIS, t)) / AXIS) * 100}%`;

/* ---- Static markup, built once ------------------------------------------- */

const CAPTION = (
  <figcaption className={s.sr}>
    <span id="pipe-name">Checks every change goes through</span>
    <span id="pipe-sum">A pull request runs lint, typecheck, unit tests, evals, accessibility, performance budgets, a preview build and a person&apos;s review, drawn on a time axis in seconds. In this illustration the accessibility check fails on an unnamed icon button, a fix is pushed, the checks run again with unchanged steps reused from cache, a reviewer approves, and the change is ready to merge.</span>
  </figcaption>
);

const PR = (
  <div className={s.pr}>
    <span className={s.prN}>PR 418</span>
    <b className={s.title}>Quick assign from the arrivals list</b>
    <span className={s.branch}>
      feat/quick-assign <i>→</i> main · 3 files · +41 −6
    </span>
  </div>
);

const AXIS_ROW = (
  <div className={s.axisRow}>
    <span className={s.colH}>Check</span>
    <span className={s.axis}>
      {[0, 30, 60, 90, 120, 150].map((v) => (
        <i key={v} style={{ left: X(v) }}>
          {v === 150 ? "150 s" : v}
        </i>
      ))}
    </span>
    <span className={s.colH} data-r="">
      Time
    </span>
    <span className={s.colH}>Result</span>
  </div>
);

const DISCLOSURE = <Synthetic>Illustrative pipeline · fictional change and timings · nothing is deployed</Synthetic>;

export function Pipeline() {
  const { ref, active, reduced } = useLive<HTMLElement>(1);
  const tl = useTimeline(BEATS, { active, reduced, hold: 3 });
  const { i, p } = tl;
  const { st } = derive(i, p);
  const { run, t, rewind } = clock(i, p);
  const fixed = i >= 6 && (i > 6 || p >= 0.35);
  const line = consoleLine(i, p);
  const ready = i === 11;
  const review = i === 10 ? span(p, 0, 0.62) : i > 10 ? 1 : 0;
  const failing = st.includes("fail");
  const verdict = ready ? "Ready to merge" : failing ? (fixed ? "Fix pushed" : "Changes needed") : st[7] === "wait" ? "Awaiting review" : i === 0 ? "Pushed" : "Checks running";
  const passed = st.filter((x) => x === "ok" || x === "cached").length;

  /** The bar for check k on the current run, and the ghost of run 1 under it. */
  const bar = (k: number): { a: number; b: number; s: CS } | null => {
    const R = run === 1 ? RUN1 : RUN2;
    if (k >= R.length) return null;
    if (k === 7) return review > 0 ? { a: R[7][0], b: R[7][0] + (R[7][1] - R[7][0]) * (st[7] === "ok" ? 1 : review), s: st[7] } : null;
    const [a, b] = R[k];
    if (t <= a && !(st[k] === "ok" || st[k] === "cached" || st[k] === "fail")) return null;
    const end = st[k] === "run" ? Math.max(a + 0.25, Math.min(b, t)) : b;
    return { a, b: end, s: st[k] };
  };
  const ghost = run === 2 || rewind > 0;

  return (
    <figure ref={ref} className={s.root} data-active={active || undefined} aria-labelledby="pipe-name" aria-describedby="pipe-sum">
      {CAPTION}
      <div className={s.card} aria-hidden="true" data-ready={ready || undefined}>
        <div className={s.head}>
          {PR}
          <div className={s.commits}>
            <span className={s.sha} data-old={fixed || undefined}>
              a41c9e2
            </span>
            <span className={s.arrow} data-on={fixed || undefined}>
              →
            </span>
            <span className={s.sha} data-on={fixed || undefined}>
              b7d03f1
            </span>
          </div>
          <div className={s.readout}>
            <span className={s.roL}>{i >= 10 ? "Review" : `Run ${run}`}</span>
            <span className={s.roV}>{i >= 10 ? (ready ? "approved" : `${Math.round(review * 6)} min`) : fmt(t)}</span>
          </div>
          <span className={s.verdict} data-s={ready ? "ok" : failing ? "fail" : st[7] === "wait" ? "wait" : "run"}>
            <i />
            {verdict}
          </span>
        </div>

        <div className={s.chart} style={{ "--phk": Math.min(1, t / AXIS) } as CSSProperties} data-run={run}>
          {AXIS_ROW}
          <ol className={s.rows}>
            {CHECKS.map((c, k) => {
              const b = bar(k);
              const g = ghost && k < 5 ? RUN1[k] : null;
              const dur = b ? (k === 7 ? (st[7] === "ok" ? "6 min" : `${Math.round(review * 6)} min`) : secs(b.b - b.a)) : "–";
              return <RowM key={c.k} k={k} st={st[k]} a={b ? b.a : -1} b={b ? b.b : -1} bs={b ? b.s : null} ghost={g !== null} dur={dur} fail4={k === 4 && st[4] === "fail"} />;
            })}
          </ol>
          <span className={s.playhead} data-on={(i > 0 && i < 10) || undefined} data-rw={rewind > 0 || undefined}>
            <b>{t.toFixed(1)} s</b>
          </span>
        </div>

        <div className={s.foot2}>
          <div className={s.console} data-tone={line.tone}>
            {line.text.map((l, k) => (
              <div key={k} data-diff={line.tone === "diff" ? (l.startsWith("+") ? "add" : "del") : undefined}>
                {l}
              </div>
            ))}
          </div>
          <div className={s.tally}>
            <b>{passed}</b>
            <span>of 8 passed</span>
          </div>
        </div>
      </div>
      <div className={s.foot}>
        <TransportM label="Change pipeline" i={i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={BEATS[i].label} />
        {DISCLOSURE}
      </div>
    </figure>
  );
}

/** One check's row. Memoised: per frame only the running row and its bar change. */
const RowM = memo(function Row({ k, st, a, b, bs, ghost, dur, fail4 }: { k: number; st: CS; a: number; b: number; bs: CS | null; ghost: boolean; dur: string; fail4: boolean }) {
  const c = CHECKS[k];
  const g = ghost ? RUN1[k] : null;
  return (
    <li className={s.row} data-s={st}>
      <span className={s.name}>
        <Glyph s={st} />
        <span>{c.k}</span>
      </span>
      <span className={s.track}>
        {g ? <span className={s.ghost} data-fail={k === 4 || undefined} style={{ left: X(g[0]), width: X(g[1] - g[0]) }} /> : null}
        {bs ? (
          <span className={s.bar} data-s={bs} style={{ left: X(a), width: `max(3px, ${X(b - a)})` }}>
            {k === 7 && st === "ok" ? <span className={s.brk} /> : null}
          </span>
        ) : null}
        {fail4 ? <span className={s.failMark} style={{ left: X(RUN1[4][1]) }} /> : null}
      </span>
      <span className={s.dur}>
        {dur}
        {st === "cached" ? <small>cached</small> : null}
      </span>
      <span className={s.res}>{st === "ok" || st === "cached" ? c.ok : st === "fail" ? "1 violation" : st === "run" ? "running" : st === "wait" ? "awaiting a person" : "queued"}</span>
    </li>
  );
});

function Glyph({ s: st }: { s: CS }) {
  return (
    <svg viewBox="0 0 16 16" className={s.glyph} data-s={st}>
      {st === "ok" || st === "cached" ? <path d="m4.2 8.3 2.5 2.5 5.1-5.4" /> : st === "fail" ? <path d="m5 5 6 6M11 5l-6 6" /> : st === "wait" ? <path d="M8 4.5V8l2.4 1.6" /> : null}
      <circle cx="8" cy="8" r="6.6" />
    </svg>
  );
}
