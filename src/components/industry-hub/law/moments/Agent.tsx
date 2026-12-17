import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./agent.module.css";

/*
 * AI agents for a law firm: the after-hours intake line. A caller at night
 * about a relative's arrest; the agent takes the facts the on-call attorney
 * needs, runs the conflict check, gives no legal advice, and hands a
 * summary to the attorney, who calls back. Orrindale Law Group, the caller
 * and the attorney are fictional.
 */

const LINES = [
  { who: "Caller", text: "My son was arrested tonight in Columbus. I don't know what to do." },
  { who: "Agent", text: "I'm sorry. I can't give legal advice, but I can get an attorney to call you back tonight. Which county is he being held in?" },
  { who: "Caller", text: "Franklin County. They said OVI." },
  { who: "Agent", text: "Thank you. Is this the best number for the attorney to reach you on tonight?" },
  { who: "Caller", text: "Yes, this one." },
  { who: "Agent", text: "I've sent this to the attorney on call now. Until you speak, it's best not to discuss what happened with anyone else." },
];
const FACTS = [
  ["Matter", "Criminal defense · OVI"],
  ["County", "Franklin"],
  ["In custody", "Yes, since about 11:40 pm"],
  ["Caller", "Parent · callback number on file"],
];

export function Agent() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.call}>
        <header className={s.head}>
          <span className={s.live}>
            <Ic n="phone" size={13} /> After-hours line
          </span>
          <span className={s.time}>Sat, Apr 18 · 1:12 am</span>
        </header>
        <ol className={s.lines}>
          {LINES.map((l, i) => (
            <li key={i} className={m.rise} data-who={l.who} style={at(150 + i * 220)}>
              <span className={s.who}>{l.who}</span>
              <span>{l.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className={s.summary}>
        <p className={s.sh}>For the on-call attorney</p>
        <dl className={s.facts}>
          {FACTS.map(([k, v], i) => (
            <div key={k} className={m.rise} style={at(900 + i * 140)}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className={`${s.check} ${m.rise}`} style={at(1500)}>
          <Done />
          <span>
            Conflict check run against open and closed matters<small>No match. Reviewed by the attorney before any advice.</small>
          </span>
        </p>
        <div className={`${s.page} ${m.rise}`} style={at(1800)}>
          <span className={s.att}>
            <b>Marcus Ellery</b>
            <small>On call tonight · paged 1:15 am</small>
          </span>
          <span className={`${u.btn} ${s.callBtn}`} {...cue(2500)}>
            <span className={m.press} style={at(2500)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2650, 160)}>
                  Call back now
                </span>
                <span className={m.swap} style={at(2700)}>
                  Calling the parent
                </span>
              </span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
