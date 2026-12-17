import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./paid.module.css";

/*
 * Paid media for a home service company: the leads the local ads sent
 * this week, each marked booked or not, one disputed for being outside
 * the service area; and a rule that follows the weather, raising the
 * heating budget when the overnight low drops. The pointer switches the
 * rule on. Kettlerock is fictional; the figures are its working data.
 */

const LEADS = [
  { when: "Mon 6:12 am", what: "Furnace not starting · Clintonville", state: "Booked" },
  { when: "Mon 7:40 am", what: "No heat, upstairs only · Dublin", state: "Booked" },
  { when: "Mon 9:05 am", what: "Boiler service · Zanesville", state: "Disputed: outside area" },
  { when: "Mon 11:30 am", what: "Price for new furnace · Hilliard", state: "Estimate set" },
];

export function Paid() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Local ads · Heating</span>
        <span className={k.soft}>This week · 31 leads, 22 booked</span>
      </div>
      <div className={s.body}>
        <div className={s.leads}>
          {LEADS.map((l, i) => (
            <p key={l.when} className={`${s.lead} ${m.rise}`} style={at(150 + i * 100)} data-bad={l.state.startsWith("Disputed") ? "" : undefined}>
              <span className={s.when}>{l.when}</span>
              <span className={s.what}>{l.what}</span>
              <span className={s.state}>{l.state}</span>
            </p>
          ))}
        </div>
        <div className={`${s.rule} ${m.rise}`} style={at(700)}>
          <p className={s.rHead}>Weather rule</p>
          <p className={s.rLine}>
            When the overnight low in Columbus is under <b>20°F</b>, raise the heating budget from <b>$180</b> to <b>$420</b> a day, and pause cooling ads.
          </p>
          <div className={s.forecast} aria-hidden="true">
            {[
              ["Tue", 24],
              ["Wed", 17],
              ["Thu", 9],
              ["Fri", 14],
              ["Sat", 26],
            ].map(([d, t]) => (
              <span key={d} data-cold={(t as number) < 20 ? "" : undefined}>
                <small>{d}</small>
                {t}°
              </span>
            ))}
          </div>
          <div className={s.toggle}>
            <span>Rule</span>
            <span className={s.switch} {...cue(1900)}>
              <span className={`${s.on} ${m.fade}`} style={at(2050, 200)} aria-hidden="true" />
              <span className={`${s.knob} ${m.out}`} style={at(2050, 200)} aria-hidden="true" />
              <span className={`${s.knob} ${s.knobOn} ${m.fade}`} style={at(2060, 200)} aria-hidden="true" />
            </span>
            <span className={`${s.tState} ${k.stack}`}>
              <span className={m.out} style={at(2050, 160)}>Off</span>
              <span className={m.swap} style={at(2120)}>On · applies Wed to Fri</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
