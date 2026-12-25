"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { Transport, useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./retries.module.css";

/*
 * One delivery and its eight retries on a true time scale. Each arc is a
 * wait, as wide as the wait is long, and it draws itself while the wait goes
 * by. The visitor sets when the receiving server comes back; the first try
 * after that gets through. The waits are the ones the product states: 10 s,
 * 30 s, 2 m, 10 m, 30 m, 2 h, 6 h, 12 h.
 */

const WAITS = [10, 30, 120, 600, 1800, 7200, 21600, 43200];
/** Seconds after the first try at which each try is made. The first is 0; the last, 20 h 42 min 40 s. */
const TRIES = WAITS.reduce<number[]>((t, w) => [...t, t[t.length - 1] + w], [0]);
const DAY = 21 * 3600;
const NTH = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
const LONGEST = WAITS[WAITS.length - 1];
const START = 3 * 3600;

/* A number stays on the line of its unit. */
const some = (n: number, unit: string) => (n ? `${n}\u00a0${unit}${n === 1 ? "" : "s"}` : "");
function span(t: number) {
  const parts = [some(Math.floor(t / 3600), "hour"), some(Math.floor((t % 3600) / 60), "minute"), some(t % 60, "second")].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
}
function outcome(back: number) {
  const got = TRIES.findIndex((t) => t >= back);
  if (got < 0) return { got, says: `Back after ${span(back)}`, then: "Too late. SignPro stopped after the eighth retry." };
  if (got === 0) return { got, says: "The server never went away", then: "The first try gets through." };
  return { got, says: `Back after ${span(back)}`, then: `The ${NTH[got - 1]} retry gets through, ${span(TRIES[got])} after the first try.` };
}

/*
 * Milliseconds for each wait. The first five tries fall within thirteen
 * minutes, so they fall together; the time goes to the waits an eye can
 * follow. Beat n + 1 is the moment try n is made.
 */
const PACE = [90, 90, 90, 110, 640, 1000, 1600, 2000];
const BEATS = TRIES.length + 1;

export function Retries({ title, basis }: { title: string; basis: string }) {
  const [back, setBack] = useState(START);
  const [mine, setMine] = useState(false);
  const { got, says, then } = outcome(back);
  const last = got < 0 ? TRIES.length - 1 : got;
  const acts = useMemo<readonly Act[]>(() => [{ key: "tries", label: "Try again", beats: BEATS, delay: (b) => (b === 0 ? 600 : b <= last ? PACE[b - 1] : 0) }], [last]);
  const film = useFilm("retries", acts, { opening: "finished" });
  /* The visitor's own setting shows its result at once; the film shows it try by try. */
  const beat = mine && !film.playing ? BEATS : film.beat;
  const settled = beat > last;
  /* The hours run from the try just made to the next one, and stand still when the film does. */
  const waiting = beat > 0 && !settled;
  const now = settled && got < 0 ? 1 : TRIES[Math.min(beat, last)] / DAY;
  const hours = { "--from": waiting ? TRIES[beat - 1] / DAY : now, "--now": now, "--ms": `${waiting ? PACE[beat - 1] : 0}ms` } as CSSProperties;
  const at = (t: number) => ({ "--x": t / DAY }) as CSSProperties;
  const toggle = () => {
    if (!mine) return film.toggle();
    setMine(false);
    film.run(0, 0, BEATS);
  };
  return (
    <div {...film.rootProps} aria-labelledby="retries-title" className={o.wrap}>
      <div className={s.top}>
        <h3 id="retries-title" className={o.title}>
          {title}
        </h3>
        <Transport film={{ ...film, toggle }} />
      </div>
      <div className={s.scale} style={at(back)}>
        <div className={s.track} aria-hidden="true">
          <Arcs />
          {/* What has happened so far: the same arcs and the outage, uncovered as the hours go by. */}
          <div key={beat} className={s.past} style={hours} data-held={waiting && !film.playing ? "" : undefined}>
            <Arcs upTo={last} />
            <i className={s.down} />
          </div>
          {TRIES.map((t, i) => (
            <i key={t} className={s.try} style={at(t)} data-state={i > last ? "spare" : i >= beat ? "waiting" : i === got ? "through" : "failed"} />
          ))}
          <span className={s.wait} style={at(TRIES[7] + LONGEST / 2)}>
            12 hours
          </span>
          <span className={s.wait} style={at(TRIES[6] + 10800)}>
            6 hours
          </span>
          <span className={`${s.wait} ${s.above}`} style={at(TRIES[5] + 3600)}>
            2 hours
          </span>
        </div>
        <input
          type="range"
          data-drawn=""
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
            setMine(true);
            setBack(Number(e.target.value));
          }}
        />
      </div>
      <div className={s.foot}>
        <p className={`${o.title} ${s.says}`}>
          {says}. <span data-on={settled ? "" : undefined}>{then}</span>
        </p>
        <p className={o.fine}>{basis}</p>
      </div>
    </div>
  );
}

function Arcs({ upTo = WAITS.length }: { upTo?: number }) {
  return (
    <svg className={s.arcs} viewBox={`0 0 ${DAY} 100`} preserveAspectRatio="none">
      {WAITS.slice(0, upTo).map((w, i) => (
        <path key={w} d={`M${TRIES[i]} 100A${w / 2} ${98 * (w / LONGEST)} 0 0 1 ${TRIES[i + 1]} 100`} />
      ))}
    </svg>
  );
}
