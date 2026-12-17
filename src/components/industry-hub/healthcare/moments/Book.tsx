import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./book.module.css";

/*
 * Website & booking for an outpatient group: one page to choose the kind
 * of visit, the clinic and a time. Urgent care shows the current wait and
 * lets a patient save a spot; nothing about why they are coming is asked
 * until they are in the clinic's own system. Tollenby Health is fictional.
 */

const VISITS = ["Primary care", "Urgent care", "Physical therapy"];
const CLINICS = [
  { name: "Cary", wait: "About 20 min", open: "Open until 8 pm" },
  { name: "Durham, Ninth St", wait: "About 45 min", open: "Open until 8 pm" },
  { name: "North Raleigh", wait: "About 10 min", open: "Open until 9 pm" },
];
const TIMES = ["3:45 pm", "4:15 pm", "4:45 pm", "5:30 pm"];

export function Book() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <header className={`${k.top} ${s.top}`}>
        <span className={s.word}>Tollenby Health</span>
        <span className={s.menu}>
          <span>Care</span>
          <span>Locations</span>
          <span>Insurance</span>
          <span>Patient portal</span>
        </span>
        <span className={`${k.chip} ${k.push}`}>Book a visit</span>
      </header>
      <div className={s.body}>
        <div className={s.left}>
          <p className={s.h}>What kind of visit?</p>
          <div className={s.visits}>
            {VISITS.map((v) => (
              <span key={v} className={s.visit} data-on={v === "Urgent care" ? "" : undefined}>
                {v}
              </span>
            ))}
          </div>
          <ul className={s.clinics} role="list">
            {CLINICS.map((c, i) => (
              <li key={c.name} className={`${s.clinic} ${m.rise}`} style={at(200 + i * 110)} data-on={i === 0 ? "" : undefined}>
                <span className={s.cName}>
                  <b>{c.name}</b>
                  <small>{c.open}</small>
                </span>
                <span className={s.wait}>{c.wait}</span>
              </li>
            ))}
          </ul>
        </div>

        <section className={`${s.right} ${m.rise}`} style={at(600)} aria-label="Save a spot">
          <p className={s.place}>Urgent care · Cary</p>
          <p className={s.note}>Save a spot and wait at home; we text when the room is ready.</p>
          <div className={s.times}>
            {TIMES.map((t) => (
              <span key={t} className={s.time} {...(t === "4:15 pm" ? cue(1500) : {})} data-pick={t === "4:15 pm" ? "" : undefined}>
                {t}
                {t === "4:15 pm" && <span className={`${s.ring} ${m.fade}`} style={at(1600, 240)} aria-hidden="true" />}
              </span>
            ))}
          </div>
          <div className={s.fields}>
            <span>First name</span>
            <span>Mobile number</span>
          </div>
          <span className={`${k.btn} ${s.go}`} {...cue(2300)}>
            <span className={m.press} style={at(2300)}>
              <span className={m.out} style={at(2420, 140)}>Save 4:15 pm</span>
              <span className={m.swap} style={at(2480)}>Spot saved · text on the way</span>
            </span>
          </span>
        </section>
      </div>
    </div>
  );
}
