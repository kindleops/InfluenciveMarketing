"use client";

import { useId, useState, type PointerEvent } from "react";
import { BUCKETS, BUCKET_LABELS, CITED, EVENTS, KEYWORDS, LEADS, MONTHS, MONTHS_FULL, TRACKED, VISITS, fmt } from "./model";
import { Count } from "./motion";
import s from "./grow.module.css";

/*
 * Act three: the year, read month by month. Organic visits draw as an area
 * up to the chosen month, leads stand under it as bars, and what shipped is
 * flagged on the month it shipped. Beside it, the tracked keyword set by
 * position and the five queries that matter most. The month axis is the
 * scrubber: drag it, step it with the arrow keys, or hover the chart to read
 * any month already drawn.
 */

const MAX = 7000;
const X = (i: number) => (i / 11) * 100;
const Y = (v: number) => 100 - (v / MAX) * 100;
const LINE = VISITS.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(2)} ${Y(v).toFixed(2)}`).join("");
const AREA = `${LINE}L100 100L0 100Z`;
const LEAD_MAX = 90;

export function GrowAct({ month, onMonth }: { month: number; onMonth: (m: number) => void }) {
  const [peek, setPeek] = useState<number | null>(null);
  const scrubId = useId();
  const fillId = `${useId().replace(/:/g, "")}-fill`;
  const m = peek !== null && peek <= month ? peek : month;
  const b = BUCKETS[m];

  const point = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setPeek(Math.max(0, Math.min(11, Math.round(((e.clientX - r.left) / r.width) * 11))));
  };

  return (
    <div className={s.act}>
      <dl className={s.kpis}>
        <div>
          <dt>Organic visits</dt>
          <dd>
            <span className={s.kv}>
              <Count value={VISITS[m]} format={fmt} />
            </span>
            <span className={s.kd}>{m ? `+${fmt(VISITS[m] - VISITS[0])} since Jan` : "a month"}</span>
          </dd>
        </div>
        <div>
          <dt>Leads</dt>
          <dd>
            <span className={s.kv}>
              <Count value={LEADS[m]} />
            </span>
            <span className={s.kd}>calls and forms</span>
          </dd>
        </div>
        <div>
          <dt>Top 3 keywords</dt>
          <dd>
            <span className={s.kv}>
              <Count value={b[0]} />
            </span>
            <span className={s.kd}>of {TRACKED} tracked</span>
          </dd>
        </div>
        <div>
          <dt>AI answer citations</dt>
          <dd>
            <span className={s.kv}>
              <Count value={CITED[m]} />
            </span>
            <span className={s.kd}>of {TRACKED} queries</span>
          </dd>
        </div>
      </dl>

      <div className={s.main}>
        <div className={s.chart} onPointerMove={point} onPointerLeave={() => setPeek(null)} aria-hidden="true">
          <div className={s.grid}>
            {[6000, 4000, 2000].map((v) => (
              <span key={v} style={{ top: `${Y(v)}%` }}>
                {v / 1000}k
              </span>
            ))}
          </div>
          <div className={s.plot} style={{ clipPath: `inset(-12px ${100 - X(month)}% 0 -2px)` }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="rgb(169 188 255)" stopOpacity="0.22" />
                  <stop offset="1" stopColor="rgb(169 188 255)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={AREA} className={s.area} fill={`url(#${fillId})`} />
              <path d={LINE} className={s.line} />
            </svg>
          </div>
          {EVENTS.filter((e) => e.month <= month).map((e) => (
            <span key={e.label} className={s.event} style={{ left: `${X(e.month)}%` }} data-right={e.month > 8 ? "" : undefined}>
              <span>{e.label}</span>
            </span>
          ))}
          <span className={s.cursor} style={{ left: `${X(m)}%` }}>
            <span className={s.cursorDot} style={{ top: `${Y(VISITS[m])}%` }} />
            <span className={s.bubble} style={{ top: `${Y(VISITS[m])}%` }} data-right={m > 8 ? "" : undefined}>
              {MONTHS[m]} · {fmt(VISITS[m])} visits · {LEADS[m]} leads
            </span>
          </span>
        </div>
        <div className={s.leads} aria-hidden="true">
          <span className={s.leadsLabel}>Leads</span>
          {LEADS.map((l, i) => (
            <span key={i} className={s.bar} style={{ left: `${X(i)}%`, transform: `scaleY(${i <= month ? l / LEAD_MAX : 0})` }} data-at={i === m ? "" : undefined} />
          ))}
        </div>
        <div className={s.scrub}>
          <label htmlFor={scrubId} className="sr-only">
            Month
          </label>
          <input
            id={scrubId}
            type="range"
            min={0}
            max={11}
            step={1}
            value={month}
            onChange={(e) => onMonth(Number(e.target.value))}
            onPointerDown={() => onMonth(month)}
            onKeyDown={() => onMonth(month)}
            aria-valuetext={`${MONTHS_FULL[month]}: ${fmt(VISITS[month])} organic visits, ${LEADS[month]} leads, ${BUCKETS[month][0]} keywords in the top 3`}
            className={s.range}
            style={{ ["--at" as string]: `${X(month)}%` }}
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
          <span>{TRACKED} tracked keywords</span>
          <span>{MONTHS_FULL[m]}</span>
        </p>
        <div className={s.dist} aria-hidden="true">
          {b.map((n, i) => (
            <span key={i} data-b={i} style={{ flexGrow: n }} />
          ))}
        </div>
        <ul className={s.legend} role="list">
          {BUCKET_LABELS.map((l, i) => (
            <li key={l} data-b={i}>
              <span>{l}</span>
              <span className={s.legendN}>
                <Count value={b[i]} />
              </span>
            </li>
          ))}
        </ul>
        <table className={s.kw}>
          <thead>
            <tr>
              <th scope="col">Query</th>
              <th scope="col">Position</th>
            </tr>
          </thead>
          <tbody>
            {KEYWORDS.map((k) => (
              <tr key={k.q}>
                <td>{k.q}</td>
                <td>
                  <span className={s.pos}>
                    <Count value={k.ranks[m]} />
                  </span>
                  <span className={s.move} data-up={k.ranks[m] < k.ranks[0] ? "" : undefined}>
                    {k.ranks[m] < k.ranks[0] ? `▲ ${k.ranks[0] - k.ranks[m]}` : "–"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
