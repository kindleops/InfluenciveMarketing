import { Done, Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms for a law firm: the client portal. A client sees where
 * the case is (the work, never a prediction of the result), uploads the
 * documents asked for, and reads a message from the case manager; the
 * upload files itself to the matter. Pellmont Law Group and its client are
 * fictional.
 */

const STEPS = [
  { what: "Engagement signed", when: "Thu, Apr 8", done: true },
  { what: "Medical records requested", when: "Fri, Apr 9", done: true },
  { what: "Treatment bills collected", when: "In progress", now: true },
  { what: "Demand letter prepared", when: "Next" },
];

export function Apps() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={`${u.bar} ${s.bar}`}>
        <span className={s.firm}>Pellmont</span>
        <span className={s.portal}>Client portal</span>
        <span className={`${u.push} ${s.me}`}>
          <Mono name="Derek Nolan" tint="#e9e1d8" ink="#5b1f24" size={24} /> Derek
        </span>
      </header>
      <div className={s.body}>
        <section className={s.case}>
          <p className={s.ch}>Your case · car accident, Apr 3</p>
          <ol className={s.steps}>
            {STEPS.map((st) => (
              <li key={st.what} data-now={st.now ? "" : undefined} data-done={st.done ? "" : undefined}>
                {st.done ? <Done /> : <span className={s.ring} aria-hidden="true" />}
                <span>
                  {st.what}
                  <small>{st.when}</small>
                </span>
              </li>
            ))}
          </ol>
          <div className={s.msg}>
            <Mono name="Priya Raman" tint="#e3ece6" ink="#24503a" size={26} />
            <p>
              <b>Priya, your case manager</b>
              We have your hospital records. Could you upload the physical therapy bills when you have them?
            </p>
          </div>
        </section>
        <section className={s.docs}>
          <p className={s.ch}>Documents we&rsquo;ve asked for</p>
          <ul role="list" className={s.list}>
            <li>
              <Ic n="doc" size={15} />
              <span>Photos of the car</span>
              <span className={u.tag} data-t="ok">
                Received
              </span>
            </li>
            <li className={s.uploading}>
              <Ic n="doc" size={15} />
              <span>
                Physical therapy bills
                <span className={s.track}>
                  <span className={`${s.fill} ${m.grow}`} style={at(1100, 900)} />
                </span>
              </span>
              <span className={u.stack}>
                <span className={`${u.tag} ${m.out}`} style={at(2000, 160)}>
                  Uploading
                </span>
                <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(2050)}>
                  Received
                </span>
              </span>
            </li>
            <li>
              <Ic n="doc" size={15} />
              <span>Lost wages letter</span>
              <span className={u.tag}>Asked Apr 12</span>
            </li>
          </ul>
          <span className={`${u.btn} ${s.upload}`} {...cue(900)}>
            <span className={m.press} style={at(900)}>
              <Ic n="plus" size={13} /> Upload
            </span>
          </span>
          <p className={`${s.filed} ${m.rise}`} style={at(2300)}>
            Filed to the matter and shared with Priya, Tue, Apr 13, 4:05 pm.
          </p>
        </section>
      </div>
    </div>
  );
}
