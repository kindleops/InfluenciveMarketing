import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { Pool } from "../Pool";
import s from "./website.module.css";

/*
 * Website for a franchise system: the locator and one location's page. A
 * parent searches by ZIP, picks the nearest pool, and lands on a page
 * built from the brand's template with that location's own layer: its
 * coaches, its water temperature, its open classes this week. Halcyra Swim
 * School and its locations are fictional.
 */

const NEAR = [
  { name: "South Lamar", dist: "1.2 mi", open: "6 open seats this week", on: true },
  { name: "Mueller", dist: "5.8 mi", open: "11 open seats" },
  { name: "Round Rock", dist: "19 mi", open: "Waitlist" },
];
const CLASSES = [
  { name: "Minnows 1", age: "3 to 5 years", time: "Sat 9:30 am", seats: "2 seats" },
  { name: "Minnows 2", age: "3 to 5 years", time: "Wed 5:30 pm", seats: "3 seats" },
  { name: "Tadpoles", age: "6 months to 3", time: "Sun 10:00 am", seats: "1 seat" },
];

export function Website() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={s.logo}>
          <span className={s.wave} aria-hidden="true" />
          Halcyra
        </span>
        <span className={`${u.nav} ${s.nav}`}>
          <span>Lessons</span>
          <span data-on="">Locations</span>
          <span>Parents</span>
        </span>
        <span className={`${u.btn} ${u.push} ${s.trial}`}>Book a trial</span>
      </header>
      <div className={s.body}>
        <aside className={s.locator}>
          <p className={s.zip}>
            <Ic n="pin" size={13} /> 78704
          </p>
          <ul className={s.near}>
            {NEAR.map((n, i) => (
              <li key={n.name} className={`${m.rise} ${n.on ? m.mark : ""}`} data-on={n.on ? "" : undefined} style={at(200 + i * 140, 360)} {...(n.on ? cue(800) : {})}>
                <b>{n.name}</b>
                <span>{n.dist}</span>
                <small>{n.open}</small>
              </li>
            ))}
          </ul>
          <p className={s.all}>62 pools in 9 states</p>
        </aside>
        <section className={`${s.page} ${m.sheet}`} style={at(1000)}>
          <Pool className={s.hero} kid />
          <div className={s.pHead}>
            <span>
              <b>Halcyra South Lamar</b>
              <small>2400 block of S Lamar Blvd · Austin, TX · Water at 90°F</small>
            </span>
            <span className={s.coach}>Coaches Dani, Marco and Bree</span>
          </div>
          <ul className={s.classes}>
            {CLASSES.map((c, i) => (
              <li key={c.name} data-on={i === 0 ? "" : undefined} className={i === 0 ? m.mark : undefined} style={i === 0 ? at(2300, 300, { "--mark-from": "#fff" }) : undefined} {...(i === 0 ? cue(2250) : {})}>
                <span>
                  <b>{c.name}</b>
                  <small>{c.age}</small>
                </span>
                <span className={s.time}>{c.time}</span>
                <span className={s.seats}>{c.seats}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
