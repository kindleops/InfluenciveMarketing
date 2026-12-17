import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./lifecycle.module.css";

/*
 * Email & lifecycle: a returning guest in the hotel's CRM, with the
 * journey she is on and the messages it sends, each written from what the
 * record knows. The pointer opens the invitation that goes out eleven
 * months after her stay. Wrenmoor House and the guest are fictional.
 */

const JOURNEY = [
  { title: "Booking confirmed", when: "Sent Mar 9", tag: "" },
  { title: "Three days before: your room", when: "Sent Apr 13", tag: "Opened", tagAt: 500 },
  { title: "The day after: thank you", when: "Sent Apr 19", tag: "Replied", tagAt: 900 },
  { title: "Eleven months on: an invitation", when: "Scheduled Mar 12, 2028", tag: "" },
];

export function Lifecycle() {
  return (
    <div className={s.app}>
      <aside className={s.profile}>
        <p className={s.initials} aria-hidden="true">EH</p>
        <p className={s.name}>Eleanor Hart</p>
        <p className={s.where}>Atlanta, Georgia</p>
        <dl className={s.facts}>
          <div>
            <dt>Stays</dt>
            <dd>1, in April 2027</dd>
          </div>
          <div>
            <dt>Prefers</dt>
            <dd>Garden side, late arrival</dd>
          </div>
          <div>
            <dt>Dining</dt>
            <dd>No shellfish</dd>
          </div>
          <div>
            <dt>Contact</dt>
            <dd>Email, about her stays</dd>
          </div>
        </dl>
      </aside>

      <div className={s.main}>
        <p className={s.journeyHead}>
          Returning guests <span>4 messages</span>
        </p>
        <ol className={s.journey}>
          {JOURNEY.map((j, i) => (
            <li key={j.title} className={s.row} data-last={i === 3 ? "" : undefined} {...(i === 3 ? cue(1700) : {})}>
              {i === 2 && <span className={`${s.select} ${m.out}`} style={at(1800, 200)} aria-hidden="true" />}
              {i === 3 && <span className={`${s.select} ${m.fade}`} style={at(1800, 260)} aria-hidden="true" />}
              <span className={s.rowTitle}>{j.title}</span>
              <span className={s.rowWhen}>
                {j.when}
                {j.tag && (
                  <span className={`${s.tag} ${m.pop}`} style={at(j.tagAt ?? 0)}>
                    {j.tag}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ol>

        <div className={s.preview}>
          <div className={`${s.mail} ${m.out}`} style={at(1800, 200)} aria-hidden="true">
            <p className={s.subject}>Thank you for the garden side, Eleanor</p>
            <p className={s.body}>We hope Charleston treated you well. We&rsquo;ve kept your notes, so next time the garden side and a late supper without shellfish will be ready before you ask.</p>
          </div>
          <div className={`${s.mail} ${m.swap}`} style={at(1900, 380)}>
            <p className={s.from}>Wrenmoor House, Charleston</p>
            <p className={s.subject}>A year since the Garden Room</p>
            <p className={s.body}>
              Eleanor, it&rsquo;s almost a year since your stay. The garden side is free the weekend of April 14, and supper will wait for a late arrival, as before.
            </p>
            <span className={s.btn}>Hold those dates</span>
          </div>
        </div>
      </div>
    </div>
  );
}
