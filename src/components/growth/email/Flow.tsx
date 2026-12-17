"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { FLOW } from "./model";
import s from "./flow.module.css";

/*
 * Act one: a replenishment flow in Klaviyo. It starts from an order for
 * one tin; the wait is set from how long that tin lasts the customers who
 * reorder it; a split lets anyone who has already reordered leave; the
 * email that remains is written and previewed; then the flow goes live.
 * The panel on the right always shows the step just added.
 */

export const FLOW_BEATS = [900, 900, 1000, 900];
export const FLOW_CUES = [null, "kl-delay", "kl-split", "kl-email", "kl-live"];

function Tin() {
  return (
    <svg viewBox="0 0 280 120" className={s.tin} aria-hidden="true" focusable="false">
      <rect width="280" height="120" fill="#eef0e6" />
      <rect x="112" y="18" width="56" height="88" rx="6" fill="#2f3b2a" />
      <rect x="108" y="14" width="64" height="12" rx="4" fill="#3d4b36" />
      <rect x="120" y="48" width="40" height="30" rx="2" fill="#d9c9a3" />
      <path d="M128 58h24M128 66h16" stroke="#2f3b2a" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="140" cy="108" rx="40" ry="4" fill="#000" opacity="0.12" />
      <path d="M64 92c10-14 26-14 36 0" fill="none" stroke="#7b8b5c" strokeWidth="3" strokeLinecap="round" />
      <path d="M190 88c8-10 20-12 30-2" fill="none" stroke="#7b8b5c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function FlowAct({ beat }: Stage) {
  const live = beat >= 4;
  const step = Math.min(beat, 3);
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="klaviyo" size={22} />
        <span className={s.crumb}>Flows</span>
        <b className={s.name}>{FLOW.name}</b>
        <span className={s.status} data-live={live ? "" : undefined}>
          <i aria-hidden="true" />
          {live ? "Live" : "Draft"}
        </span>
        <span className={s.update} data-cue="kl-live">
          {live ? "Live" : "Update status"}
        </span>
      </header>
      <div className={s.body}>
        <div className={s.canvas} aria-label="The flow" role="group">
          <div className={s.node} data-kind="trigger" data-picked={step === 0 ? "" : undefined}>
            <small>Trigger</small>
            <b>{FLOW.trigger}</b>
            <span>{FLOW.filter}</span>
          </div>
          <span className={s.wire} aria-hidden="true" />
          {beat >= 1 ? (
            <div className={s.node} data-kind="delay" data-picked={step === 1 ? "" : undefined} data-fresh={beat === 1 ? "" : undefined}>
              <small>Time delay</small>
              <b>Wait {FLOW.wait}</b>
            </div>
          ) : (
            <span className={s.add} data-cue="kl-delay">
              + Add action
            </span>
          )}
          {beat >= 1 && <span className={s.wire} aria-hidden="true" />}
          {beat >= 2 ? (
            <div className={s.node} data-kind="split" data-picked={step === 2 ? "" : undefined} data-fresh={beat === 2 ? "" : undefined}>
              <small>Conditional split</small>
              <b>{FLOW.split}</b>
            </div>
          ) : (
            beat >= 1 && (
              <span className={s.add} data-cue="kl-split">
                + Add action
              </span>
            )
          )}
          {beat >= 2 && (
            <div className={s.branches}>
              <div className={s.branch}>
                <span className={s.label}>Yes</span>
                <span className={s.exit}>Exit</span>
              </div>
              <div className={s.branch}>
                <span className={s.label}>No</span>
                {beat >= 3 ? (
                  <div className={s.node} data-kind="email" data-picked={step === 3 ? "" : undefined} data-fresh={beat === 3 ? "" : undefined}>
                    <small>Email</small>
                    <b>{FLOW.email.name}</b>
                  </div>
                ) : (
                  <span className={s.add} data-cue="kl-email">
                    + Email
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
        <aside className={s.panel} aria-label="The selected step">
          {step === 0 && (
            <div className={s.detail} key="t">
              <small>Trigger</small>
              <b>{FLOW.trigger}</b>
              <p>Starts when someone buys the tin. Each person enters once per order.</p>
              <span className={s.field}>
                <em>Trigger filter</em>
                {FLOW.filter}
              </span>
            </div>
          )}
          {step === 1 && (
            <div className={s.detail} key="d">
              <small>Time delay</small>
              <b>Wait {FLOW.wait}</b>
              <p>{FLOW.why} The reminder lands a couple of days before the tin runs out.</p>
              <span className={s.field}>
                <em>Send window</em>
                Weekdays, 8 AM to 11 AM in the customer’s time zone
              </span>
            </div>
          )}
          {step === 2 && (
            <div className={s.detail} key="s">
              <small>Conditional split</small>
              <b>Already reordered?</b>
              <p>Anyone who has bought again since entering leaves the flow, so nobody is reminded to buy what they just bought.</p>
              <span className={s.field}>
                <em>Condition</em>
                {FLOW.split}
              </span>
            </div>
          )}
          {step === 3 && (
            <div className={s.mail} key="e">
              <div className={s.inbox}>
                <b>Halvorne Tea Co.</b>
                <span className={s.subject}>{FLOW.email.subject}</span>
                <span className={s.preview}>{FLOW.email.preview}</span>
              </div>
              <div className={s.letter}>
                <p className={s.logo}>HALVORNE</p>
                <Tin />
                <p className={s.headline}>Running low on Earl Grey?</p>
                <p className={s.copy}>Your last tin should be nearly done. The same blend is ready to go, with your address and card already filled in.</p>
                <span className={s.cta}>Reorder the tin</span>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
