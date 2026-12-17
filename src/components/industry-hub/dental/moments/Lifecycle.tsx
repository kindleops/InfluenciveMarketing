import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./lifecycle.module.css";

/*
 * Email for a dental practice: cleaning recalls. Patients past their
 * six-month visit get an email and a text with open times at the chair
 * they usually sit in, and the bookings come back into the schedule as
 * they happen. Marenhill Dental is fictional.
 */

export function Lifecycle() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.mail}>
        <p className={s.meta}>
          <Ic n="mail" size={13} /> Marenhill Dental · It&rsquo;s been six months, Owen
        </p>
        <div className={s.sheet}>
          <p className={s.logo}>Marenhill Dental</p>
          <p className={s.big}>Time for your cleaning, Owen.</p>
          <p className={s.copy}>Kim, who saw you in October, has these open:</p>
          <div className={s.times}>
            <span>Tue, May 5 · 7:30 am</span>
            <span className={m.mark} data-on="" style={at(1800, 300, { "--mark-from": "#fff", "--mark-ink-from": "#1c2b27" })} {...cue(1750)}>
              Thu, May 7 · 12:15 pm
            </span>
            <span>Sat, May 9 · 9:00 am</span>
          </div>
          <p className={s.visit}>A cleaning and exam with Kim, about an hour. Or reply to the text with 1, 2 or 3.</p>
          <span className={s.cta}>See more times</span>
          <p className={s.fine}>Reply STOP to texts to opt out · N Scottsdale Rd, Scottsdale, AZ</p>
        </div>
      </section>
      <div className={s.side}>
        <p className={s.sh}>Recall · this week</p>
        <div className={s.stat}>
          <span>Due or overdue</span>
          <b>412</b>
        </div>
        <div className={s.stat}>
          <span>Sent email and text</span>
          <b>
            <Tally moment="lifecycle" value={412} from={0} at={300} length={900} />
          </b>
        </div>
        <div className={`${s.stat} ${s.key}`}>
          <span>Booked so far</span>
          <b>
            <Tally moment="lifecycle" value={57} from={56} at={2000} length={300} />
          </b>
        </div>
        <div className={s.by}>
          <p>How they booked</p>
          <span>
            Replied to the text <b>31</b>
          </span>
          <span>
            Email link <b>19</b>
          </span>
          <span>
            Called the office <b>7</b>
          </span>
        </div>
        <p className={s.note}>Bookings land on the hygiene schedule directly.</p>
      </div>
    </div>
  );
}
