import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import s from "./job.module.css";

/*
 * Workflow & AI automation for a home service company: what happens after
 * the technician taps Complete. The notes are turned into a clean invoice,
 * a payment link is texted, the payment lands in the books, and the review
 * request goes two hours later, only if the job closed without a callback.
 * Kilnmoor and its people are fictional.
 */

const STEPS = [
  { name: "Job complete", note: "Luis · igniter and flame sensor, tune-up done", t: 400 },
  { name: "Invoice written", note: "From the tech\u2019s notes and the price book · $412", t: 800, logo: "quickbooks" as const },
  { name: "Payment link texted", note: "Paid by card, 6 minutes later", t: 1200, logo: "stripe" as const },
  { name: "Review request", note: "Sends at 4:10 pm if no callback is logged", t: 1600 },
];

export function Job() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Job #48127 · Furnace repair</span>
        <span className={k.soft}>Grandview Heights · Tue 2:10 pm</span>
      </div>
      <div className={s.body}>
        <ol className={s.steps}>
          {STEPS.map((st, i) => (
            <li key={st.name} className={`${s.step} ${m.rise}`} style={at(st.t)}>
              <span className={s.n}>{i + 1}</span>
              <span className={s.text}>
                <b>{st.name}</b>
                <span>{st.note}</span>
              </span>
              {st.logo && <Logo slug={st.logo} size={16} color={st.logo === "stripe" ? "#5a52c9" : "#2c7a3f"} />}
            </li>
          ))}
        </ol>
        <div className={`${s.phone} ${m.rise}`} style={at(1000)}>
          <p className={s.from}>Kilnmoor</p>
          <p className={s.sms}>Thanks for having us today. Your invoice for $412 is ready: kilnmoor.example/pay/48127</p>
          <p className={`${s.sms} ${s.mine} ${m.rise}`} style={at(1400)}>
            Paid, thanks!
          </p>
          <span className={k.stack}>
            <span className={`${k.ghost} ${m.out}`} style={at(2350, 160)} {...cue(2200)}>
              <span className={m.press} style={at(2200)}>
                Check the review request
              </span>
            </span>
            <span className={`${s.held} ${m.swap}`} style={at(2410)}>
              No callback logged · review request at 4:10 pm
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
