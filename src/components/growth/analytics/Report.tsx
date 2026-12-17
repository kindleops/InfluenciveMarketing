"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { CHANNELS, RANGES, TABLE, VIEWS } from "./model";
import s from "./report.module.css";

/*
 * Act two: the report the team opens, in Looker Studio. The date range
 * moves from four weeks to a quarter, the channel control narrows it to
 * paid search, and last year's line is laid under this year's. Every chart
 * and scorecard redraws from the same model the warehouse built, so the
 * numbers agree wherever they are read. Last, Google Ads' change history
 * opens in front: the week paid search pulled away from last year is the
 * week its budget was raised, and the report marks it.
 */

export const REPORT_BEATS = [1000, 1000, 1000, 1100];
export const REPORT_CUES = [null, "ls-range", "ls-channel", "ls-compare", null];
/** The week the change in Google Ads landed, on the quarter's line. */
const CHANGE_AT = 6;

const W = 560;
const H = 170;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const int = (n: number) => Math.round(n).toLocaleString("en-US");

function path(line: number[], max: number) {
  return line.map((v, i) => `${i ? "L" : "M"}${(20 + (i / (line.length - 1)) * (W - 30)).toFixed(1)} ${(H - 22 - (v / max) * (H - 40)).toFixed(1)}`).join(" ");
}

export function ReportAct({ beat }: Stage) {
  const v = VIEWS[Math.min(beat, 3)];
  const noted = beat >= 4;
  const range = beat >= 1 ? RANGES[1] : RANGES[0];
  const channel = beat >= 2 ? CHANNELS[1] : CHANNELS[0];
  const max = Math.max(...v.line, ...(v.prior ?? [])) * 1.12;
  const k = beat === 0 ? 0.32 : 1;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="studio" size={20} />
        <b>Arvenna marketing</b>
        <span className={s.page}>Page 1 of 3</span>
      </header>
      <div className={s.canvas}>
        <div className={s.controls}>
          <span className={s.control} data-cue="ls-range" data-changed={beat >= 1 ? "" : undefined}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="2" y="3" width="12" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {range}
          </span>
          <span className={s.control} data-cue="ls-channel" data-changed={beat >= 2 ? "" : undefined}>
            Channel: {channel}
          </span>
          <span className={s.control} data-cue="ls-compare" data-changed={beat >= 3 ? "" : undefined}>
            {beat >= 3 ? "Compared with last year" : "No comparison"}
          </span>
        </div>
        <div className={s.cards}>
          <div className={s.card}>
            <small>Sessions</small>
            <b>
              <Count value={v.sessions} format={int} />
            </b>
          </div>
          <div className={s.card}>
            <small>Orders</small>
            <b>
              <Count value={v.orders} format={int} />
            </b>
          </div>
          <div className={s.card}>
            <small>Revenue</small>
            <b>
              <Count value={v.revenue} format={usd} />
            </b>
          </div>
          <div className={s.card}>
            <small>Ad cost per order</small>
            <b>
              <Count value={v.cpo} format={(n) => `$${n.toFixed(2)}`} />
            </b>
          </div>
        </div>
        <div className={s.lower}>
          <figure className={s.chart} role="img" aria-label={`Revenue by ${beat === 0 ? "two days" : "week"}, ${range.toLowerCase()}, ${channel.toLowerCase()}`}>
            <figcaption>
              Revenue, in thousands
              <span className={s.key}>
                <i data-k="now" /> This year
                {v.prior && (
                  <>
                    <i data-k="prior" /> Last year
                  </>
                )}
              </span>
            </figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              {[0.25, 0.5, 0.75, 1].map((t) => (
                <path key={t} d={`M20 ${H - 22 - t * (H - 40)}H${W - 10}`} className={s.grid} />
              ))}
              <path d={`M20 ${H - 22}H${W - 10}`} className={s.axis} />
              {v.prior && <path d={path(v.prior, max)} className={s.prior} />}
              <path d={path(v.line, max)} className={s.line} />
              {noted && <path d={`M${(20 + (CHANGE_AT / (v.line.length - 1)) * (W - 30)).toFixed(1)} 8V${H - 22}`} className={s.mark} />}
            </svg>
            {noted && (
              <span className={s.markLabel} style={{ left: `${((20 + (CHANGE_AT / (v.line.length - 1)) * (W - 30)) / W) * 100}%` }}>
                Budget raised
              </span>
            )}
          </figure>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Default channel group</th>
                <th scope="col">Sessions</th>
                <th scope="col">Orders</th>
              </tr>
            </thead>
            <tbody>
              {TABLE.map((r) => (
                <tr key={r.channel} data-dim={beat >= 2 && r.channel !== "Paid search" ? "" : undefined}>
                  <th scope="row">{r.channel}</th>
                  <td>{int(r.sessions * k)}</td>
                  <td>{int(r.orders * k)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {noted && (
        <section className={s.history} aria-label="Google Ads change history">
          <header>
            <Mark name="ads" size={18} />
            <b>Change history</b>
            <span>Google Ads</span>
          </header>
          <p>
            <small>Week 7 · Search, non-brand bikes</small>
            Average daily budget <s>$300.00</s> <b>$420.00</b>
          </p>
        </section>
      )}
    </div>
  );
}
