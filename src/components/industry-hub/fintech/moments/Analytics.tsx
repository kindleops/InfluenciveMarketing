import type { CSSProperties } from "react";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Conversion & analytics for a fintech: a report that judges acquisition by
 * who funds an account, not who signs up. The onboarding funnel by step,
 * where people are lost (and from which channel), the cost of a funded
 * account by channel, and the test running on the step that loses most.
 * Working figures in a fictional company's report; nothing here is a
 * result anyone achieved.
 */

const FUNNEL = [
  { step: "Signed up", n: 4812 },
  { step: "Verified identity", n: 3102 },
  { step: "Linked a bank", n: 2240, lost: true },
  { step: "First deposit", n: 1388 },
];
const CHANNELS = [
  { name: "Partner referrals", cost: 92, funded: 412 },
  { name: "Search", cost: 118, funded: 538 },
  { name: "Social", cost: 164, funded: 286 },
  { name: "Podcasts", cost: 210, funded: 152 },
];

export function Analytics() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={s.head}>
        <span className={s.title}>Activation report</span>
        <span className={s.range}>Apr 2 to Apr 19 · all channels</span>
      </header>
      <div className={s.body}>
        <section className={s.panel}>
          <p className={s.ph}>Onboarding, by step</p>
          <ul className={s.funnel} role="list">
            {FUNNEL.map((f, i) => (
              <li key={f.step} {...(f.lost ? cue(1300) : {})}>
                <span className={s.step}>{f.step}</span>
                <span className={s.barTrack}>
                  <span className={`${s.bar} ${m.grow}`} style={{ ...at(150 + i * 90, 640), width: `${(f.n / 4812) * 100}%` } as CSSProperties} data-lost={f.lost ? "" : undefined} />
                </span>
                <span className={s.n}>
                  <Tally moment="analytics" value={f.n} from={0} at={150 + i * 90} length={640} />
                </span>
              </li>
            ))}
          </ul>
          <div className={s.why}>
            <p>Where they stopped, at linking a bank</p>
            <ul role="list">
              <li>
                <span>Bank login screen</span>
                <b>512</b>
              </li>
              <li>
                <span>Chose a bank, then left</span>
                <b>214</b>
              </li>
              <li>
                <span>Error from the bank</span>
                <b>136</b>
              </li>
            </ul>
          </div>
          <div className={`${s.tip} ${m.pop}`} style={at(1450, 320)}>
            <b>862 stopped at linking a bank</b>
            <span>Most came from Social; most stopped on the bank login screen.</span>
          </div>
        </section>

        <section className={s.panel}>
          <p className={s.ph}>Cost per funded account</p>
          <ul className={s.costs} role="list">
            {CHANNELS.map((c, i) => (
              <li key={c.name}>
                <span className={s.ch}>
                  {c.name}
                  <small>{c.funded} funded</small>
                </span>
                <span className={s.costTrack}>
                  <span className={`${s.cost} ${m.grow}`} style={{ ...at(300 + i * 70, 600), width: `${(c.cost / 210) * 100}%` } as CSSProperties} />
                </span>
                <b>${c.cost}</b>
              </li>
            ))}
          </ul>
          <div className={`${s.test} ${m.mark}`} style={at(2300, 360, { "--mark-from": "#fff" })} {...cue(2250)}>
            <p className={s.testHead}>
              <span className={u.tag} data-t="info">
                Test running
              </span>
              Linking a bank
            </p>
            <p className={s.testLine}>Current screen against a plain-language one that says what is shared and why. Decided on deposits, not clicks.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
