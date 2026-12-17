import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./cro.module.css";

/*
 * Conversion for a home service company: the bar that stays at the bottom
 * of every phone page. One version leads with the phone number, the other
 * with booking online; calls are tracked to booked jobs, so the test is
 * read on jobs, not taps. A fictional company's working data.
 */

export function Cro() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Test · Sticky bar on phones</span>
        <span className={k.soft}>Day 21 · 9,240 phone visits</span>
      </div>
      <div className={s.body}>
        <div className={s.phones}>
          <div className={`${s.phone} ${m.rise}`} style={at(150)}>
            <span className={s.page} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className={s.bar}>
              <span className={s.primary}>Call now</span>
              <span className={s.secondary}>Book</span>
            </span>
            <small>A · Call first</small>
          </div>
          <div className={`${s.phone} ${m.rise}`} style={at(300)}>
            <span className={s.page} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className={s.bar}>
              <span className={s.primary}>Book online</span>
              <span className={s.secondary}>Call</span>
            </span>
            <small>B · Book first</small>
          </div>
        </div>
        <div className={`${s.read} ${m.rise}`} style={at(600)}>
          <p className={k.label}>Booked jobs per 100 phone visits</p>
          <p className={s.row}>
            <span>A</span>
            <span className={s.track}>
              <span className={`${s.fill} ${m.grow}`} style={{ ...at(800, 600), width: "62%" }} />
            </span>
            <b>6.2</b>
          </p>
          <p className={s.row}>
            <span>B</span>
            <span className={s.track}>
              <span className={`${s.fill} ${s.fillB} ${m.grow}`} style={{ ...at(900, 600), width: "71%" }} />
            </span>
            <b>7.1</b>
          </p>
          <p className={s.split}>B: fewer calls, more online bookings after 8 pm, when nobody answers the phone.</p>
          <span className={`${k.btn} ${s.go}`} {...cue(2000)}>
            <span className={m.press} style={at(2000)}>
              <span className={m.out} style={at(2130, 140)}>Ship B, keep calls after hours</span>
              <span className={m.swap} style={at(2190)}>B is live on all pages</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
