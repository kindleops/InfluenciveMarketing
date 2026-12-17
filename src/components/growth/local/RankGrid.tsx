"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { ACCOUNT, COLS, COMPETITORS, GRID, HOME, OUR_PACK, OUR_REVIEWS, QUERY, ROWS, SNAPSHOTS, average, top3, type PackEntry } from "./model";
import s from "./rankgrid.module.css";

/*
 * Act two: a rank grid. The same search, "water heater repair", run from
 * thirty-five points across the East Valley, each point showing where the
 * shop ranks in the map results from there. Four snapshots through the
 * year: the grid turns from red at the edges to green across the area as
 * the profile, reviews and city pages land. Beside it, the map's top three
 * from the shop's own neighborhood. The snapshots are buttons: choose one.
 */

export const GRID_BEATS = [1000, 1000, 1000];
export const GRID_CUES = [null, "rg-snap-1", "rg-snap-2", "rg-snap-3"];

const tone = (r: number) => (r <= 3 ? "top" : r <= 10 ? "mid" : r <= 20 ? "low" : "out");

function pack(snap: number): PackEntry[] {
  const ours: PackEntry = { name: ACCOUNT.name, rating: 4.8, reviews: OUR_REVIEWS[snap], miles: 0.4, ours: true };
  const at = OUR_PACK[snap];
  if (at === null) return [COMPETITORS[0], COMPETITORS[2], COMPETITORS[1]];
  const rest = [COMPETITORS[0], COMPETITORS[1], COMPETITORS[2]];
  rest.splice(at - 1, 0, ours);
  return rest.slice(0, 3);
}

export function RankGridAct({ beat, setBeat }: Stage) {
  const snap = Math.min(beat, SNAPSHOTS.length - 1);
  const grid = GRID[snap];
  return (
    <div className={s.app}>
      <header className={s.top}>
        <span className={s.brand}>
          <Mark name="pin" size={20} />
          <b>Rank grid</b>
        </span>
        <span className={s.query}>{QUERY}</span>
        <span className={s.meta}>35 points · 1.5 mi apart</span>
        <span className={s.snaps} role="group" aria-label="Snapshot">
          {SNAPSHOTS.map((m, i) => (
            <button key={m} type="button" className={s.snap} aria-pressed={snap === i} data-cue={`rg-snap-${i}`} onClick={() => setBeat(i)}>
              {m.slice(0, 3)}
            </button>
          ))}
        </span>
      </header>
      <div className={s.body}>
        <div className={s.map} aria-label={`Ranks across the area in ${SNAPSHOTS[snap]}: top three at ${top3(snap)} of 35 points`} role="img">
          <svg className={s.ground} viewBox="0 0 700 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="700" height="380" fill="#f3efe6" />
            {Array.from({ length: 15 }, (_, i) => (
              <path key={`v${i}`} d={`M${i * 50 + 12} 0V380`} className={s.street} />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <path key={`h${i}`} d={`M0 ${i * 46 + 10}H700`} className={s.street} />
            ))}
            <path d="M0 214c80-6 150 10 220 4s140-26 230-18 150 22 250 12" className={s.river} />
            <rect x="380" y="60" width="90" height="70" rx="6" fill="#dfe8d4" />
            <rect x="96" y="270" width="70" height="56" rx="6" fill="#dfe8d4" />
            <path d="M0 150H700" className={s.highway} />
            <path d="M330 0c10 90 6 200 30 380" className={s.highway} />
            <path d="M40 0c40 120 130 220 300 270s260 40 360 30" className={s.loop} />
          </svg>
          <span className={s.city} data-wide="" style={{ left: "9%", top: "17%" }}>
            Phoenix
          </span>
          <span className={s.city} style={{ left: "52%", top: "52%" }}>
            Tempe
          </span>
          <span className={s.city} style={{ left: "80%", top: "34.5%" }}>
            Mesa
          </span>
          <span className={s.city} style={{ left: "58%", top: "17%" }}>
            Scottsdale
          </span>
          <span className={s.road} style={{ left: "1%", top: "34.5%" }}>
            I-10
          </span>
          {grid.map((r, i) => {
            const c = i % COLS;
            const row = Math.floor(i / COLS);
            return (
              <span key={i} className={s.point} data-tone={tone(r)} style={{ left: `${8 + (c / (COLS - 1)) * 84}%`, top: `${10 + (row / (ROWS - 1)) * 70}%`, transitionDelay: `${(c + row) * 22}ms` }} aria-hidden="true">
                {r > 20 ? "20+" : r}
              </span>
            );
          })}
          <span className={s.home} style={{ left: `${8 + (HOME.c / (COLS - 1)) * 84}%`, top: `${10 + (HOME.r / (ROWS - 1)) * 70}%` }} aria-hidden="true">
            <Mark name="pin" size={22} />
          </span>
          <span className={s.legend} aria-hidden="true">
            <span data-tone="top">1–3</span>
            <span data-tone="mid">4–10</span>
            <span data-tone="low">11–20</span>
            <span data-tone="out">20+</span>
          </span>
        </div>

        <aside className={s.side} aria-label="Summary">
          <div className={s.stats}>
            <span>
              <small>In the top 3</small>
              <b>
                <Count value={top3(snap)} /> <i>of 35</i>
              </b>
            </span>
            <span>
              <small>Average rank</small>
              <b>
                <Count value={average(snap)} format={(n) => n.toFixed(1)} />
              </b>
            </span>
          </div>
          <p className={s.packHead}>Map results near 24th St and Camelback</p>
          <ol className={s.pack}>
            {pack(snap).map((e, i) => (
              <li key={e.name} data-ours={e.ours ? "" : undefined}>
                <span className={s.packPos}>{String.fromCharCode(65 + i)}</span>
                <span className={s.packText}>
                  <b>{e.name}</b>
                  <span>
                    {e.rating.toFixed(1)} <span className={s.star}>★</span> ({e.reviews}) · {e.miles} mi
                  </span>
                  <span className={s.openNow}>Open 24 hours</span>
                </span>
              </li>
            ))}
          </ol>
          {OUR_PACK[snap] === null && <p className={s.below}>{ACCOUNT.name} is below the top three here.</p>}
        </aside>
      </div>
    </div>
  );
}
