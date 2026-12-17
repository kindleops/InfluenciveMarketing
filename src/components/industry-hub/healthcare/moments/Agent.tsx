import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./agent.module.css";

/*
 * AI agents for clinics: the front desk's text line after hours. The agent
 * moves an appointment on its own, inside the rules the clinic set; the
 * moment a message is about care, it stops, says so, and hands the thread
 * to the care team's queue with what it knows. Tollenby Health and the
 * patient are fictional.
 */

export function Agent() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Front desk texts</span>
        <span className={k.soft}>After hours · Cary therapy</span>
        <span className={`${k.chip} ${k.push}`}>Agent on</span>
      </div>
      <div className={s.body}>
        <div className={s.thread}>
          <p className={`${s.in} ${m.rise}`} style={at(150)}>Can I move my Thursday therapy appointment to next week?</p>
          <p className={`${s.outMsg} ${m.rise}`} style={at(600)}>
            Of course. Next week at Cary I have Tue 8:30 am, Wed 5:15 pm or Thu 7:45 am. Which works?
          </p>
          <p className={`${s.in} ${m.rise}`} style={at(1050)}>Wed 5:15. Also should I be icing it after?</p>
          <p className={`${s.outMsg} ${m.rise}`} style={at(1500)}>
            Done: Wed, Oct 20 at 5:15 pm. Your Thursday visit is cancelled. The icing question is one for your therapist, so I&rsquo;ve passed it to the care team; they reply during clinic hours.
          </p>
        </div>

        <aside className={s.side}>
          <p className={k.label}>What the agent did</p>
          <ul className={s.log} role="list">
            <li className={m.rise} style={at(700)}>Offered 3 open slots, therapy, Cary</li>
            <li className={m.rise} style={at(1600)}>Moved the visit in the schedule</li>
            <li className={`${s.handoff} ${m.rise}`} style={at(1750)}>
              Care question: not answered, sent to the care team
            </li>
          </ul>
          <div className={`${s.queue} ${m.rise}`} style={at(1900)}>
            <p className={s.qHead}>Care team queue</p>
            <p>Question about after-visit care · patient texted 9:12 pm</p>
            <span className={k.stack}>
              <span className={`${k.btn} ${m.out}`} style={at(2650, 160)} {...cue(2500)}>
                <span className={m.press} style={at(2500)}>
                  Take it
                </span>
              </span>
              <span className={`${s.taken} ${m.swap}`} style={at(2700)}>
                Taken by the morning nurse
              </span>
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
