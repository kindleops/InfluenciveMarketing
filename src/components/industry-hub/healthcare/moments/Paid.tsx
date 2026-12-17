import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./paid.module.css";

/*
 * Paid media for clinics: a search campaign for physical therapy, with the
 * words it should never show for, and what the ad platform is told when a
 * visit is booked. What may be sent is the practice privacy officer's
 * call, not a default: here, a bare count from the server; the page, the
 * visit type and the person never. The pointer turns off the browser tag
 * that would have sent the page address.
 * Tollenby Health is fictional.
 */

const SENT = ["Event: booking_confirmed", "Clinic region: Triangle"];
const HELD = ["Page address", "Visit type", "Name, email, phone"];

export function Paid() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Physical therapy · Durham and Cary</span>
        <span className={k.soft}>Search campaign</span>
        <span className={`${k.chip} ${k.push}`}>Pending privacy officer</span>
      </div>
      <div className={s.body}>
        <div className={s.col}>
          <div className={`${k.panel} ${s.ad}`}>
            <p className={s.sponsored}>Sponsored · tollenby.example</p>
            <p className={s.headline}>Physical Therapy in Cary &amp; Durham | Same-Week Visits</p>
            <p className={s.desc}>Book online in two minutes. Evening hours at three clinics. Most major plans accepted.</p>
          </div>
          <div className={`${k.panel} ${s.box}`}>
            <p className={k.label}>Never show for</p>
            <p className={s.negs}>
              {["jobs", "salary", "school", "degree", "free", "exercises at home"].map((n, i) => (
                <span key={n} className={`${s.neg} ${m.pop}`} style={at(250 + i * 70, 260)}>
                  &minus;{n}
                </span>
              ))}
            </p>
          </div>
        </div>

        <section className={`${k.panel} ${s.data}`} aria-label="What a booked visit sends">
          <p className={s.dHead}>When a visit is booked</p>
          <p className={k.label}>Proposed, sent from the server</p>
          <ul className={s.list} role="list">
            {SENT.map((x, i) => (
              <li key={x} className={`${s.sent} ${m.rise}`} style={at(500 + i * 90)}>
                {x}
              </li>
            ))}
          </ul>
          <p className={k.label}>Never sent</p>
          <ul className={s.list} role="list">
            {HELD.map((x, i) => (
              <li key={x} className={`${s.held} ${m.rise}`} style={at(800 + i * 90)}>
                {x}
              </li>
            ))}
          </ul>
          <p className={s.rule}>The practice&rsquo;s privacy officer decides what, if anything, is sent. Nothing goes until they sign off.</p>
          <div className={s.tag}>
            <span>Browser ad tag on booking pages</span>
            <span className={s.switch} {...cue(1900)}>
              <span className={`${s.on} ${m.out}`} style={at(2050, 200)} aria-hidden="true" />
              <span className={`${s.knob} ${s.knobOn} ${m.out}`} style={at(2050, 200)} aria-hidden="true" />
              <span className={`${s.knob} ${m.fade}`} style={at(2060, 200)} aria-hidden="true" />
            </span>
            <span className={`${s.tagState} ${k.stack}`}>
              <span className={m.out} style={at(2050, 160)}>On</span>
              <span className={m.swap} style={at(2120)}>Off</span>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
