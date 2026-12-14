"use client";

import { useLive, useTimeline } from "./live/hooks";
import s from "./home.module.css";

/* How we work: five steps with one owner. A single thread of progress runs
   through them while the section is on screen, and stops on Operate, the
   step that never ends. Reduced motion shows all five complete. */
const STEPS = [
  ["Map", "We sit with the people doing the work and write down the process as it really runs, with its exceptions and costs.", "Process map signed off"],
  ["Prototype", "A working version on your real data, in front of the people who'll use it, before anything is hardened.", "Prototype in use"],
  ["Evaluate", "A test set from your own cases, scored. We tune until it clears the bar you set, or tell you it won't.", "Bar cleared"],
  ["Launch", "Shipped behind approvals and limits, with logs, alerts and a rollback, to a small group first.", "Live for a first group"],
  ["Operate", "Monitored, measured against the baseline and improved monthly, or handed over with the docs to run it.", "Improving monthly"],
] as const;
const BEATS = STEPS.map(([id]) => ({ id, dur: 1.6 }));

export function Cadence() {
  const { ref, active, reduced } = useLive<HTMLOListElement>(0.6);
  const tl = useTimeline(BEATS, { active, reduced, loop: false });
  return (
    <ol ref={ref} className={s.steps} role="list">
      {STEPS.map(([t, d, out], i) => {
        const state = i < tl.i || (i === tl.i && tl.p >= 1) ? "done" : i === tl.i ? "now" : "next";
        return (
          <li key={t} data-state={state} style={{ ["--p" as string]: i === tl.i ? tl.p : i < tl.i ? 1 : 0 }}>
            <span className={s.stepBar} aria-hidden="true" />
            <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
            <h3>{t}</h3>
            <p>{d}</p>
            <span className={s.stepOut}>{out}</span>
          </li>
        );
      })}
    </ol>
  );
}
