"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { FLOW, MEDIAN_DAY, REORDER, REORDER_FROM } from "./model";
import s from "./flow.module.css";

/*
 * Act one: a replenishment flow in Klaviyo, already live. An order for one
 * tin starts it; a time delay holds the reminder; a conditional split lets
 * anyone who has reordered in the meantime leave, and the rest get the
 * email. Each step carries the builder's own counts for the last 90 days.
 *
 * The work in the act: the delay is opened beside a chart of how long the
 * tin lasts the customers who reorder it, moved from 24 to 21 days so the
 * reminder lands before half of them run out rather than on the day, and
 * the flow is saved. The first frame is the whole flow, with the email it
 * sends open in the panel.
 */

export const FLOW_BEATS = [1000, 1000, 900];
export const FLOW_CUES = [null, "kl-delay", "kl-days", "kl-save"];

const n0 = (n: number) => n.toLocaleString("en-US");

function Tin() {
  return (
    <svg viewBox="0 0 280 110" className={s.tin} aria-hidden="true" focusable="false">
      <rect width="280" height="110" fill="#eef0e6" />
      <rect x="112" y="16" width="56" height="82" rx="6" fill="#2f3b2a" />
      <rect x="108" y="12" width="64" height="12" rx="4" fill="#3d4b36" />
      <rect x="120" y="44" width="40" height="30" rx="2" fill="#d9c9a3" />
      <path d="M128 54h24M128 62h16" stroke="#2f3b2a" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="140" cy="100" rx="40" ry="4" fill="#000" opacity="0.12" />
      <path d="M64 86c10-14 26-14 36 0" fill="none" stroke="#7b8b5c" strokeWidth="3" strokeLinecap="round" />
      <path d="M190 82c8-10 20-12 30-2" fill="none" stroke="#7b8b5c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* Days from one order of the tin to the next, with the median and the send day marked. */
function Reorder({ day }: { day: number }) {
  const W = 300;
  const H = 112;
  const max = Math.max(...REORDER);
  const bw = W / REORDER.length;
  const x = (d: number) => ((d - REORDER_FROM) / 2) * bw;
  return (
    <figure className={s.reorder} role="img" aria-label={`Repeat buyers by days to their next order. Half have reordered by day ${MEDIAN_DAY}; the reminder goes on day ${day}.`}>
      <svg viewBox={`0 -14 ${W} ${H + 30}`} aria-hidden="true">
        {REORDER.map((v, i) => (
          <rect key={i} x={i * bw + 1.5} y={H - (v / max) * (H - 8)} width={bw - 3} height={(v / max) * (H - 8)} rx="1.5" className={REORDER_FROM + i * 2 < day ? s.barBefore : s.bar} />
        ))}
        <path d={`M${x(MEDIAN_DAY)} -2V${H}`} className={s.median} />
        <text x={x(MEDIAN_DAY) + 5} y="6" className={s.axis}>
          Half reordered
        </text>
        <g className={s.sendMark} style={{ transform: `translateX(${x(day)}px)` }}>
          <path d={`M0 -12V${H}`} />
          <text x="-5" y="-3" textAnchor="end">
            Sent
          </text>
        </g>
        <text x="0" y={H + 15} className={s.axis}>
          Day {REORDER_FROM}
        </text>
        <text x={W} y={H + 15} textAnchor="end" className={s.axis}>
          Day 40
        </text>
      </svg>
    </figure>
  );
}

export function FlowAct({ beat }: Stage) {
  const picked = beat >= 1 ? "delay" : "email";
  const wait = beat >= 2 ? FLOW.wait[1] : FLOW.wait[0];
  const saved = beat >= 3;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="klaviyo" size={22} />
        <span className={s.crumb}>Flows</span>
        <b className={s.name}>{FLOW.name}</b>
        <span className={s.status}>
          <i aria-hidden="true" />
          Live
        </span>
        <span className={s.save} data-cue="kl-save" data-done={saved ? "" : undefined}>
          {saved ? "Saved" : beat === 2 ? "Save changes" : "Save"}
        </span>
      </header>
      <div className={s.body}>
        <div className={s.canvas} aria-label="The flow, with each step's count for the last 90 days" role="group">
          <div className={s.node} data-kind="trigger">
            <small>Trigger</small>
            <b>{FLOW.trigger}</b>
            <span>{FLOW.filter}</span>
            <em className={s.count}>{n0(FLOW.entered)} entered</em>
          </div>
          <span className={s.wire} aria-hidden="true" />
          <div className={s.node} data-kind="delay" data-cue="kl-delay" data-picked={picked === "delay" ? "" : undefined}>
            <small>
              Time delay <span className={s.window}>· weekdays, 8 to 11 AM local time</span>
            </small>
            <b>
              Wait <span key={wait} className={s.days}>{wait} days</span>
            </b>
          </div>
          <span className={s.wire} aria-hidden="true" />
          <div className={s.node} data-kind="split">
            <small>Conditional split</small>
            <b>{FLOW.split}</b>
          </div>
          <div className={s.branches}>
            <div className={s.branch} data-side="yes">
              <span className={s.label}>
                Yes <em>{n0(FLOW.yes)}</em>
              </span>
              <div className={s.node} data-kind="email" data-picked={picked === "email" ? "" : undefined}>
                <small>Email</small>
                <b>{FLOW.email.name}</b>
                <dl className={s.stats}>
                  <div>
                    <dt>Delivered</dt>
                    <dd>{n0(FLOW.delivered)}</dd>
                  </div>
                  <div>
                    <dt>Clicked</dt>
                    <dd>{n0(FLOW.clicked)}</dd>
                  </div>
                  <div>
                    <dt>Placed Order</dt>
                    <dd>{n0(FLOW.ordered)}</dd>
                  </div>
                  <div>
                    <dt>Revenue</dt>
                    <dd>{FLOW.revenue}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className={s.branch} data-side="no">
              <span className={s.label}>
                No <em>{n0(FLOW.no)}</em>
              </span>
              <span className={s.exit}>
                <b>Exit</b>
                Already reordered
              </span>
            </div>
          </div>
        </div>
        <div role="group" className={s.panel} aria-label="The selected step">
          {picked === "email" ? (
            <div className={s.mail} key="e">
              <div className={s.inbox}>
                <b>Merrivane Tea Co.</b>
                <span className={s.subject}>{FLOW.email.subject}</span>
                <span className={s.preview}>{FLOW.email.preview}</span>
              </div>
              <div className={s.letter}>
                <p className={s.logo}>Merrivane</p>
                <Tin />
                <p className={s.headline}>Running low on Earl Grey?</p>
                <p className={s.copy}>Your last tin should be nearly done. The same blend is ready, with your address and card filled in.</p>
                <span className={s.cta}>Reorder the tin</span>
              </div>
            </div>
          ) : (
            <div className={s.detail} key="d">
              <small>Time delay</small>
              <b>Wait {wait} days</b>
              <span className={s.field} data-cue="kl-days" data-edited={beat >= 2 ? "" : undefined}>
                <em>Days</em>
                <span key={wait}>{wait}</span>
              </span>
              <p className={s.why}>Days from one order of this tin to the next</p>
              <Reorder day={wait} />
              <p>{beat >= 2 ? "At day 21, four in five buyers have yet to reorder. At day 24, as the split shows, it was two in three." : "On day 24, a third of buyers have already reordered."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
