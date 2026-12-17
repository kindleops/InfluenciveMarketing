import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./tech.module.css";

/*
 * Web apps & backend for a home service company: the technician's tablet
 * in the customer's kitchen. Three options from the company's own price
 * book, explained plainly; the homeowner picks one and signs, and the
 * office board, the parts order and the invoice update without a call.
 * Kettlerock and its people are fictional; prices are its own.
 */

const OPTIONS = [
  { tier: "Good", what: "Replace the failed igniter", price: "$286", note: "Today" },
  { tier: "Better", what: "Igniter, flame sensor and a full tune-up", price: "$412", note: "Today · 1 year parts" },
  { tier: "Best", what: "New 96 AFUE furnace, installed Thursday", price: "$5,940", note: "Financing available" },
];

export function Tech() {
  return (
    <div className={s.desk}>
      <div className={s.tablet}>
        <div className={s.screen}>
          <p className={s.tTop}>
            <b>Job #48127 · Options</b>
            <span>Luis</span>
          </p>
          {OPTIONS.map((o, i) => (
            <div key={o.tier} className={`${s.opt} ${m.rise}`} style={at(150 + i * 120)} data-pick={i === 1 ? "" : undefined} {...(i === 1 ? cue(1300) : {})}>
              <span className={s.tier}>{o.tier}</span>
              <span className={s.what}>
                {o.what}
                <small>{o.note}</small>
              </span>
              <b className={s.price}>{o.price}</b>
              {i === 1 && <span className={`${s.ring} ${m.fade}`} style={at(1400, 240)} aria-hidden="true" />}
            </div>
          ))}
          <div className={s.sign}>
            <svg viewBox="0 0 160 30" className={s.sig} aria-hidden="true">
              <path className={m.draw} style={at(1700, 700)} pathLength={1} d="M4 22 C 18 4, 26 28, 38 14 S 58 6, 64 20 S 84 26, 96 10 S 120 16, 132 18 L 156 12" />
            </svg>
            <span>Homeowner signature</span>
          </div>
        </div>
      </div>
      <div className={`${s.sync} ${m.rise}`} style={at(500)}>
        <p className={s.syncHead}>Office · live</p>
        <p className={m.fade} style={at(2450)}>
          Board: #48127 sold, Better
        </p>
        <p className={m.fade} style={at(2550)}>
          Parts: flame sensor pulled from truck 7
        </p>
        <p className={m.fade} style={at(2650)}>
          Invoice: $412 ready to send
        </p>
        <p className={`${s.idle} ${m.out}`} style={at(2400, 160)}>
          Waiting for signature&hellip;
        </p>
      </div>
    </div>
  );
}
