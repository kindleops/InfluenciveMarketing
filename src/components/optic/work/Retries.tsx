"use client";

import { useState, type CSSProperties } from "react";
import { useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./retries.module.css";

/*
 * One delivery and its eight retries on a true time scale. Each arc is a
 * wait, as wide as the wait is long. The visitor sets when the receiving
 * server comes back; the first try after that gets through. The waits are the
 * ones the product states: 10 s, 30 s, 2 m, 10 m, 30 m, 2 h, 6 h, 12 h.
 */

const WAITS = [10, 30, 120, 600, 1800, 7200, 21600, 43200];
/** Seconds after the first try at which each try is made. The first is 0; the last, 20 h 42 min 40 s. */
const TRIES = WAITS.reduce<number[]>((t, w) => [...t, t[t.length - 1] + w], [0]);
const DAY = 21 * 3600;
const LAST = TRIES[TRIES.length - 1];
const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const LONGEST = WAITS[WAITS.length - 1];
const START = 3 * 3600;

const some = (n: number, unit: string) => (n ? `${n} ${unit}${n === 1 ? "" : "s"}` : "");
function span(t: number) {
  const parts = [some(Math.floor(t / 3600), "hour"), some(Math.floor((t % 3600) / 60), "minute"), some(t % 60, "second")].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(" ")} and ${parts[parts.length - 1]}` : parts[0];
}
function outcome(back: number) {
  const got = TRIES.findIndex((t) => t >= back);
  if (got < 0) return { got, says: `Back after ${span(back)}`, then: "Too late. SignPro stopped after the eighth retry." };
  if (got === 0) return { got, says: "The server never went away", then: "The first try gets through." };
  return { got, says: `Back after ${span(back)}`, then: `The ${NTH[got - 1]} retry gets through, ${span(TRIES[got])} after the first try.` };
}

/* The tries one by one, in a fraction of the time they take. */
const HOPS: readonly Act[] = [{ key: "tries", label: "Try again", beats: 8, delay: (b) => (b === 0 ? 700 : [160, 180, 200, 230, 280, 520, 900][b - 1]) }];

export function Retries({ title, basis }: { title: string; basis: string }) {
  const film = useFilm("retries", HOPS, { opening: "finished" });
  const [back, setBack] = useState(START);
  const { got, says, then } = outcome(back);
  const reach = film.playing ? film.beat : TRIES.length;
  const settled = got < 0 ? reach >= TRIES.length : reach > got;
  const at = (t: number) => ({ "--x": t / DAY }) as CSSProperties;
  return (
    <div {...film.rootProps} aria-labelledby="retries-title" className={o.wrap}>
      <h3 id="retries-title" className={o.title}>
        {title}
      </h3>
      <div className={s.scale} style={at(back)}>
        <svg className={s.arcs} viewBox={`0 0 ${DAY} 100`} preserveAspectRatio="none" aria-hidden="true">
          {WAITS.map((w, i) => {
            const h = 98 * (w / LONGEST);
            return <path key={w} d={`M${TRIES[i]} 100A${w / 2} ${h} 0 0 1 ${TRIES[i + 1]} 100`} data-made={i + 1 < reach && (got < 0 || i + 1 <= got) ? "" : undefined} />;
          })}
        </svg>
        <div className={s.down} aria-hidden="true" />
        {TRIES.map((t, i) => (
          <i key={t} className={s.try} style={at(t)} aria-hidden="true" data-state={i >= reach ? "waiting" : got >= 0 && i > got ? "spare" : i === got ? "through" : "failed"} />
        ))}
        <span className={s.wait} style={at(TRIES[7] + LONGEST / 2)} aria-hidden="true">
          12 hours
        </span>
        <span className={s.wait} style={at(TRIES[6] + 10800)} aria-hidden="true">
          6 hours
        </span>
        <input
          type="range"
          className={s.range}
          min={0}
          max={DAY}
          step={300}
          value={back}
          aria-label="When the receiving server comes back"
          aria-valuetext={`${says}. ${then}`}
          onPointerDown={film.take}
          onChange={(e) => {
            film.take();
            setBack(Number(e.target.value));
          }}
        />
      </div>
      <div className={s.foot}>
        <p className={`${o.title} ${s.says}`}>
          {says}. <span>{settled ? then : ""}</span>
        </p>
        <p className={o.fine}>{basis}</p>
      </div>
    </div>
  );
}
