"use client";

import { useState, type CSSProperties } from "react";
import { useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./notice.module.css";

/*
 * One date as the picture. The term of the sample agreement ends on March 13,
 * 2029 and its clause asks for sixty days; the film counts them back, a day at
 * a time, and stops on the last day a notice still counts. Then the days are
 * the visitor's to walk.
 */

const NEEDS = 60;
const END = Date.UTC(2029, 2, 13);
/** Days before the end of the term, at the left end of the scale: January 1. */
const SPAN = 71;
const MONTHS = ["January", "February", "March"];

/* Quick at first, then slower as it nears the day. */
const COUNT: readonly Act[] = [{ key: "count", label: "Count back sixty days", beats: NEEDS, delay: (b) => (b === 0 ? 700 : 16 + 150 * (b / NEEDS) ** 5) }];
const FIRSTS = [
  { left: 71, long: "January 1, 2029", short: "Jan 1, 2029" },
  { left: 40, long: "February 1", short: "Feb 1" },
  { left: 12, long: "March 1", short: "Mar 1" },
];

function dayOf(left: number) {
  const d = new Date(END - left * 86_400_000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
function verdict(left: number): [string, string] {
  if (left === NEEDS) return ["Notice on January 12 leaves exactly 60 days", "It is the last day that counts."];
  if (left > NEEDS) return [`Notice on ${dayOf(left)} leaves ${left} days`, `In time, with ${days(left - NEEDS)} to spare.`];
  if (left === 0) return ["March 13 is the last day of the term", "Too late. The agreement renews for twelve months."];
  return [`Notice on ${dayOf(left)} leaves ${days(left)}`, "Too late. The agreement renews for twelve months."];
}

export function Notice({ title }: { title: string }) {
  const film = useFilm("notice", COUNT, { opening: "finished" });
  const [mine, setMine] = useState<number | null>(null);
  const left = mine ?? film.beat;
  const counting = mine === null && film.playing && film.beat < NEEDS;
  const late = left < NEEDS;
  const [what, then] = verdict(left);
  return (
    <div {...film.rootProps} aria-labelledby="notice-title" className={o.wrap}>
      <h2 id="notice-title" className={o.headline}>
        {title}
      </h2>
      {/* The day alone: the year never changes, so it stands on the scale, and nothing sits beside a word whose width does. */}
      <p className={`${o.num} ${s.date}`} data-late={late ? "" : undefined}>
        {dayOf(left)}
      </p>
      <div className={s.scale} style={{ "--at": (SPAN - left) / SPAN, "--due": (SPAN - NEEDS) / SPAN } as CSSProperties}>
        <div className={s.ticks} aria-hidden="true" />
        <input
          type="range"
          data-drawn=""
          className={s.range}
          min={0}
          max={SPAN}
          value={SPAN - left}
          aria-label="The day notice is given"
          aria-valuetext={`${what}. ${then}`}
          onPointerDown={film.take}
          onChange={(e) => {
            film.take();
            setMine(SPAN - Number(e.target.value));
          }}
        />
        <div className={s.marks} aria-hidden="true">
          {FIRSTS.map((m) => (
            <span key={m.left} className={m.left === 12 ? s.third : undefined} style={{ "--x": (SPAN - m.left) / SPAN } as CSSProperties}>
              <span className={s.long}>{m.long}</span>
              <span className={s.short}>{m.short}</span>
            </span>
          ))}
          <span className={s.end}>
            <span className={s.long}>March 13, 2029</span>
            <span className={s.short}>Mar 13, 2029</span>
          </span>
        </div>
      </div>
      <p className={`${o.title} ${s.verdict}`} data-counting={counting ? "" : undefined}>
        <span>{what}.</span> <span>{then}</span>
      </p>
    </div>
  );
}
