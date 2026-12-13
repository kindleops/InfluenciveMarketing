"use client";

import { useEffect, useState } from "react";
import s from "./hero.module.css";

/* "Tonight at the house": the operations behind the lit windows, one line at
   a time. Server-rendered with the first line; cycles only when motion is
   allowed, and can be paused. Example data. */
const LINES: [string, string][] = [
  ["21:24", "Mrs Hart's car is ten minutes out. The porter is at the door and her supper is started."],
  ["21:00", "Turn-down in Room 304; the fire is lit, the flowers checked."],
  ["20:50", "Six arrivals tonight: four in, two on the road, both expected by name."],
  ["21:34", "Welcomed at the door by name. No forms at the desk."],
];

export function Ticker() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (paused || reduced) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") setI((n) => (n + 1) % LINES.length);
    }, 5200);
    return () => clearInterval(id);
  }, [paused, reduced]);

  const [t, text] = LINES[i];
  return (
    <div className={s.ticker} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <p className={s.tickLab}>Tonight at the house</p>
      <p className={s.tickLine} key={i}>
        <span className={s.tickT}>{t}</span>
        <span>{text}</span>
      </p>
      <div className={s.tickCtl}>
        <button type="button" onClick={() => setI((n) => (n + LINES.length - 1) % LINES.length)} aria-label="Previous note">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
        </button>
        {!reduced && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Resume the notes" : "Pause the notes"}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? "M5 3l8 5-8 5z" : "M5.5 3v10M10.5 3v10"} /></svg>
          </button>
        )}
        <button type="button" onClick={() => setI((n) => (n + 1) % LINES.length)} aria-label="Next note">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
        </button>
      </div>
    </div>
  );
}
