"use client";

import type { CSSProperties } from "react";
import { useLive, useTimeline, span } from "../live/hooks";
import { Transport, Synthetic } from "../live/Controls";
import s from "./pipe.module.css";

/*
 * Every change, checked. One pull request moves through eight checks. The
 * accessibility check fails on an unnamed icon button, the fix is pushed,
 * the checks run again and pass, a person reviews it and it is ready to
 * merge. Nothing here is deployed; it is an illustration of the gate.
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

type CS = "queued" | "run" | "ok" | "fail" | "wait" | "cached";

function derive(i: number, p: number) {
  const st: CS[] = CHECKS.map(() => "queued");
  const detail: string[] = CHECKS.map(() => "");
  let pos = -0.6;
  const run = (k: number, a = 0.1, b = 0.72) => {
    if (p < a) return;
    st[k] = p < b ? "run" : "ok";
    pos = k;
  };
  // First run: lint..a11y in beats 1..5
  for (let k = 0; k < 5; k++) {
    const beat = k + 1;
    if (i > beat || (i >= 6 && k < 4)) {
      st[k] = "ok";
    } else if (i === beat) run(k);
  }
  if (i === 5) {
    if (p >= 0.62) st[4] = "fail";
    pos = 4;
  }
  if (i === 6) {
    st[4] = "fail";
    pos = 4 - span(p, 0.55, 0.9) * 4.6;
  }
  if (i >= 7) {
    if (i === 7) {
      pos = -0.6;
      for (let k = 0; k < 4; k++) {
        const a = 0.04 + k * 0.08;
        st[k] = p < a ? "queued" : p < a + 0.07 ? "run" : "cached";
        if (p >= a) pos = k;
      }
      st[4] = "queued";
      if (p >= 0.38) {
        st[4] = p < 0.82 ? "run" : "ok";
        pos = 4;
      }
    } else {
      for (let k = 0; k < 5; k++) st[k] = k < 4 ? "cached" : "ok";
    }
  }
  if (i === 8) run(5);
  if (i > 8) st[5] = "ok";
  if (i === 9) run(6);
  if (i > 9) st[6] = "ok";
  if (i === 10) {
    pos = 7;
    st[7] = p < 0.62 ? "wait" : "ok";
  }
  if (i > 10) {
    st[7] = "ok";
    pos = 7;
  }
  st.forEach((x, k) => {
    detail[k] = x === "ok" || x === "cached" ? (x === "cached" ? `${CHECKS[k].ok} · cached` : CHECKS[k].ok) : x === "fail" ? "1 violation" : x === "run" ? "running" : x === "wait" ? "awaiting a person" : "";
  });
  return { st, detail, pos };
}

function consoleLine(i: number, p: number): { tone: "dim" | "err" | "ok" | "wait" | "diff"; text: string[] } {
  if (i === 0) return { tone: "dim", text: [`git push origin feat/quick-assign · a41c9e2`] };
  if (i >= 1 && i <= 4) return { tone: "dim", text: [`running ${CHECKS[i - 1].k.toLowerCase()} on a41c9e2…`] };
  if (i === 5) return p < 0.62 ? { tone: "dim", text: ["axe-core · scanning 6 routes in the preview build…"] } : { tone: "err", text: [`button-name · JobRow.tsx:24 · <IconButton icon="assign" /> has no accessible name`] };
  if (i === 6)
    return {
      tone: "diff",
      text: [`- <IconButton icon="assign" />`, `+ <IconButton icon="assign" label={\`Assign \${job.title}\`} />`],
    };
  if (i === 7) return p < 0.82 ? { tone: "dim", text: ["re-running on b7d03f1 · unchanged steps reuse their cache"] } : { tone: "ok", text: ["axe-core · 0 violations on 6 routes"] };
  if (i === 8) return { tone: p < 0.72 ? "dim" : "ok", text: [p < 0.72 ? "measuring against the agreed budgets…" : "largest paint 1.8 s of 2.5 s · script 142 kB of 170 kB"] };
  if (i === 9) return { tone: p < 0.72 ? "dim" : "ok", text: [p < 0.72 ? "building preview for b7d03f1…" : "preview ready · pr-418.halden.example"] };
  if (i === 10) return p < 0.62 ? { tone: "wait", text: ["review requested · a named reviewer owns the merge"] } : { tone: "ok", text: ["reviewer approved · “Label reads well with a screen reader.”"] };
  return { tone: "ok", text: ["8 of 8 checks passed on b7d03f1 · ready to merge"] };
}

export function Pipeline() {
  const { ref, active, reduced } = useLive<HTMLElement>(1);
  const tl = useTimeline(BEATS, { active, reduced, hold: 3 });
  const { i, p } = tl;
  const { st, detail, pos } = derive(i, p);
  const fixed = i >= 6 && (i > 6 || p >= 0.35);
  const line = consoleLine(i, p);
  const ready = i === 11;

  return (
    <figure ref={ref} className={s.root} data-active={active || undefined} aria-labelledby="pipe-name" aria-describedby="pipe-sum">
      <figcaption className={s.sr}>
        <span id="pipe-name">Checks every change goes through</span>
        <span id="pipe-sum">A pull request runs lint, typecheck, unit tests, evals, accessibility, performance budgets, a preview build and a person&apos;s review. In this illustration the accessibility check fails on an unnamed icon button, a fix is pushed, the checks run again and pass, a reviewer approves, and the change is ready to merge.</span>
      </figcaption>
      <div className={s.card} aria-hidden="true" data-ready={ready || undefined}>
        <div className={s.change}>
          <span className={s.branch}>feat/quick-assign</span>
          <b className={s.title}>Quick assign from the job row</b>
          <span className={s.commits}>
            <span className={s.sha} data-old={fixed || undefined}>
              a41c9e2
            </span>
            <span className={s.arrow} data-on={fixed || undefined}>
              →
            </span>
            <span className={s.sha} data-on={fixed || undefined}>
              b7d03f1
            </span>
          </span>
          <span className={s.verdict} data-s={ready ? "ok" : st.includes("fail") ? "fail" : st[7] === "wait" ? "wait" : "run"}>
            {ready ? "Ready to merge" : st.includes("fail") ? (fixed ? "Fix pushed" : "Changes needed") : st[7] === "wait" ? "Awaiting review" : i === 0 ? "Pushed" : "Checks running"}
          </span>
        </div>
        <div className={s.trackWrap}>
          <ol className={s.track} style={{ "--pos": pos } as CSSProperties}>
            <span className={s.rail}>
              <i style={{ transform: `scaleX(${Math.max(0, Math.min(1, (pos + 0.5) / 8))})` }} data-fail={st.includes("fail") || undefined} />
            </span>
            <span className={s.token} data-fail={(i === 5 && p >= 0.62) || i === 6 || undefined} data-ok={ready || undefined} />
            {CHECKS.map((c, k) => (
              <li key={c.k} className={s.check} data-s={st[k]}>
                <span className={s.icon}>
                  <Icon s={st[k]} />
                </span>
                <span className={s.ck}>{c.k}</span>
                <span className={s.cd}>{detail[k] || " "}</span>
              </li>
            ))}
          </ol>
          <div className={s.console} data-tone={line.tone}>
            {line.text.map((l, k) => (
              <div key={k} data-diff={line.tone === "diff" ? (l.startsWith("+") ? "add" : "del") : undefined}>
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={s.foot}>
        <Transport label="Change pipeline" i={i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={BEATS[i].label} />
        <Synthetic>Illustrative pipeline · fictional change · nothing is deployed</Synthetic>
      </div>
    </figure>
  );
}

function Icon({ s: st }: { s: CS }) {
  if (st === "ok" || st === "cached")
    return (
      <svg viewBox="0 0 16 16">
        <path d="m4 8.3 2.6 2.6L12 5.4" />
      </svg>
    );
  if (st === "fail")
    return (
      <svg viewBox="0 0 16 16">
        <path d="m5 5 6 6M11 5l-6 6" />
      </svg>
    );
  if (st === "wait")
    return (
      <svg viewBox="0 0 16 16">
        <circle cx="8" cy="6" r="2.4" />
        <path d="M3.8 13c.6-2.2 2.2-3.3 4.2-3.3s3.6 1.1 4.2 3.3" />
      </svg>
    );
  return null;
}
