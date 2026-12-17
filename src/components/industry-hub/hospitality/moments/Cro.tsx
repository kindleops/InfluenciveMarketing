import type { ReactNode } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./cro.module.css";

/*
 * CRO: a test on a hotel group's booking panel, designed before it runs.
 * The original shows a nightly rate; the variant shows the full price for
 * the stay, taxes and fees included. The plan names the one figure that
 * decides it, the guardrail and the traffic it needs; the pointer sets the
 * scope to every property and starts it. There is no result here, only the
 * design. Vellamy is fictional.
 */

const PLAN = [
  { k: "Hypothesis", v: "More guests finish booking when the price they see is the price they pay." },
  { k: "Decides it", v: "Bookings per 1,000 visits" },
  { k: "Guardrail", v: "Revenue per booking must not fall" },
  { k: "Traffic", v: "Half of visitors to each, about 40,000 visits in all" },
];

export function Cro() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.title}>Booking panel: show the full price</span>
        <span className={s.status}>
          <span className={m.out} style={at(2950, 160)}>Not started</span>
          <span className={m.swap} style={at(3020)}>Running at 18 hotels</span>
        </span>
      </div>
      <div className={s.body}>
        <div className={s.variants}>
          <Variant name="A · Original">
            <p className={s.mockPrice}>
              From <b>$385</b> a night
            </p>
            <p className={s.mockFine}>Taxes and fees shown at checkout</p>
            <span className={s.mockBtn}>Check dates</span>
          </Variant>
          <Variant name="B · Full price" lead>
            <p className={s.mockPrice}>
              <b>$868</b> for 2 nights
            </p>
            <p className={s.mockFine}>Taxes and fees included</p>
            <span className={s.mockBtn}>Reserve</span>
          </Variant>
        </div>

        <div className={s.plan}>
          <p className={s.planHead}>Test plan</p>
          <dl className={s.planList}>
            {PLAN.map((p, i) => (
              <div key={p.k} className={m.rise} style={at(300 + i * 140)}>
                <dt>{p.k}</dt>
                <dd>{p.v}</dd>
              </div>
            ))}
            <div className={m.rise} style={at(860)}>
              <dt>Where</dt>
              <dd className={s.scope}>
                <span className={s.seg}>
                  <span>Charleston only</span>
                  <span data-on="" className={m.mark} style={at(1500, 300, { "--mark-from": "transparent", "--mark-ink-from": "#595e68" })} {...cue(1500)}>
                    All 18 hotels
                  </span>
                </span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div className={`${s.result} ${m.rise}`} style={at(1900)}>
        <p className={s.resultText}>
          <span className={m.out} style={at(2950, 200)}>No result is read until the full sample is in.</span>
          <span className={m.swap} style={at(3020)}>Started. The first read is due when 40,000 visits are in.</span>
        </p>
        <span className={`${s.ship} ${m.out}`} style={at(2950, 200)} {...cue(2800)}>
          <span className={m.press} style={at(2800)}>Start test</span>
        </span>
      </div>
    </div>
  );
}

function Variant({ name, lead, children }: { name: string; lead?: boolean; children: ReactNode }) {
  return (
    <div className={s.variant} data-lead={lead ? "" : undefined}>
      <p className={s.vName}>{name}</p>
      <div className={s.mock}>
        <p className={s.mockRoom}>The Courtyard King</p>
        {children}
      </div>
    </div>
  );
}
