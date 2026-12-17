import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./lifecycle.module.css";

/*
 * Email & lifecycle for a law firm: tomorrow's consultations, each sent a
 * reminder with what to bring for that kind of matter, so people arrive
 * prepared and fewer miss the meeting. The injury reminder is shown; the
 * reminders go out together. Pellmont Law Group and its callers are
 * fictional.
 */

const CONSULTS = [
  { time: "9:00 am", name: "Ana R.", area: "Injury", on: true },
  { time: "10:30 am", name: "Hannah P.", area: "Family" },
  { time: "1:00 pm", name: "Sam W.", area: "Criminal defense" },
  { time: "2:30 pm", name: "Ben T.", area: "Injury" },
  { time: "4:00 pm", name: "Lena O.", area: "Estate" },
];

export function Lifecycle() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <aside className={s.list}>
        <p className={s.lh}>Consultations · Tue, Apr 20</p>
        <ul role="list">
          {CONSULTS.map((c) => (
            <li key={c.time} data-on={c.on ? "" : undefined}>
              <span className={s.time}>{c.time}</span>
              <span className={s.name}>
                {c.name}
                <small>{c.area}</small>
              </span>
              <span className={u.stack}>
                <span className={`${u.tag} ${m.out}`} style={at(2300, 160)}>
                  Queued
                </span>
                <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(2350 + CONSULTS.indexOf(c) * 60)}>
                  Sent
                </span>
              </span>
            </li>
          ))}
        </ul>
        <span className={`${u.btn} ${s.send}`} {...cue(2150)}>
          <span className={m.press} style={at(2150)}>
            Send 5 reminders
          </span>
        </span>
      </aside>
      <section className={s.mail}>
        <p className={s.meta}>
          <b>Pellmont Law Group</b> · to Ana R. · Injury reminder
        </p>
        <div className={s.letter}>
          <p className={s.firm}>Pellmont Law Group</p>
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
          <p className={s.p}>Need another time? Reply to this email or text (614) 555-0147.</p>
        </div>
      </section>
    </div>
  );
}
