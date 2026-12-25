"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { DAILY, GUARD, READINGS, SPLIT, TEST } from "./model";
import s from "./results.module.css";

/*
 * Act three: the results, day by day. Variation B leads from the third day,
 * and the interval on the difference says how little that lead means yet:
 * it crosses zero, then narrows. By day 14 it clears zero, but the planned
 * sample is not in, so the call waits. At day 21, three full weeks, the sample is reached, the
 * split held, the guardrails did not move, and B ships. The day can be
 * chosen by hand.
 */

export const RESULT_BEATS = [1100, 1100, 1100, 1100];
export const RESULT_CUES = [null, "rs-day-1", "rs-day-2", "rs-day-3", null];

const W = 520;
const H = 230;
const LAST = TEST.days;
const X = (d: number) => 36 + ((d - 1) / (LAST - 1)) * (W - 56);
const Y = (v: number) => 12 + ((30 - v) / 45) * (H - 36);
const fmt = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;

const band = `${DAILY.map((d) => `${X(d.day).toFixed(1)},${Y(d.hi).toFixed(1)}`).join(" ")} ${[...DAILY]
  .reverse()
  .map((d) => `${X(d.day).toFixed(1)},${Y(d.lo).toFixed(1)}`)
  .join(" ")}`;
const mid = DAILY.map((d, i) => `${i ? "L" : "M"}${X(d.day).toFixed(1)} ${Y(d.mid).toFixed(1)}`).join(" ");

function verdict(i: number) {
  const r = READINGS[i];
  const left = `${r.n.toLocaleString("en-US")} of ${TEST.perArm.toLocaleString("en-US")} visitors a side`;
  if (r.n >= TEST.perArm) return { tone: "ship", head: "Planned sample reached. B ships.", text: "The interval stays above zero and neither guardrail moved." };
  if (r.lo > 0) return { tone: "wait", head: "Ahead, and still running.", text: `${left}. Stopping on a good day is how false wins get shipped.` };
  return { tone: "early", head: "Too early to call.", text: `${left}. The interval still includes no difference at all.` };
}

export function ResultsAct({ beat: step, setBeat }: Stage) {
  const beat = Math.min(step, 3);
  const shipped = step >= 4;
  const r = READINGS[beat];
  const v = verdict(beat);
  const shown = ((X(r.day) - X(1)) / (X(LAST) - X(1))) * 100;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="flask" size={20} />
        <b className={s.name}>{TEST.name}</b>
        <span className={s.days} role="group" aria-label="Day of the test">
          {READINGS.map((x, i) => (
            <button key={x.day} type="button" className={s.day} aria-pressed={beat === i} data-cue={`rs-day-${i}`} onClick={() => setBeat(i)}>
              Day {x.day}
            </button>
          ))}
        </span>
      </header>
      <div className={s.body}>
        <section className={s.numbers} aria-label="Results">
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Variation</th>
                <th scope="col">Visitors</th>
                <th scope="col">Orders per 1,000</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Control</th>
                <td>
                  <Count value={r.nc} format={(x) => Math.round(x).toLocaleString("en-US")} />
                </td>
                <td>
                  <Count value={r.control} format={(x) => x.toFixed(1)} />
                </td>
              </tr>
              <tr>
                <th scope="row">B</th>
                <td>
                  <Count value={r.nv} format={(x) => Math.round(x).toLocaleString("en-US")} />
                </td>
                <td>
                  <Count value={r.variant} format={(x) => x.toFixed(1)} />
                </td>
              </tr>
            </tbody>
          </table>
          <p className={s.diff}>
            <span>B against control</span>
            <b>{fmt(r.variant - r.control)}</b>
            <small>
              per 1,000 visitors · likely between {fmt(r.lo)} and {fmt(r.hi)}
            </small>
          </p>
          <div className={s.verdict} data-tone={v.tone} aria-live="polite">
            <b>{v.head}</b>
            <span>{v.text}</span>
          </div>
          <ul className={s.checks} role="list">
            <li data-ok="">
              <b>Split held</b>
              <span>
                {beat === 3 ? `${SPLIT.control.toLocaleString("en-US")} and ${SPLIT.variant.toLocaleString("en-US")}` : "Even, as planned"}
              </span>
            </li>
            {GUARD.map((g) => (
              <li key={g.name} data-ok="">
                <b>{g.name}</b>
                <span>
                  {g.control} and {g.variant}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <figure className={s.chart} aria-label={`The interval on the difference, day 1 to day ${r.day}: from ${fmt(r.lo)} to ${fmt(r.hi)} orders per 1,000 visitors`} role="img">
          <figcaption>Difference in orders per 1,000 visitors, with its likely range</figcaption>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {[-10, 0, 10, 20, 30].map((t) => (
              <g key={t}>
                <path d={`M36 ${Y(t)}H${W - 20}`} className={t === 0 ? s.zero : s.grid} />
                <text x="28" y={Y(t) + 4} className={s.tick} textAnchor="end">
                  {t > 0 ? `+${t}` : t < 0 ? `−${-t}` : "0"}
                </text>
              </g>
            ))}
            <g className={s.reveal} style={{ clipPath: `inset(0 ${(100 - shown).toFixed(2)}% 0 0)` }}>
              <polygon points={band} className={s.band} />
              <path d={mid} className={s.mid} />
            </g>
            <path d={`M${X(LAST)} 8V${H - 22}`} className={s.plan} />
            <text x={X(LAST)} y={H - 6} textAnchor="end" className={s.tick}>
              Planned sample, day {LAST}
            </text>
            <text x="36" y={H - 6} className={s.tick}>
              Day 1
            </text>
            <circle cx={X(r.day)} cy={Y(r.variant - r.control)} r="4.5" className={s.dot} />
            <rect x="-1" width="2" height="1" className={s.whisker} style={{ transform: `translate(${X(r.day)}px, ${Y(r.hi)}px) scaleY(${Y(r.lo) - Y(r.hi)})` }} />
          </svg>
        </figure>
      </div>

      {shipped && (
        <section className={s.shop} aria-label="The store's theme, with B published">
          <header>
            <Mark name="tile" label="Shopify" size={18} />
            <b>Theme editor</b>
            <span>Published</span>
          </header>
          <div className={s.shopPage}>
            <span className={s.shopName}>Huila, Colombia</span>
            <span className={s.shopPrice}>$19.00</span>
            <span className={s.shopShip}>{TEST.variant}</span>
          </div>
          <p>B is built into the live product page for every visitor, and the test is switched off.</p>
        </section>
      )}
    </div>
  );
}
