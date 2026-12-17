import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./local.module.css";

/*
 * Search & local for clinics: the map results for an urgent care search,
 * and, beside them, the place the hours come from. Thanksgiving hours are
 * set once for every location and published to every profile, so the map
 * is right on the day. Tollenby Health is fictional; the other clinics are
 * unnamed.
 */

const PROFILES = ["Cary", "Durham, Ninth St", "North Raleigh", "Morrisville", "Apex", "Wake Forest"];

export function Local() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={s.query}>
          <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11.4 11.4 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          urgent care cary open thanksgiving
        </span>
      </div>
      <div className={s.body}>
        <div className={s.results}>
          <div className={s.map} aria-hidden="true">
            <span className={s.road} style={{ top: "38%", rotate: "-8deg" }} />
            <span className={s.road} style={{ top: "70%", rotate: "4deg" }} />
            <span className={s.roadV} />
            <span className={s.pin} data-on="" style={{ left: "34%", top: "30%" }} />
            <span className={s.pin} style={{ left: "62%", top: "55%" }} />
            <span className={s.pin} style={{ left: "78%", top: "24%" }} />
          </div>
          <ul className={s.pack} role="list">
            <li className={s.first}>
              <b>Tollenby Health Urgent Care, Cary</b>
              <span className={s.meta}>Urgent care · Kildaire Farm Rd</span>
              <span className={k.stack}>
                <span className={`${s.hours} ${m.out}`} style={at(2500, 160)}>Hours might differ on Thanksgiving</span>
                <span className={`${s.hours} ${s.ok} ${m.swap}`} style={at(2560)}>Open Thanksgiving 9 am to 3 pm</span>
              </span>
            </li>
            <li>
              <b>Urgent care clinic</b>
              <span className={s.meta}>Walk-in clinic · 2.1 mi</span>
              <span className={s.hours}>Hours might differ</span>
            </li>
          </ul>
        </div>

        <section className={s.manager} aria-label="Location profiles">
          <p className={s.mHead}>
            <b>Holiday hours</b>
            <span className={k.soft}>Thu, Nov 25, 2027</span>
          </p>
          <div className={s.set}>
            <span>Urgent care</span>
            <b>9:00 am to 3:00 pm</b>
          </div>
          <div className={s.set}>
            <span>Primary care & therapy</span>
            <b>Closed</b>
          </div>
          <ul className={s.profiles} role="list">
            {PROFILES.map((p, i) => (
              <li key={p} className={m.rise} style={at(200 + i * 60)}>
                <span>{p}</span>
                <span className={k.stack}>
                  <span className={`${s.state} ${m.out}`} style={at(2300 + i * 50, 140)}>
                    Not set
                  </span>
                  <span className={`${s.state} ${s.done} ${m.swap}`} style={at(2360 + i * 50)}>
                    Published
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <span className={`${k.btn} ${s.go}`} {...cue(2150)}>
            <span className={m.press} style={at(2150)}>
              Publish to 6 profiles
            </span>
          </span>
        </section>
      </div>
    </div>
  );
}
