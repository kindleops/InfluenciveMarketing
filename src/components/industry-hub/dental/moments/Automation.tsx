import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./automation.module.css";

/*
 * Automation for a dental practice: treatment plans presented but not yet
 * scheduled. Each gets a short sequence from the treatment coordinator (a
 * text, the fee summary with financing options, then a call task), and
 * stops the moment the patient books. One patient books mid-sequence here.
 * Marenhill Dental and its patients are fictional; first names and
 * initials only.
 */

const PLANS = [
  { who: "Ruth A.", plan: "Implant · 1 tooth", at: "Day 2 · text sent" },
  { who: "Marcus D.", plan: "Aligners", at: "Day 7 · fees emailed", booked: true },
  { who: "Nina P.", plan: "Crowns · 2", at: "Day 21 · call today" },
  { who: "Tom W.", plan: "Implant · 2 teeth", at: "Day 2 · text sent" },
];

export function Automation() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="list" size={15} /> Plans not yet scheduled
        </span>
        <span className={`${u.push} ${s.count}`}>23 open · coordinator: Jade</span>
      </header>
      <div className={s.body}>
        <section className={s.table}>
          {PLANS.map((p) => (
            <div key={p.who} className={s.row} data-booked={p.booked ? "" : undefined}>
              <span className={s.who}>
                <b>{p.who}</b>
                <small>{p.plan}</small>
              </span>
              <span className={s.at}>
                {p.booked ? (
                  <span className={u.stack}>
                    <span className={m.out} style={at(1600, 160)}>
                      {p.at}
                    </span>
                    <span className={`${s.bk} ${m.swap}`} style={at(1650)}>
                      <Done /> Booked Mon, May 3
                    </span>
                  </span>
                ) : (
                  p.at
                )}
              </span>
            </div>
          ))}
        </section>
        <section className={s.seq}>
          <p className={s.sh}>The sequence</p>
          <ol className={s.steps}>
            <li>
              <span className={s.day}>Day 2</span>
              <span>Text from Jade: any questions about the plan?</span>
            </li>
            <li data-hit="">
              <span className={s.day}>Day 7</span>
              <span>Fee summary and financing options, from the plan</span>
            </li>
            <li>
              <span className={s.day}>Day 21</span>
              <span>Call task for Jade, with the plan attached</span>
            </li>
          </ol>
          <p className={`${s.stop} ${m.rise}`} style={at(1900)} {...cue(1850)}>
            <Ic n="check" size={13} /> Marcus booked online, so his sequence stopped and Jade was told.
          </p>
          <p className={`${s.ai} ${m.rise}`} style={at(2500)}>
            <Ic n="spark" size={12} /> Each fee summary is drafted from the plan and checked by Jade before it sends.
          </p>
        </section>
      </div>
    </div>
  );
}
