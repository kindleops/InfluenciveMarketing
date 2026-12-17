import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./cro.module.css";

/*
 * Conversion for clinics: where new patients leave the booking flow. Most
 * stop at the insurance step, before they have seen a time; the variant
 * shows times first and asks for the plan after one is held. The pointer
 * starts the test. A fictional practice's working data.
 */

const STEPS = [
  { name: "Visit type", left: 100 },
  { name: "Clinic", left: 86 },
  { name: "Insurance", left: 49 },
  { name: "Time", left: 41 },
  { name: "Your details", left: 33 },
];

export function Cro() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Booking flow · new patients</span>
        <span className={k.soft}>Last 30 days · 4,860 starts</span>
      </div>
      <div className={s.body}>
        <div className={s.funnel}>
          <p className={k.label}>Still in the flow, of every 100 who start</p>
          {STEPS.map((st, i) => (
            <div key={st.name} className={s.step} data-drop={st.name === "Insurance" ? "" : undefined}>
              <span className={s.sName}>{st.name}</span>
              <span className={s.track}>
                <span className={`${s.fill} ${m.grow}`} style={{ ...at(150 + i * 90, 600), width: `${st.left}%` }} />
              </span>
              <span className={s.sNum}>{st.left}</span>
            </div>
          ))}
        </div>

        <div className={`${s.plan} ${m.rise}`} style={at(900)}>
          <p className={s.pHead}>Variant B</p>
          <ol className={s.order}>
            <li>Visit type</li>
            <li>Clinic</li>
            <li data-moved="">Time, held for 10 minutes</li>
            <li data-moved="">Insurance</li>
            <li>Your details</li>
          </ol>
          <p className={s.goal}>
            <span className={k.label}>Read on</span> Booked visits per 100 starts
          </p>
          <span className={`${k.btn} ${s.go}`} {...cue(2100)}>
            <span className={m.press} style={at(2100)}>
              <span className={m.out} style={at(2230, 140)}>Start test, half of traffic</span>
              <span className={m.swap} style={at(2290)}>Running · day 1 of 28</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
