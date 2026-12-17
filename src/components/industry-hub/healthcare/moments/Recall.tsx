import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./recall.module.css";

/*
 * Email & marketing automation for clinics: reminders and the yearly
 * recall, written so that no message names a reason for a visit. The
 * journey sends an email, then a text a week later only to people who have
 * not booked; the pointer sends a test to the front desk. Tollenby Health
 * is fictional.
 */

const STEPS = [
  { when: "Day 0", what: "Email: It\u2019s time for your yearly visit" },
  { when: "Day 7", what: "If not booked: text with the booking link" },
  { when: "Day 21", what: "If not booked: the front desk calls" },
];

export function Recall() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Yearly visit recall</span>
        <span className={k.soft}>Primary care · due in November</span>
        <span className={`${k.chip} ${k.push}`}>1,240 people</span>
      </div>
      <div className={s.body}>
        <div className={s.journey}>
          <ol className={s.steps}>
            {STEPS.map((st, i) => (
              <li key={st.when} className={m.rise} style={at(150 + i * 150)}>
                <span className={s.when}>{st.when}</span>
                <span>{st.what}</span>
              </li>
            ))}
          </ol>
          <p className={`${s.rule} ${m.rise}`} style={at(700)}>
            Every message: no visit reason, no clinician&rsquo;s specialty, nothing a shared inbox would reveal.
          </p>
          <span className={`${k.ghost} ${s.test}`} {...cue(2200)}>
            <span className={m.press} style={at(2200)}>
              <span className={m.out} style={at(2330, 140)}>Send test to front desk</span>
              <span className={m.swap} style={at(2390)}>Test sent</span>
            </span>
          </span>
        </div>

        <div className={`${s.mail} ${m.sheet}`} style={at(450)}>
          <p className={s.from}>Tollenby Health</p>
          <p className={s.subject}>It&rsquo;s time for your yearly visit</p>
          <p>Hi {"{first name}"}, it has been about a year since your last visit at {"{clinic}"}. Book a time that suits you, online or by phone.</p>
          <span className={s.cta}>Book a visit</span>
          <p className={s.foot}>Reply STOP to texts or unsubscribe here. Questions about your care: use the patient portal.</p>
        </div>

        <div className={`${s.phone} ${m.rise}`} style={at(1300)} aria-hidden="true">
          <span className={s.bubble}>Tollenby Health: you&rsquo;re due for a yearly visit. Book here: tollenby.example/book</span>
        </div>
      </div>
    </div>
  );
}
