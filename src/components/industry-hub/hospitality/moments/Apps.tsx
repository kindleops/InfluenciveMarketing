import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms: a private club's member app, and the systems behind it
 * answering in order when a member books a court: the courts schedule, the
 * member ledger and the staff app. The Calder Club and its member are
 * fictional.
 */

const EVENTS = [
  { at: 0, time: "7:42 pm", system: "Dining POS", text: "Table 12 seated, 4 members" },
  { at: 1500, time: "7:48 pm", system: "Courts", text: "Court 2 held, Sun 9:00 am, for J. Whitlock" },
  { at: 1850, time: "7:48 pm", system: "Member ledger", text: "$40 court fee posted to the account" },
  { at: 2200, time: "7:48 pm", system: "Staff app", text: "Pro shop: string the racquet by 8:30 am" },
];

export function Apps() {
  return (
    <div className={s.app}>
      <div className={s.stage}>
        <div className={s.phone}>
          <p className={s.club}>The Calder Club</p>
          <p className={s.hello}>Good evening, James.</p>
          <div className={s.tonight}>
            <span className={s.small}>Tonight</span>
            <span className={s.big}>Dining room, 8:00 pm</span>
            <span className={s.small}>Table for two · your usual corner</span>
          </div>
          <p className={s.section}>This weekend</p>
          <ul role="list" className={s.list}>
            <li>
              <span>
                <b>Squash, court 2</b>
                <small>Sun, 9:00 am</small>
              </span>
              <span className={s.action} {...cue(1300)}>
                <span className={`${s.btn} ${m.out}`} style={at(1450, 180)}>
                  <span className={m.press} style={at(1300)}>Book</span>
                </span>
                <span className={`${s.booked} ${m.pop}`} style={at(1500)}>
                  Booked
                </span>
              </span>
            </li>
            <li>
              <span>
                <b>Guest pass</b>
                <small>Sat · 2 of 6 left this year</small>
              </span>
              <span className={s.ghost}>Request</span>
            </li>
            <li>
              <span>
                <b>Wine dinner, Burgundy</b>
                <small>Sat, 7:00 pm · 8 seats left</small>
              </span>
              <span className={s.ghost}>Join</span>
            </li>
          </ul>
          <p className={`${s.toast} ${m.rise}`} style={at(1650)}>
            Court 2 is yours on Sunday at 9:00 am.
          </p>
        </div>
      </div>

      <div className={s.systems}>
        <p className={s.sysHead}>Club systems</p>
        <ol className={s.events}>
          {EVENTS.map((e) => (
              <li key={e.text} className={e.at ? m.drop : undefined} style={e.at ? at(e.at, 380) : undefined}>
                <span className={s.time}>{e.time}</span>
                <span className={s.sys}>{e.system}</span>
                <span className={s.text}>{e.text}</span>
              </li>
            ))}
        </ol>
      </div>
    </div>
  );
}
