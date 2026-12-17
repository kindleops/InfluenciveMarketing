import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./club.module.css";

/*
 * Email & marketing automation for a home service company: the
 * maintenance plan. Members are reminded for the fall tune-up by the age
 * of the equipment on file, and the email shows the slots the dispatch
 * board actually has open in their area. The pointer sends the October
 * wave. Kettlerock is fictional; the figures are its working data.
 */

const WAVES = [
  { who: "Furnaces 12 years and older", n: 318, when: "Sep 22" },
  { who: "Furnaces 6 to 11 years", n: 742, when: "Oct 6" },
  { who: "Furnaces under 6 years", n: 905, when: "Oct 20" },
];

export function Club() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Comfort Club · Fall tune-ups</span>
        <span className={k.soft}>1,965 members</span>
      </div>
      <div className={s.body}>
        <div className={s.waves}>
          {WAVES.map((w, i) => (
            <p key={w.who} className={`${s.wave} ${m.rise}`} style={at(150 + i * 120)} data-next={i === 1 ? "" : undefined}>
              <span className={s.who}>
                <b>{w.who}</b>
                <small>{w.n} members</small>
              </span>
              <span className={s.when}>
                {i === 0 ? (
                  "Sent " + w.when
                ) : i === 1 ? (
                  <span className={k.stack}>
                    <span className={m.out} style={at(2250, 160)}>
                      Ready · {w.when}
                    </span>
                    <span className={`${s.sent} ${m.swap}`} style={at(2310)}>
                      Sending now
                    </span>
                  </span>
                ) : (
                  w.when
                )}
              </span>
            </p>
          ))}
          <span className={`${k.btn} ${s.go}`} {...cue(2100)}>
            <span className={m.press} style={at(2100)}>
              Send the October wave
            </span>
          </span>
        </div>
        <div className={`${s.mail} ${m.sheet}`} style={at(500)}>
          <p className={s.brand}>KETTLEROCK</p>
          <p className={s.subject}>Your furnace is due for its fall tune-up</p>
          <p>It&rsquo;s included in your Comfort Club plan. Pick a time while there are openings near you:</p>
          <div className={s.slots}>
            <span>Tue, Oct 12 · 8 to 10 am</span>
            <span>Wed, Oct 13 · 1 to 3 pm</span>
            <span>Sat, Oct 16 · 9 to 11 am</span>
          </div>
        </div>
      </div>
    </div>
  );
}
