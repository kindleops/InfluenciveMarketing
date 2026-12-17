import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./guide.module.css";

/*
 * Brand & content for clinics: the sign on the clinic door and the patient
 * guide on the site share one system, the serif, the harbor blue and the
 * plain words. A guide goes live only after a clinician has reviewed it;
 * the pointer is that review. Tollenby Health is fictional, and the guide
 * is practical, not medical advice.
 */

export function Guide() {
  return (
    <div className={s.desk}>
      <div className={s.sign} aria-hidden="true">
        <span className={s.signMark} />
        <span className={s.signWord}>Tollenby Health</span>
        <span className={s.signRule} />
        <span className={s.signLine}>Physical Therapy</span>
        <span className={s.signLine}>Urgent Care</span>
        <span className={s.signSmall}>Suite 120 · Cary</span>
      </div>

      <article className={`${s.page} ${m.rise}`} style={at(200)}>
        <p className={s.kicker}>Patient guides · Physical therapy</p>
        <p className={s.title}>Your first physical therapy visit: what to bring</p>
        <ul className={s.points} role="list">
          <li>Your insurance card and a photo ID</li>
          <li>The referral, if your plan asks for one</li>
          <li>Clothes you can move in, and the shoes you wear most</li>
          <li>A list of the medicines you take</li>
        </ul>
        <div className={s.review}>
          <span className={s.reviewText}>
            <span className={k.stack}>
              <span className={m.out} style={at(1950, 160)}>Waiting for clinical review</span>
              <span className={`${s.ok} ${m.swap}`} style={at(2010)}>Reviewed by the therapy lead, Cary · Oct 12, 2027</span>
            </span>
          </span>
          <span className={`${k.btn} ${s.approve} ${m.out}`} style={at(1950, 200)} {...cue(1800)}>
            <span className={m.press} style={at(1800)}>
              Approve
            </span>
          </span>
        </div>
      </article>
    </div>
  );
}
