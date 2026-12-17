import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./social.module.css";

/*
 * Social media for clinics: a community post about Saturday hours, and
 * the comment that every clinic page gets, someone describing their own
 * health in public. The reply never confirms they are a patient and never
 * discusses it; the saved reply moves the conversation to a private line,
 * and the comment is hidden. Tollenby Health and the commenter are
 * fictional.
 */

export function Social() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Inbox · Comments</span>
        <span className={k.soft}>Tollenby Health · 3 pages</span>
      </div>
      <div className={s.body}>
        <article className={s.post}>
          <p className={s.who}>
            <span className={s.avatar} aria-hidden="true">T</span>
            <span>
              <b>Tollenby Health</b>
              <small>Thursday</small>
            </span>
          </p>
          <p>Back-to-school week: urgent care in Cary and North Raleigh is open Saturdays until 6 pm through August. Save a spot online.</p>
          <div className={s.photo} aria-hidden="true">
            <span className={s.door} />
            <span className={s.hoursCard}>Sat 9 to 6</span>
          </div>
        </article>

        <section className={s.thread} aria-label="Comment">
          <div className={`${s.comment} ${m.rise}`} style={at(250)}>
            <span className={s.initial} aria-hidden="true">R</span>
            <div className={s.commentBody}>
              <p className={k.stack}>
                <span className={m.out} style={at(2450, 200)}>
                  <b>Riley</b> I was in last week for my knee and it still hurts, should I come back or&hellip;
                </span>
                <span className={`${s.hidden} ${m.swap}`} style={at(2500)}>
                  Comment hidden · reply sent
                </span>
              </p>
            </div>
          </div>
          <p className={`${s.flag} ${m.rise}`} style={at(700)}>Mentions health details · use a private reply</p>
          <div className={`${s.reply} ${m.rise}`} style={at(950)}>
            <p className={k.label}>Saved reply</p>
            <p>Thanks for reaching out. We can&rsquo;t discuss health questions here, to keep them private. Please call or message us through the patient portal and a team member will help.</p>
          </div>
          <div className={s.actions}>
            <span className={k.ghost}>
              <span>Edit</span>
            </span>
            <span className={k.btn} {...cue(2300)}>
              <span className={m.press} style={at(2300)}>
                Reply and hide
              </span>
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
