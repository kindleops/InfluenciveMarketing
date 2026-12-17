import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./agent.module.css";

/*
 * An AI agent for a franchise system: the front desk line on a Saturday
 * morning, when every coach is in the water. A parent calls to make up a
 * missed lesson; the agent checks the family's make-up credits against
 * this pool's open seats, books one, and texts the time. Its answers come
 * from the location's own record. Halcyra Swim School and the family are
 * fictional.
 */

const LINES = [
  { who: "Parent", text: "Hi, Leo missed Thursday with a cold. Can he make it up?" },
  { who: "Agent", text: "Sorry he was sick. Leo has one make-up credit. Minnows 2 has a seat Wednesday at 5:30 pm with Coach Bree. Want it?" },
  { who: "Parent", text: "Wednesday works." },
];

export function Agent() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.call}>
        <header className={s.cHead}>
          <span className={s.live}>
            <Ic n="phone" size={13} /> Front desk · South Lamar
          </span>
          <span className={s.time}>Sat, Apr 25 · 9:12 am</span>
        </header>
        <p className={s.why}>All coaches in the water; the agent answers.</p>
        <ol className={s.lines}>
          {LINES.map((l, i) => (
            <li key={i} className={m.rise} data-who={l.who} style={at(200 + i * 800)}>
              <span className={s.who}>{l.who}</span>
              <span>{l.text}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className={s.side}>
        <p className={s.h}>Family record</p>
        <div className={s.kid}>
          <span className={s.mono}>L</span>
          <span>
            <b>Leo, age 4</b>
            <small>Minnows 2 · Thursdays 4:30 pm</small>
          </span>
        </div>
        <dl className={s.facts}>
          <div>
            <dt>Make-up credits</dt>
            <dd>
              <span className={u.stack}>
                <span className={m.out} style={at(2300, 160)}>
                  1
                </span>
                <span className={m.swap} style={at(2350)}>
                  0
                </span>
              </span>
            </dd>
          </div>
          <div>
            <dt>Open Minnows 2 seats</dt>
            <dd>Wed 5:30 pm · 3</dd>
          </div>
        </dl>
        <div className={`${s.booked} ${m.rise}`} style={at(2400)} {...cue(2350)}>
          <Done />
          <span>
            <b>Booked Wed, Apr 29, 5:30 pm</b>
            <small>Text sent to the parent · Coach Bree&rsquo;s roster updated</small>
          </span>
        </div>
      </section>
    </div>
  );
}
