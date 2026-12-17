import { Done, Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./automation.module.css";

/*
 * Automation for a brokerage: the CRM workflow every new inquiry runs.
 * The inquiry is read for timing, budget and areas, matched to listings,
 * routed to an agent who covers the area, texted within minutes, and put
 * on a plan that lasts as long as a home search does. One inquiry runs
 * through it here. Brackwater Realty and the buyer are fictional.
 */

const STEPS = [
  { icon: "mail" as const, title: "New inquiry", detail: "Contact form · Krameria St listing" },
  { icon: "spark" as const, title: "Read the message", detail: "First home · 6 to 9 months · Park Hill or Congress Park" },
  { icon: "user" as const, title: "Route to an agent", detail: "Covers Park Hill · Maya Lindqvist" },
  { icon: "phone" as const, title: "Text from Maya\u2019s number", detail: "Sent in 2 minutes" },
  { icon: "cal" as const, title: "Nine-month plan", detail: "Listing alerts · monthly market note · a call every six weeks" },
];

export function Automation() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="grid" size={15} /> Workflows
        </span>
        <span className={s.name}>New buyer inquiry</span>
        <span className={`${u.push} ${u.tag}`} data-t="ok">
          On
        </span>
      </header>
      <div className={s.body}>
        <ol className={s.canvas}>
          {STEPS.map((st, i) => (
            <li key={st.title} className={`${s.node} ${m.mark}`} style={at(300 + i * 480, 300, { "--mark-from": "#fff", "--mark-line-from": "rgb(29 34 38 / 0.14)" })} {...(i === 2 ? cue(1200) : {})}>
              <span className={s.icon}>
                <Ic n={st.icon} size={14} />
              </span>
              <span className={s.text}>
                <b>{st.title}</b>
                <small>{st.detail}</small>
              </span>
              <span className={`${s.tick} ${m.pop}`} style={at(450 + i * 480)}>
                <Done />
              </span>
            </li>
          ))}
        </ol>
        <aside className={s.run}>
          <p className={s.rh}>This run</p>
          <p className={s.who}>
            <b>Sam R.</b>
            <small>Thu, Apr 22 · 8:12 am</small>
          </p>
          <dl className={s.read}>
            <div>
              <dt>Timing</dt>
              <dd>6 to 9 months</dd>
            </div>
            <div>
              <dt>Budget</dt>
              <dd>Up to $800,000</dd>
            </div>
            <div>
              <dt>Pre-approved</dt>
              <dd>Not yet</dd>
            </div>
          </dl>
          <p className={`${s.sms} ${m.rise}`} style={at(1900)}>
            &ldquo;Hi Sam, it&rsquo;s Maya at Brackwater. Krameria St just came down in price. Want homes like it as they list?&rdquo;
          </p>
          <p className={`${s.next} ${m.rise}`} style={at(2500)}>
            Next touch: market note, Sat, May 1
          </p>
        </aside>
      </div>
    </div>
  );
}
