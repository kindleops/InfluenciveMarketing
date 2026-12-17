import { Done, Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./website.module.css";

/*
 * Website for a dental practice: the implant consultation page, written
 * to say plainly what the first visit includes and what it costs, with no
 * promise about treatment. The booking card beside it takes a Saturday
 * consult. Marenhill Dental is fictional.
 */

const SLOTS = ["Wed 4:15 pm", "Thu 8:00 am", "Fri 3:30 pm", "Sat 9:00 am", "Sat 10:30 am", "Sat 11:45 am"];

export function Website() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={s.logo}>Marenhill Dental</span>
        <span className={`${u.nav} ${s.nav}`}>
          <span>Cleanings</span>
          <span data-on="">Implants</span>
          <span>Aligners</span>
          <span>Our team</span>
        </span>
        <span className={`${u.push} ${s.phone}`}>
          <Ic n="phone" size={13} /> (480) 555-0136
        </span>
      </header>
      <div className={s.page}>
        <div className={s.intro}>
          <p className={s.kicker}>Scottsdale · Implants</p>
          <p className={s.h}>An implant consultation, start to finish</p>
          <ol className={s.visit}>
            <li>
              <b>A 3D scan</b>
              <span>Taken in the office, reviewed with you the same visit.</span>
            </li>
            <li>
              <b>A written plan</b>
              <span>Every step and every fee on paper before you decide.</span>
            </li>
            <li>
              <b>No charge</b>
              <span>The consultation and scan are free.</span>
            </li>
          </ol>
          <p className={s.doc}>
            <Mono name="Ilse Moravec" tint="#e2ece7" ink="#2f6f5e" size={30} />
            <span>
              <b>Dr. Ilse Moravec</b>
              <small>Implants and restorative · Scottsdale office</small>
            </span>
          </p>
        </div>
        <section className={s.sheet}>
          <p className={s.sh}>Book a consultation</p>
          <p className={s.facts}>
            <span>
              <Ic n="clock" size={13} /> 45 minutes
            </span>
            <span>
              <Ic n="pin" size={13} /> Scottsdale
            </span>
          </p>
          <p className={s.week}>Week of Apr 27</p>
          <div className={s.slots}>
            {SLOTS.map((t) => (
              <span key={t} className={`${s.slot} ${t === "Sat 9:00 am" ? m.mark : ""}`} data-on={t === "Sat 9:00 am" ? "" : undefined} style={t === "Sat 9:00 am" ? at(1500, 300, { "--mark-from": "#fff", "--mark-ink-from": "#1c2b27", "--mark-line-from": "rgb(28 43 39 / 0.2)" }) : undefined} {...(t === "Sat 9:00 am" ? cue(1450) : {})}>
                {t}
              </span>
            ))}
          </div>
          <p className={`${s.ok} ${m.rise}`} style={at(2200)}>
            <Done /> Booked for Sat, May 2, 9:00 am with Dr. Moravec. A text confirms it.
          </p>
        </section>
      </div>
    </div>
  );
}
