import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./agent.module.css";

/*
 * An AI agent for a dental practice: the practice's text line after hours.
 * Asked about cost and pain, the agent gives no clinical answer; it says
 * who will answer and when, explains what the consult includes, and books
 * it. Marenhill Dental and the people texting are fictional; patients are
 * shown by first name and initial only.
 */

const THREADS = [
  { who: "Carla M.", last: "Saturday?", on: true },
  { who: "Ellis K.", last: "Thanks, see you Tuesday" },
  { who: "Priya S.", last: "Can I move my cleaning?" },
];

export function Agent() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <aside className={s.list}>
        <p className={s.lh}>
          <Ic n="mail" size={13} /> Text line · after hours
        </p>
        {THREADS.map((t) => (
          <div key={t.who} className={s.th} data-on={t.on ? "" : undefined}>
            <b>{t.who}</b>
            <small>{t.last}</small>
          </div>
        ))}
      </aside>
      <section className={s.thread}>
        <header className={s.head}>
          <b>Carla M.</b>
          <span>Tue, Apr 27 · 9:48 pm</span>
        </header>
        <ol className={s.msgs}>
          <li className={`${s.them} ${m.rise}`} style={at(150)}>
            How much is an implant, and does it hurt?
          </li>
          <li className={`${s.us} ${m.rise}`} style={at(800)}>
            Those are questions for the dentist once they&rsquo;ve seen your scan, and that&rsquo;s what the free consult is for. You leave with a written plan and every fee. Would you like a time?
            <span className={s.guard}>
              <Ic n="shield" size={12} /> No clinical advice · left for the dentist
            </span>
          </li>
          <li className={`${s.them} ${m.rise}`} style={at(1700)}>
            Saturday?
          </li>
          <li className={`${s.us} ${m.rise}`} style={at(2200)} {...cue(2600)}>
            Sat, May 1 at 10:30 am is open with Dr. Moravec.
            <span className={`${s.confirm} ${m.mark}`} style={at(2650, 300, { "--mark-from": "#fff", "--mark-ink-from": "#1c2b27" })}>
              Book it
            </span>
          </li>
        </ol>
        <p className={`${s.booked} ${m.rise}`} style={at(3000)}>
          <Done /> Booked. On tomorrow&rsquo;s call list to confirm insurance.
        </p>
      </section>
    </div>
  );
}
