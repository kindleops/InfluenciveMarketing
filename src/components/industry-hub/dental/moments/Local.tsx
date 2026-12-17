import { Ic } from "../../shared-b/atoms";
import { Serp, serp as q } from "../../shared-b/Serp";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./local.module.css";

/*
 * Local search for a dental practice: someone looking for a dentist open
 * on Saturday. The practice's Business Profile carries its Saturday hours,
 * its services and an answer to the question people ask; a new question
 * is answered from the profile manager while the results show the change.
 * Marenhill Dental is fictional.
 */

export function Local() {
  return (
    <div className={`${u.app} ${s.wrap}`}>
      <Serp query="dentist open saturday scottsdale" tabs={["All", "Maps", "Images", "News"]} className={s.serp}>
        <div className={s.pack}>
          <div className={s.map} aria-hidden="true">
            <svg viewBox="0 0 300 90" preserveAspectRatio="none">
              <rect width="300" height="90" fill="#eceee8" />
              <path d="M0 30 H300 M0 64 H300 M70 0 V90 M170 0 V90 M240 0 V90" stroke="#fff" strokeWidth="5" />
              <path d="M0 80 L300 10" stroke="#f1dfb2" strokeWidth="6" />
            </svg>
            <span className={s.pin} style={{ left: "38%", top: "40%" }} data-own="" />
            <span className={s.pin} style={{ left: "70%", top: "62%" }} />
            <span className={s.pin} style={{ left: "18%", top: "70%" }} />
          </div>
          <div className={s.place} data-own="">
            <span>
              <b>Marenhill Dental</b>
              <small>
                4.9 <Ic n="star" size={11} /> (318) · Dentist · N Scottsdale Rd
              </small>
              <small className={s.open}>Open Saturday 8 am to 1 pm</small>
            </span>
          </div>
          <div className={s.place}>
            <span>
              <b>Family dental office</b>
              <small>4.7 (140) · Dentist · E Shea Blvd</small>
              <small>Closed Saturday</small>
            </span>
          </div>
        </div>
        <p className={`${q.url} ${s.org}`}>marenhilldental.example › saturday-dentist</p>
      </Serp>
      <section className={`${s.manager} ${m.rise}`} style={at(300, 460)}>
        <header className={s.mHead}>
          <span>
            <Ic n="pin" size={13} /> Business Profile
          </span>
          <span className={u.tag} data-t="ok">
            Verified
          </span>
        </header>
        <dl className={s.fields}>
          <div>
            <dt>Saturday</dt>
            <dd>8:00 am to 1:00 pm</dd>
          </div>
          <div>
            <dt>Services</dt>
            <dd>Cleanings, implants, aligners, emergency visits</dd>
          </div>
        </dl>
        <div className={s.qa}>
          <p className={s.qq}>
            <b>New question</b> &ldquo;Do you see new patients on Saturdays?&rdquo;
          </p>
          <p className={`${s.qa2} ${m.rise}`} style={at(1300)}>
            Yes. New patient visits run every Saturday morning; you can book online or call (480) 555-0136.
          </p>
          <span className={`${u.btn} ${s.post}`} {...cue(2200)}>
            <span className={m.press} style={at(2200)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2350, 140)}>
                  Post answer
                </span>
                <span className={m.swap} style={at(2400)}>
                  Answer posted
                </span>
              </span>
            </span>
          </span>
        </div>
      </section>
    </div>
  );
}
