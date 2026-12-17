import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./lifecycle.module.css";

/*
 * Email & lifecycle for a law firm: tomorrow's consultations, each sent a
 * reminder with what to bring for that kind of matter, so people arrive
 * prepared and fewer miss the meeting. The injury reminder is shown; the
 * reminders go out together. Orrindale Law Group and its callers are
 * fictional.
 */

const CONSULTS = [
  { time: "9:00 am", name: "Ana R.", area: "Injury", kit: "Injury list", on: true },
  { time: "10:30 am", name: "Hannah P.", area: "Family", kit: "Family list" },
  { time: "1:00 pm", name: "Sam W.", area: "Criminal defense", kit: "Court papers list" },
  { time: "2:30 pm", name: "Ben T.", area: "Injury", kit: "Injury list" },
  { time: "4:00 pm", name: "Lena O.", area: "Estate", kit: "Estate list" },
];

export function Lifecycle() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <div className={s.list}>
        <p className={s.lh}>Consultations · Tue, Apr 21</p>
        <ul role="list">
          {CONSULTS.map((c) => (
            <li key={c.time} data-on={c.on ? "" : undefined}>
              <span className={s.time}>{c.time}</span>
              <span className={s.name}>
                {c.name}
                <small>{c.area}</small>
              </span>
              <span className={s.kit}>{c.kit}</span>
            </li>
          ))}
        </ul>
        <p className={s.status}>
          <span className={u.stack}>
            <span className={m.out} style={at(2300, 160)}>
              Each reminder carries the list for its kind of matter.
            </span>
            <span className={m.swap} style={at(2350)}>
              <Ic n="check" size={13} /> All 5 sent at 2:31 pm, by email and text
            </span>
          </span>
        </p>
        <span className={`${u.btn} ${s.send}`} {...cue(2150)}>
          <span className={m.press} style={at(2150)}>
            Send 5 reminders
          </span>
        </span>
      </div>
      <section className={s.mail}>
        <p className={s.meta}>
          <b>Orrindale Law Group</b> · to Ana R. · Injury reminder
        </p>
        <div className={s.letter}>
          <p className={s.firm}>Orrindale Law Group</p>
          <p className={s.subject}>Your meeting tomorrow at 9:00 am</p>
          <p className={s.p}>We&rsquo;ll meet at our office on E Broad St in Columbus, with Teresa Vandermeer. If you have them, please bring:</p>
          <ul className={s.bring} role="list">
            {["The police report or its number", "Photos of the cars and your injuries", "Letters from any insurance company", "A list of the doctors you've seen"].map((b, i) => (
              <li key={b} className={m.rise} style={at(400 + i * 120)}>
                <Ic n="check" size={13} />
                {b}
              </li>
            ))}
          </ul>
          <p className={s.where}>
            <Ic n="pin" size={13} />
            <span>
              E Broad St, Columbus · fourth floor
              <small>Parking in the garage on Third St; bring the ticket up with you.</small>
            </span>
          </p>
          <p className={s.p}>Need another time? Reply to this email or text (614) 555-0147.</p>
        </div>
      </section>
    </div>
  );
}
