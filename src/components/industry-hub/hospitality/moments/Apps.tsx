import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms: a private club network's member app, one account at
 * every house. A Chicago member books a room at the New York house, and the
 * systems behind it answer in order: that house's reservations, the shared
 * member ledger, the New York staff app. The Tessaly Club, its houses and
 * its member are fictional.
 */

const EVENTS = [
  { at: 0, time: "6:10 pm", system: "Chicago house · dining", text: "Table 4 seated, 2 members" },
  { at: 1500, time: "6:14 pm", system: "New York house · rooms", text: "Room 7 held, Thu to Sat, for M. Okafor" },
  { at: 1850, time: "6:14 pm", system: "Member ledger", text: "One account, billed in Chicago as usual" },
  { at: 2200, time: "6:14 pm", system: "New York staff app", text: "Her usual: still water, a quiet corner" },
];

export function Apps() {
  return (
    <div className={s.app}>
      <div className={s.stage}>
        <div className={s.phone}>
          <div className={s.hero}>
            <img src="/industry-hub/hospitality/lounge-800.webp" alt="" width={800} height={500} loading="lazy" decoding="async" />
            <p className={s.club}>The Tessaly Club</p>
          </div>
          <div className={s.inner}>
            <p className={s.hello}>Good evening, Maya.</p>
            <div className={s.houses} role="presentation">
              <span>Chicago</span>
              <span className={m.mark} data-on="" style={at(900, 280)} {...cue(800)}>
                New York
              </span>
              <span>Miami</span>
            </div>
            <ul role="list" className={s.list}>
              <li>
                <span>
                  <b>A room at the house</b>
                  <small>Thu, Apr 22 to Sat, Apr 24</small>
                </span>
                <span className={s.action} {...cue(1300)}>
                  <span className={`${s.btn} ${m.out}`} style={at(1450, 180)}>
                    <span className={m.press} style={at(1300)}>Book</span>
                  </span>
                  <span className={`${s.booked} ${m.pop}`} style={at(1500)}>
                    Booked
                  </span>
                </span>
              </li>
              <li>
                <span>
                  <b>Supper in the library</b>
                  <small>Fri, 8:00 pm · 6 seats left</small>
                </span>
                <span className={s.ghost}>Join</span>
              </li>
            </ul>
            <p className={`${s.toast} ${m.rise}`} style={at(1650)}>
              Room 7 at the New York house is yours from Thursday.
            </p>
          </div>
        </div>
      </div>

      <div className={s.systems}>
        <p className={s.sysHead}>Across the houses</p>
        <ol className={s.events}>
          {EVENTS.map((e) => (
            <li key={e.text} className={e.at ? m.drop : undefined} style={e.at ? at(e.at, 380) : undefined}>
              <span className={s.time}>{e.time}</span>
              <span className={s.sys}>{e.system}</span>
              <span className={s.text}>{e.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
