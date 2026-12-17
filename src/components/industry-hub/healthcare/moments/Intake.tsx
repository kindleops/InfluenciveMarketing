import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./intake.module.css";

/*
 * Workflow & AI automation for clinics: a referral arrives as a scanned
 * page. A model reads it into fields, the plan is checked for coverage,
 * and what is missing is asked for; a coordinator reviews before anything
 * is booked. The page is shown blurred, as staff see it in a thumbnail,
 * and every name and clinic here is fictional.
 */

const FIELDS = [
  { k: "Service", v: "Physical therapy, evaluation and treatment" },
  { k: "Preferred clinic", v: "Cary" },
  { k: "Referring clinic", v: "Read from letterhead" },
  { k: "Plan", v: "Commercial PPO" },
];

export function Intake() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Referral intake</span>
        <span className={k.soft}>Received 10:04 am · fax line</span>
        <span className={`${k.chip} ${k.push}`}>1 of 6 today</span>
      </div>
      <div className={s.body}>
        <div className={s.scan} aria-hidden="true">
          <span className={s.head} />
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className={s.line} style={{ width: `${[88, 72, 94, 60, 85, 78, 92, 55, 70][i]}%` }} />
          ))}
          <span className={`${s.scanBar} ${m.fade}`} style={at(150, 400)} />
          <span className={s.sig} />
        </div>

        <div className={s.read}>
          {FIELDS.map((f, i) => (
            <div key={f.k} className={`${s.field} ${m.rise}`} style={at(400 + i * 140)}>
              <span>{f.k}</span>
              <b>{f.v}</b>
            </div>
          ))}
          <div className={`${s.checks} ${m.rise}`} style={at(1100)}>
            <p className={s.check} data-ok="">Coverage active · checked with the plan</p>
            <p className={s.check}>Signed order missing · requested from the referring clinic</p>
          </div>
          <div className={s.actions}>
            <span className={k.stack}>
              <span className={`${s.status} ${m.out}`} style={at(2400, 160)}>Ready for coordinator review</span>
              <span className={`${s.status} ${s.ok} ${m.swap}`} style={at(2460)}>Approved · patient will be texted to book</span>
            </span>
            <span className={`${k.btn} ${m.out}`} style={at(2400, 200)} {...cue(2250)}>
              <span className={m.press} style={at(2250)}>
                Approve
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
