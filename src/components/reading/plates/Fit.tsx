"use client";

import { useEffect, useState } from "react";
import { Plate, usePhase } from "../Plate";
import { arrows } from "./arrows";
import { Win } from "./Win";
import s from "./fit.module.css";

/*
 * /guides/how-to-choose-a-marketing-agency: the guide's own table, "matching
 * the situation to the type of help", as a small tool. Pick the situation;
 * the kind of help that usually fits answers.
 */
const ROWS: [string, string][] = [
  ["One channel needs to perform better and strategy is clear", "A specialist agency or an experienced independent"],
  ["Several channels need to work as one system", "An integrated or full-service team with genuine depth in each area"],
  ["Direction is unclear or leadership is missing", "A strategic partner or fractional marketing leader, before execution"],
  ["A capable in-house team needs extra capacity or skills", "An agency model built around supporting your team, not replacing it"],
  ["A defined piece of work: a site, a rebrand, a launch", "A project engagement with a clear scope and end date"],
  ["Steady, predictable work in one discipline", "Possibly a hire rather than an agency"],
];

function Tool() {
  const phase = usePhase();
  const [picked, setPicked] = useState<number | null>(null);
  const [auto, setAuto] = useState(0);
  // Played once: the choice moves from the first situation to the second.
  useEffect(() => {
    if (phase !== "b") {
      const raf = requestAnimationFrame(() => setAuto(0));
      return () => cancelAnimationFrame(raf);
    }
    const t = window.setTimeout(() => setAuto(1), 120);
    return () => window.clearTimeout(t);
  }, [phase]);
  const at = picked ?? auto;
  return (
    <Win title="Which kind of help fits?" meta="From this guide">
      <div className={s.body}>
        <div className={s.list} role="radiogroup" aria-label="Your situation" onKeyDown={arrows(at, setPicked)}>
          {ROWS.map(([sit], i) => (
            <button key={sit} type="button" role="radio" aria-checked={at === i} tabIndex={at === i ? 0 : -1} className={s.opt} onClick={() => setPicked(i)}>
              <span className={s.dot} aria-hidden="true" />
              {sit}
            </button>
          ))}
        </div>
        <div className={s.answer} aria-live="polite">
          <span className={s.label}>Usually the better fit</span>
          {ROWS.map(([, fit], i) => (
            <p key={fit} className={s.fit} data-on={at === i ? "" : undefined} aria-hidden={at !== i}>
              {/* A hyphen is no place to break a line this large. */}
              {fit.split(/(\S+-\S+)/).map((part, n) => (n % 2 ? <span key={part}>{part}</span> : part))}
            </p>
          ))}
        </div>
      </div>
    </Win>
  );
}

export function FitPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="Matching your situation to the kind of help that fits" caption="Choose a situation. The guide’s answer for it follows." bare={bare}>
      <Tool />
    </Plate>
  );
}
