import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./book.module.css";

/*
 * Website & booking for a home service company: on the coldest morning of
 * the year, a homeowner with no heat books from her phone in under a
 * minute. She picks the problem, the site checks her ZIP code against the
 * service area, and shows real arrival windows from the dispatch board,
 * not a form that promises a call back. Kettlerock is fictional.
 */

const ISSUES = ["No heat", "No cooling", "Water heater", "Drain or leak"];
const WINDOWS = [
  { when: "Today 12 to 2 pm", left: "1 left" },
  { when: "Today 2 to 4 pm", left: "2 left" },
  { when: "Today 4 to 6 pm", left: "3 left" },
];

export function Book() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <header className={`${k.top} ${s.top}`}>
        <span className={s.word}>KETTLEROCK</span>
        <span className={s.menu}>
          <span>Heating</span>
          <span>Cooling</span>
          <span>Plumbing</span>
          <span>Comfort Club</span>
        </span>
        <span className={`${s.phone} ${k.push}`}>(614) 555-0148</span>
      </header>
      <div className={s.body}>
        <div className={s.left}>
          <p className={s.h}>What&rsquo;s going on?</p>
          <div className={s.issues}>
            {ISSUES.map((v) => (
              <span key={v} className={s.issue} data-on={v === "No heat" ? "" : undefined}>
                {v}
              </span>
            ))}
          </div>
          <p className={s.zip}>
            <span>ZIP code</span>
            <b>43214</b>
            <span className={`${s.ok} ${m.fade}`} style={at(300)}>
              In our area · Clintonville
            </span>
          </p>
          <p className={s.notes}>No heat calls in freezing weather go to the front of today&rsquo;s board.</p>
        </div>

        <section className={`${s.right} ${m.rise}`} style={at(500)} aria-label="Arrival windows">
          <p className={s.place}>Arrival windows</p>
          {WINDOWS.map((w) => (
            <span key={w.when} className={s.win} {...(w.when === "Today 2 to 4 pm" ? cue(1400) : {})}>
              <b>{w.when}</b>
              <small>{w.left}</small>
              {w.when === "Today 2 to 4 pm" && <span className={`${s.ring} ${m.fade}`} style={at(1500, 240)} aria-hidden="true" />}
            </span>
          ))}
          <span className={`${k.btn} ${s.go}`} {...cue(2200)}>
            <span className={m.press} style={at(2200)}>
              <span className={m.out} style={at(2320, 140)}>Book 2 to 4 pm</span>
              <span className={m.swap} style={at(2380)}>Booked · we text when the tech is on the way</span>
            </span>
          </span>
        </section>
      </div>
    </div>
  );
}
