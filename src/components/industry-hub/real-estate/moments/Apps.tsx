import { Done, Ic, Mono } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./apps.module.css";

/*
 * Apps & platforms for a brokerage: its own transaction tracker, shared by
 * the agent, the buyer and the coordinator. The contract's deadlines are
 * the spine; a signed inspection resolution comes back from e-signature,
 * is filed, marks its deadline met and tells the lender and title company,
 * with no one retyping it. Brackwater Realty and everyone here are
 * fictional.
 */

const DEADLINES = [
  { what: "Under contract", when: "Mon, May 3", state: "done" },
  { what: "Inspection resolution", when: "Mon, May 10", state: "now" },
  { what: "Appraisal", when: "Fri, May 21", state: "next" },
  { what: "Loan terms", when: "Tue, May 25", state: "next" },
  { what: "Closing", when: "Thu, Jun 3", state: "next" },
];

const LOG = [
  { t: "2:14 pm", what: "Signed by buyer and seller" },
  { t: "2:14 pm", what: "Filed to Forest St · Documents" },
  { t: "2:15 pm", what: "Deadline marked met" },
  { t: "2:15 pm", what: "Lender and title notified" },
];

export function Apps() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={s.logo}>Brackwater</span>
        <span className={s.deal}>Forest St · Jordan K., buyer</span>
        <span className={`${u.push} ${s.people}`}>
          <Mono name="Maya Brandvold" tint="#dfe9e4" ink="#24493f" size={24} />
          <Mono name="Jordan K" tint="#efe7dc" ink="#5a3b2e" size={24} />
          <Mono name="Theo Vance" tint="#e4e7ee" ink="#2d3a55" size={24} />
        </span>
      </header>
      <div className={s.body}>
        <section className={s.dates}>
          <p className={s.h}>Contract deadlines</p>
          <ol className={s.line}>
            {DEADLINES.map((d) => (
              <li key={d.what} data-state={d.state}>
                {d.state === "done" ? (
                  <Done />
                ) : d.state === "now" ? (
                  <span className={u.stack}>
                    <span className={`${s.dot} ${s.dotNow} ${m.out}`} style={at(1500, 160)} />
                    <span className={`${m.swap}`} style={at(1550)}>
                      <Done />
                    </span>
                  </span>
                ) : (
                  <span className={s.dot} />
                )}
                <span className={s.what}>{d.what}</span>
                <span className={s.when}>{d.when}</span>
              </li>
            ))}
          </ol>
          <p className={`${s.next} ${m.rise}`} style={at(2300)}>
            Next: appraisal, in 11 days. Theo, the buyer&rsquo;s lender, has the contract.
          </p>
        </section>
        <section className={s.doc}>
          <div className={s.file}>
            <Ic n="doc" size={18} />
            <span>
              <b>Inspection resolution</b>
              <small>Furnace serviced before closing · seller pays</small>
            </span>
            <span className={u.stack}>
              <span className={`${u.tag} ${m.out}`} data-t="warn" style={at(700, 160)}>
                Out for signature
              </span>
              <span className={`${u.tag} ${m.swap}`} data-t="ok" style={at(750)}>
                Signed
              </span>
            </span>
          </div>
          <ol className={s.log}>
            {LOG.map((l, i) => (
              <li key={l.what} className={m.rise} style={at(900 + i * 280)}>
                <span className={s.t}>{l.t}</span>
                {l.what}
              </li>
            ))}
          </ol>
          <span className={`${u.ghost} ${s.open}`} {...cue(2700)}>
            <span className={m.press} style={at(2700)}>
              Open the document
            </span>
          </span>
        </section>
      </div>
    </div>
  );
}
