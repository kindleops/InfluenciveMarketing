"use client";

import { useId, useState, type CSSProperties, type PointerEvent } from "react";
import { EVENTS, KEYWORDS, MONTHS, MONTHS_FULL, TRACKED, top10, top3 } from "./model";
import s from "./track.module.css";

/*
 * Act three: a year of rankings, read month by month. One figure leads: how
 * many of the tracked keywords are in the top three. Under it, the same
 * count drawn across the year with the top ten beside it, and what shipped
 * flagged on the month it shipped. Beside it, the queries that matter most:
 * their position, its change from the month before, and whether an AI
 * answer cites the site yet. Every reading (figure, line, dot, bubble,
 * table) moves in the same frame as the scrubber. The month axis
 * is the scrubber: drag it, step it with the arrow keys, or point at (or
 * tap) the chart to read any month already drawn.
 */

const MAX = 40;
const X = (i: number) => (i / 11) * 100;
const Y = (v: number) => 100 - (v / MAX) * 100;
const place = (x: number, y: number) => ({ "--x": x, "--y": y }) as CSSProperties;
const line = (f: (m: number) => number) => MONTHS.map((_, i) => `${i ? "L" : "M"}${X(i).toFixed(2)} ${Y(f(i)).toFixed(2)}`).join("");
const TOP3 = line(top3);
const TOP10 = line(top10);
const AREA = `${TOP3}L100 100L0 100Z`;

export function TrackAct({ month, onMonth }: { month: number; onMonth: (m: number) => void }) {
  const [peek, setPeek] = useState<number | null>(null);
  const scrubId = useId();
  const fillId = `${useId().replace(/:/g, "")}-fill`;
  const m = peek !== null && peek <= month ? peek : month;
  const gain = top3(m) - top3(0);

  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(11, Math.round(((e.clientX - r.left) / r.width) * 11)));
  };
  /* A mouse reads by pointing; a finger by tapping a month, and tapping it again puts it away. */
  const point = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") setPeek(at(e));
  };
  const tap = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    const n = at(e);
    setPeek((p) => (p === n ? null : n));
  };

  return (
    <div className={s.act}>
      <div className={s.main}>
        <div className={s.hero}>
          <p className={s.heroLabel}>Keywords in the top 3</p>
          <p className={s.heroFigure}>
            <span className={s.heroValue}>{top3(m)}</span>
            <span className={s.heroOf}>of {TRACKED} tracked</span>
          </p>
          <p className={s.heroNote}>
            {MONTHS_FULL[m]}
            {m ? ` · ${gain >= 0 ? "+" : ""}${gain} since January` : ""} · {top10(m)} in the top 10
          </p>
        </div>

        <div className={s.chart} onPointerMove={point} onPointerLeave={(e) => e.pointerType === "mouse" && setPeek(null)} onPointerUp={tap} aria-hidden="true">
          <div className={s.grid}>
            {[30, 20, 10].map((v) => (
              <span key={v} style={{ top: `${Y(v)}%` }}>
                {v}
              </span>
            ))}
          </div>
          <div className={s.plot} style={{ clipPath: `inset(-12px ${100 - X(month)}% 0 -2px)` }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#2f45c8" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#2f45c8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={AREA} fill={`url(#${fillId})`} />
              <path d={TOP10} className={s.ten} />
              <path d={TOP3} className={s.three} />
            </svg>
          </div>
          <span className={s.key} style={place(X(month), Y(top10(month)))} data-end={month > 8 ? "" : undefined}>
            Top 10
          </span>
          {EVENTS.filter((e) => e.month <= month).map((e) => (
            <span key={e.label} className={s.event} style={{ left: `${X(e.month)}%` }} data-right={e.month > 8 ? "" : undefined}>
              <span>{e.label}</span>
            </span>
          ))}
          <span className={s.cursor} style={place(X(m), Y(top3(m)))}>
            <span className={s.cursorDot} />
            <span className={s.bubble} data-right={m > 5 ? "" : undefined}>
              {MONTHS[m]} · {top3(m)} in the top 3<span className={s.bubbleMore}> · {top10(m)} in the top 10</span>
            </span>
          </span>
        </div>

        <div className={s.scrub} style={{ ["--at" as string]: `${X(month)}%` }}>
          <label htmlFor={scrubId} className="sr-only">
            Month
          </label>
          <input
            id={scrubId}
            type="range"
            data-drawn=""
            min={0}
            max={11}
            step={1}
            value={month}
            onChange={(e) => onMonth(Number(e.target.value))}
            onPointerDown={() => onMonth(month)}
            onKeyDown={() => onMonth(month)}
            aria-valuetext={`${MONTHS_FULL[month]}: ${top3(month)} keywords in the top 3, ${top10(month)} in the top 10, of ${TRACKED} tracked`}
            className={s.range}
          />
          <ol className={s.months} role="list" aria-hidden="true">
            {MONTHS.map((mo, i) => (
              <li key={mo} style={{ left: `${X(i)}%` }} data-on={i <= month ? "" : undefined} data-at={i === month ? "" : undefined}>
                <span className={s.mLong}>{mo}</span>
                <span className={s.mShort}>{mo[0]}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className={s.side}>
        <p className={s.sideHead}>
          <span>Tracked queries</span>
          <span>{MONTHS_FULL[m]}</span>
        </p>
        <table className={s.kw}>
          <thead>
            <tr>
              <th scope="col">Query</th>
              <th scope="col">Position</th>
              <th scope="col">AI answer</th>
            </tr>
          </thead>
          <tbody>
            {KEYWORDS.map((k) => {
              // The change from the month before: up, down or held.
              const up = m ? k.ranks[m - 1] - k.ranks[m] : 0;
              const cited = k.cited !== null && k.cited <= m;
              return (
                <tr key={k.q}>
                  <td>{k.q}</td>
                  <td>
                    <span className={s.pos}>{k.ranks[m]}</span>
                    <span className={s.move} data-up={up > 0 ? "" : undefined} data-down={up < 0 ? "" : undefined}>
                      {up > 0 ? `▲ ${up}` : up < 0 ? `▼ ${-up}` : "–"}
                    </span>
                  </td>
                  <td className={s.cite} data-on={cited ? "" : undefined}>
                    {cited ? "Cited" : "–"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
