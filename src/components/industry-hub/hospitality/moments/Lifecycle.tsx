import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./lifecycle.module.css";

/*
 * Email & lifecycle, for a hotel group: a member of its recognition program
 * in the group's CRM, the journey she is on across its properties and the
 * messages it sends, each written from what the record knows. The pointer
 * opens the invitation to a property she has not stayed at yet, with her
 * preferences carried over. Vellamy and the guest are fictional.
 */

const JOURNEY = [
  { title: "Welcome to the Circle", when: "Sent Tue, Mar 9, 2027", tag: "" },
  { title: "Before Charleston: your room", when: "Sent Tue, Apr 13", tag: "Opened", tagAt: 500 },
  { title: "After Charleston: thank you", when: "Sent Mon, Apr 19", tag: "Replied", tagAt: 900 },
  { title: "Spring: a new coast", when: "Scheduled Tue, Feb 8, 2028", tag: "" },
];

export function Lifecycle() {
  return (
    <div className={s.app}>
      <div className={s.profile}>
        <p className={s.initials} aria-hidden="true">EH</p>
        <p className={s.name}>Eleanor Hart</p>
        <p className={s.where}>Atlanta, Georgia</p>
        <dl className={s.facts}>
          <div>
            <dt>Circle</dt>
            <dd>2 stays at 2 hotels</dd>
          </div>
          <div>
            <dt>Prefers</dt>
            <dd>Quiet side, late arrival</dd>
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
      </div>

      <div className={s.main}>
        <p className={s.journeyHead}>
          Vellamy Circle <span>4 messages</span>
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
            <p className={s.subject}>Thank you for staying with us at Wrenmoor House</p>
            <p className={s.body}>We hope Charleston treated you well. We&rsquo;ve kept your notes, so at any of our hotels a quiet room and a late supper without shellfish will be ready before you ask.</p>
          </div>
          <div className={`${s.mail} ${m.swap}`} style={at(1900, 380)}>
            <p className={s.from}>Vellamy Circle</p>
            <p className={s.subject}>Spring on Kiawah Island, Eleanor</p>
            <p className={s.body}>
              Sea Myrtle Hall opens its spring season in March. Your notes travel with you: a quiet room on the marsh side, and supper kept for a late arrival.
            </p>
            <span className={s.btn}>See spring weekends</span>
          </div>
        </div>
      </div>
    </div>
  );
}
