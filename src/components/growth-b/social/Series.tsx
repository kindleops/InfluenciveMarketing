"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import { Plant, type Crop, type PlantKind, type Wall } from "./Plants";
import s from "./series.module.css";

/*
 * "Series, not one-off posts." The shop's profile grid as its followers see
 * it, beside the four recurring series that fill it. Choosing a series
 * lifts its posts out of the grid and shows how it is made; when the grid
 * first comes into view one series is chosen by itself, then it is the
 * visitor's.
 */

type Key = "doctor" | "repot" | "arrivals" | "picks";
const SERIES: { key: Key; name: string; color: string; what: string; format: string; made: string }[] = [
  { key: "doctor", name: "Plant doctor", color: "#3f6b45", what: "A question from the counter, answered in under a minute.", format: "Reels and TikTok", made: "Filmed in the shop, from that week's questions" },
  { key: "repot", name: "Repot Fridays", color: "#b4602e", what: "One plant repotted start to finish, soil mix named.", format: "Reels and carousels", made: "One take, on the potting bench" },
  { key: "arrivals", name: "New in", color: "#4a5fa8", what: "What arrived this week, on the same shelf in the same light.", format: "Carousels and Pinterest pins", made: "Shot on delivery day" },
  { key: "picks", name: "Staff picks", color: "#9a3b6a", what: "One plant, one person, one reason to choose it.", format: "Single images", made: "Written by whoever picked it" },
];

const GRID: { key: Key; plant: PlantKind; wall: Wall; crop?: Crop; reel?: boolean }[] = [
  { key: "doctor", plant: "monstera", wall: "sage", crop: "close", reel: true },
  { key: "arrivals", plant: "fiddle", wall: "sand" },
  { key: "picks", plant: "snake", wall: "blush", crop: "left" },
  { key: "repot", plant: "repot", wall: "clay", crop: "high", reel: true },
  { key: "doctor", plant: "pothos", wall: "mist", reel: true },
  { key: "arrivals", plant: "shelf", wall: "mist" },
  { key: "picks", plant: "fern", wall: "ink", crop: "close" },
  { key: "repot", plant: "pilea", wall: "sand", crop: "left", reel: true },
  { key: "doctor", plant: "cactus", wall: "blush", crop: "high", reel: true },
];

export function SeriesGrid() {
  const [on, setOn] = useState<Key | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => !touched.current && setOn("doctor"), 900);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  const pick = (k: Key | null) => {
    touched.current = true;
    setOn(k);
  };
  const cur = SERIES.find((x) => x.key === on);
  const options: (Key | null)[] = [null, ...SERIES.map((x) => x.key)];

  return (
    <div ref={root} className={s.set}>
      <div className={s.profile}>
        <div className={s.head}>
          <span className={s.avatar} aria-hidden="true">
            V
          </span>
          <b className={s.handle}>verdelleplantco</b>
          <dl className={s.stats}>
            <div>
              <dt>posts</dt>
              <dd>412</dd>
            </div>
            <div>
              <dt>followers</dt>
              <dd>18.6K</dd>
            </div>
            <div>
              <dt>following</dt>
              <dd>304</dd>
            </div>
          </dl>
        </div>
        <p className={s.who}>
          <b>Verdelle Plant Co.</b>
          <span>House plants, pots and care advice. Portland, Oregon.</span>
        </p>
        <ul className={s.grid} role="list" aria-label="Recent posts">
          {GRID.map((g, i) => {
            const series = SERIES.find((x) => x.key === g.key)!;
            const dim = on !== null && on !== g.key;
            return (
              <li key={i} className={s.tile} data-dim={dim ? "" : undefined} data-lift={on === g.key ? "" : undefined} style={{ "--i": i } as React.CSSProperties}>
                <Plant kind={g.plant} wall={g.wall} crop={g.crop} uid={`sg-${i}`} />
                {g.reel && <span className={s.reel} aria-hidden="true" />}
                <span className="sr-only">{series.name}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={s.side}>
        <div className={s.chips} role="radiogroup" aria-label="Series">
          {options.map((k, i) => {
            const x = SERIES.find((y) => y.key === k);
            return (
              <button
                key={k ?? "all"}
                type="button"
                role="radio"
                aria-checked={on === k}
                tabIndex={on === k ? 0 : -1}
                className={s.chip}
                style={x ? ({ "--c": x.color } as React.CSSProperties) : undefined}
                onClick={() => pick(k)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                  if (!d) return;
                  e.preventDefault();
                  const n = (i + d + options.length) % options.length;
                  pick(options[n]);
                  (e.currentTarget.parentElement?.children[n] as HTMLButtonElement | undefined)?.focus();
                }}
              >
                {x ? x.name : "All posts"}
              </button>
            );
          })}
        </div>
        <div className={s.card} key={on ?? "all"} aria-live="polite">
          {cur ? (
            <>
              <p className={s.cardName} style={{ "--c": cur.color } as React.CSSProperties}>
                {cur.name}
              </p>
              <p className={s.cardWhat}>{cur.what}</p>
              <dl className={s.facts}>
                <div>
                  <dt>Format</dt>
                  <dd>{cur.format}</dd>
                </div>
                <div>
                  <dt>Made</dt>
                  <dd>{cur.made}</dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <p className={s.cardName}>Four series</p>
              <p className={s.cardWhat}>Each one a format a small team can make again next week, so the grid stays recognizable without a content crunch.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
