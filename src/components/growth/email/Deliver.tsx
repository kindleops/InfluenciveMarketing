"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { COMPLAINTS, DOMAIN, GMAIL_LIMIT, RECORDS } from "./model";
import s from "./deliver.module.css";

/*
 * Act three: deliverability. The sending domain's records are checked:
 * SPF and DKIM pass, DMARC is missing and gets published; one-click
 * unsubscribe goes into every marketing email's headers. Beside them,
 * Google Postmaster Tools: the share of Gmail recipients marking the mail
 * as spam, per 1,000 delivered, against Gmail's limit. Once mail goes only
 * to engaged subscribers, with an easy way out, the line falls well under
 * it over the month.
 */

export const DELIVER_BEATS = [900, 900, 1100];
export const DELIVER_CUES = [null, "dv-dmarc", "dv-unsub", "dv-range"];

const W = 420;
const H = 200;
const X = (i: number) => 34 + (i / 29) * (W - 48);
const Y = (v: number) => 14 + ((4 - v) / 4) * (H - 40);

export function DeliverAct({ beat }: Stage) {
  const days = beat >= 3 ? 30 : 10;
  const line = COMPLAINTS.slice(0, days)
    .map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`)
    .join(" ");
  const last = COMPLAINTS[days - 1];
  const rows = [
    { key: "spf", name: "SPF", host: RECORDS[0].host, value: RECORDS[0].value, ok: true },
    { key: "dkim", name: "DKIM", host: RECORDS[1].host, value: RECORDS[1].value, ok: true },
    { key: "dmarc", name: "DMARC", host: RECORDS[2].host, value: beat >= 1 ? RECORDS[2].value : RECORDS[2].before, ok: beat >= 1, cue: "dv-dmarc" },
    { key: "unsub", name: "One-click unsubscribe", host: "List-Unsubscribe-Post header", value: beat >= 2 ? "List-Unsubscribe=One-Click" : "Not in marketing emails", ok: beat >= 2, cue: "dv-unsub" },
  ];
  return (
    <div className={s.app}>
      <section className={s.auth} aria-label="Sending domain">
        <header className={s.head}>
          <Mark name="envelope" size={18} />
          <b>Sending domain</b>
          <span className={s.domain}>{DOMAIN}</span>
        </header>
        <ul className={s.records} role="list">
          {rows.map((r) => (
            <li key={r.key} data-ok={r.ok ? "" : undefined} data-cue={r.cue}>
              <span className={s.state} role="img" aria-label={r.ok ? "Passes" : "Fails"} />
              <span className={s.recordName}>
                <b>{r.name}</b>
                <small>{r.host}</small>
              </span>
              <code className={s.value}>{r.value}</code>
            </li>
          ))}
        </ul>
        <p className={s.rule}>Gmail requires all four from anyone sending it 5,000 or more messages a day, and Yahoo asks the same of bulk senders.</p>
      </section>
      <section className={s.postmaster} aria-label="Postmaster Tools">
        <header className={s.head}>
          <Mark name="google" size={18} />
          <b>Postmaster Tools</b>
          <span className={s.range} data-cue="dv-range">
            {beat >= 3 ? "Last 30 days" : "Last 10 days"}
          </span>
        </header>
        <div className={s.stats}>
          <span>
            <small>Spam rate, per 1,000</small>
            <b>{last.toFixed(1)}</b>
          </span>
          <span>
            <small>Domain reputation</small>
            <b data-rep={beat >= 3 ? "high" : "medium"}>{beat >= 3 ? "High" : "Medium"}</b>
          </span>
        </div>
        <figure className={s.chart} role="img" aria-label={`Spam rate by day: ${COMPLAINTS[0]} per 1,000 at the start, ${last} per 1,000 on day ${days}. Gmail's limit is ${GMAIL_LIMIT} per 1,000.`}>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {[0, 1, 2, 3, 4].map((t) => (
              <g key={t}>
                <path d={`M34 ${Y(t)}H${W - 14}`} className={t === GMAIL_LIMIT ? s.limit : s.grid} />
                <text x="26" y={Y(t) + 4} textAnchor="end" className={s.tick}>
                  {t}
                </text>
              </g>
            ))}
            <text x={W - 14} y={Y(GMAIL_LIMIT) - 6} textAnchor="end" className={s.limitText}>
              Gmail’s limit
            </text>
            <path d={line} className={s.line} />
            <circle cx={X(days - 1)} cy={Y(last)} r="4" className={s.dot} />
            <text x="34" y={H - 6} className={s.tick}>
              Day 1
            </text>
            <text x={W - 14} y={H - 6} textAnchor="end" className={s.tick}>
              Day 30
            </text>
          </svg>
        </figure>
      </section>
    </div>
  );
}
