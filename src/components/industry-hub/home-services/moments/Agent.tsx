import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./agent.module.css";

/*
 * AI agents for a home service company: the after-hours phone line. The
 * voice agent takes the call, walks the caller through the safe checks,
 * books the emergency visit inside the company's rules, and pages the
 * on-call technician with a summary; anything that sounds like gas goes
 * straight to a person. Kettlerock and its people are fictional.
 */

const LINES = [
  { who: "Caller", text: "The furnace is blowing cold air and it\u2019s nine degrees out." },
  { who: "Agent", text: "Let\u2019s check two things. Is the thermostat set to heat, and is the furnace switch by the stairs on?" },
  { who: "Caller", text: "Both are on. Still cold." },
  { who: "Agent", text: "I can get a technician to you tonight between 10 and 11 pm. The after-hours visit fee is $149. Shall I book it?" },
];

export function Agent() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>After-hours line · 9:41 pm</span>
        <span className={`${k.chip} ${k.push} ${s.live}`}>Call in progress</span>
      </div>
      <div className={s.body}>
        <div className={s.call}>
          {LINES.map((l, i) => (
            <p key={i} className={`${s.line} ${m.rise}`} style={at(150 + i * 380)} data-agent={l.who === "Agent" ? "" : undefined}>
              <span className={s.who}>{l.who}</span>
              <span>{l.text}</span>
            </p>
          ))}
        </div>
        <aside className={s.side}>
          <div className={`${s.summary} ${m.rise}`} style={at(1700)}>
            <p className={k.label}>Booked</p>
            <p>
              <b>Emergency · no heat</b>
            </p>
            <p>Clintonville · tonight 10 to 11 pm</p>
            <p>Thermostat and switch checked. No gas smell.</p>
          </div>
          <div className={`${s.page} ${m.rise}`} style={at(2000)}>
            <p className={k.label}>On-call page</p>
            <p>Luis · truck 7 · 18 min away</p>
            <span className={k.stack}>
              <span className={`${s.wait} ${m.out}`} style={at(2500, 160)}>
                Waiting for Luis
              </span>
              <span className={`${s.ok} ${m.swap}`} style={at(2560)}>
                Accepted · customer texted
              </span>
            </span>
          </div>
          <span className={`${k.ghost} ${s.listen}`} {...cue(2350)}>
            <span className={m.press} style={at(2350)}>
              Listen to call
            </span>
          </span>
        </aside>
      </div>
    </div>
  );
}
