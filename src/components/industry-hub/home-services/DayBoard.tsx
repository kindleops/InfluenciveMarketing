"use client";

import { useState } from "react";
import s from "./dayboard.module.css";

/*
 * How the services connect, shown as what they share: the day's dispatch
 * board. Every job on it came from somewhere, the map listing, an ad, the
 * call agent at night, a member's tune-up, and carries that source to the
 * invoice. The visitor picks a source and sees its jobs and what they
 * sold. Kettlerock and its technicians are fictional; the figures are its
 * working data.
 */

type Source = "Maps & search" | "Local ads" | "Call agent" | "Members";
const SOURCES: Source[] = ["Maps & search", "Local ads", "Call agent", "Members"];
const TECHS = ["Luis", "Dana", "Marcus", "Ivy"];
type Job = { tech: number; start: number; len: number; what: string; src: Source; sold: number };
const JOBS: Job[] = [
  { tech: 0, start: 0, len: 2, what: "No heat · Clintonville", src: "Call agent", sold: 412 },
  { tech: 0, start: 2, len: 2, what: "Tune-up · Bexley", src: "Members", sold: 0 },
  { tech: 0, start: 5, len: 3, what: "Furnace estimate · Hilliard", src: "Local ads", sold: 5940 },
  { tech: 1, start: 0, len: 3, what: "Water heater · Dublin", src: "Maps & search", sold: 2180 },
  { tech: 1, start: 4, len: 2, what: "Drain clog · Grandview", src: "Local ads", sold: 289 },
  { tech: 2, start: 1, len: 2, what: "Tune-up · Worthington", src: "Members", sold: 0 },
  { tech: 2, start: 3, len: 2, what: "No heat · Westerville", src: "Maps & search", sold: 356 },
  { tech: 2, start: 6, len: 2, what: "Thermostat · Upper Arlington", src: "Maps & search", sold: 198 },
  { tech: 3, start: 0, len: 2, what: "Leak · German Village", src: "Call agent", sold: 274 },
  { tech: 3, start: 3, len: 3, what: "Tune-up and filter · Gahanna", src: "Members", sold: 96 },
];
const HOURS = ["8", "9", "10", "11", "12", "1", "2", "3"];

export function DayBoard() {
  const [pick, setPick] = useState<Source | null>(null);
  const shown = pick ? JOBS.filter((j) => j.src === pick) : JOBS;
  const total = shown.reduce((a, j) => a + j.sold, 0);
  return (
    <article className={s.board} aria-label="One day's dispatch board, by where each job came from">
      <header className={s.head}>
        <p className={s.word}>KETTLEROCK</p>
        <p className={s.meta}>Dispatch · Tue, Jan 18, 2028 · overnight low 7°F</p>
      </header>
      <div className={s.filters} role="group" aria-label="Where the job came from">
        <button type="button" className={s.f} aria-pressed={pick === null} onClick={() => setPick(null)}>
          All sources
        </button>
        {SOURCES.map((src) => (
          <button key={src} type="button" className={s.f} aria-pressed={pick === src} onClick={() => setPick(src)}>
            {src}
          </button>
        ))}
      </div>
      <div className={s.grid}>
        <div className={s.hours} aria-hidden="true">
          <span />
          {HOURS.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        {TECHS.map((t, ti) => (
          <div key={t} className={s.lane}>
            <span className={s.tech}>{t}</span>
            <div className={s.track}>
              {JOBS.filter((j) => j.tech === ti).map((j) => (
                <span
                  key={j.what}
                  className={s.job}
                  data-src={j.src}
                  data-dim={pick && j.src !== pick ? "" : undefined}
                  style={{ gridColumn: `${j.start + 1} / span ${j.len}` }}
                >
                  {j.what}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className={s.foot}>
        <span>
          {shown.length} {shown.length === 1 ? "job" : "jobs"}
          {pick ? ` from ${pick.toLowerCase()}` : " today"}
        </span>
        <b>${total.toLocaleString("en-US")} sold</b>
      </p>
    </article>
  );
}
