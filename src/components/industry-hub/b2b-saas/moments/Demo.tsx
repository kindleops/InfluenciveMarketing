import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./demo.module.css";

/*
 * Website & demo: Vantlow's site, where a facilities director books a demo.
 * She gives a work email; the form fills in what it can find (company,
 * industry, how many sites) instead of asking, routes her to the rep for
 * her region, and shows that rep's open times. The pointer takes one and
 * the meeting is booked without leaving the page. Vantlow, Marrowby Foods
 * and the people are fictional.
 */

const SLOTS = ["Wed 2:00 pm", "Thu 10:30 am", "Thu 3:00 pm", "Fri 9:00 am"];

export function Demo() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <header className={`${k.top} ${s.top}`}>
        <span className={s.word}>
          <span className={s.glyph} aria-hidden="true" />
          Vantlow
        </span>
        <span className={s.menu}>
          <span>Product</span>
          <span>Industries</span>
          <span>Customers</span>
          <span>Docs</span>
        </span>
        <span className={k.push}>Sign in</span>
      </header>
      <div className={s.body}>
        <div className={s.pitch}>
          <p className={s.h}>Every walk-in, every rooftop unit, every store. Maintained on schedule.</p>
          <p className={s.sub}>Preventive maintenance and inspections for multi-site grocery, retail and cold storage teams.</p>
          {/* The product, small: a store's asset list. */}
          <div className={s.shot} aria-hidden="true">
            <span className={s.shotBar} />
            <span className={s.shotRow} data-s="ok">Walk-in cooler 2 · 36°F</span>
            <span className={s.shotRow} data-s="due">Rooftop unit 4 · filter due</span>
            <span className={s.shotRow} data-s="ok">Freezer case 11 · 0°F</span>
            <span className={s.shotRow} data-s="ok">Ice machine · cleaned Apr 2</span>
          </div>
        </div>

        <section className={s.form} aria-label="Book a demo">
          <p className={s.formHead}>Book a demo</p>
          <div className={s.field}>
            <span>Work email</span>
            <span className={s.input}>dana.reyes@marrowby.example</span>
          </div>
          <div className={`${s.found} ${m.rise}`} style={at(500)}>
            <span className={s.logo} aria-hidden="true">M</span>
            <span>
              <b>Marrowby Foods</b>
              <small>Grocery · 62 stores · Ohio and Indiana</small>
            </span>
          </div>
          <p className={`${s.rep} ${m.rise}`} style={at(850)}>
            <span className={k.initials}>EP</span>
            <span>
              Meet <b>Elena Park</b>, who works with Midwest grocers
            </span>
          </p>
          <div className={`${s.slots} ${m.rise}`} style={at(1050)}>
            {SLOTS.map((t) => (
              <span key={t} className={s.slot} data-pick={t === "Thu 10:30 am" ? "" : undefined} {...(t === "Thu 10:30 am" ? cue(1700) : {})}>
                {t}
                {t === "Thu 10:30 am" && <span className={`${s.ring} ${m.fade}`} style={at(1800, 240)} aria-hidden="true" />}
              </span>
            ))}
          </div>
          <span className={`${k.btn} ${s.go}`} {...cue(2350)}>
            <span className={m.press} style={at(2350)}>
              <span className={m.out} style={at(2470, 140)}>Book Thu 10:30 am</span>
              <span className={m.swap} style={at(2530)}>Booked · invite sent</span>
            </span>
          </span>
        </section>
      </div>
    </div>
  );
}
