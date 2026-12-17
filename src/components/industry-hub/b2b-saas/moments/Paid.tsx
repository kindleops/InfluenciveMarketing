import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import s from "./paid.module.css";

/*
 * Paid media for software: a campaign in a professional network's ad
 * manager, aimed at the people who own maintenance at the accounts sales
 * has chosen, and set to optimize for opportunities the CRM reports back
 * rather than for form fills. The ad is a document readers can open in
 * the feed. Nothing here has run. Trellicor is fictional.
 */

const TITLES = ["Director of Facilities", "VP Store Operations", "Maintenance Manager", "Refrigeration Lead"];

export function Paid() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>
          <span className={k.mark}>T</span>
          Campaign manager
        </span>
        <span className={k.soft}>Trellicor · Grocery accounts · Q2</span>
        <span className={`${k.chip} ${k.push}`}>Draft</span>
      </div>
      <div className={s.body}>
        <div className={s.main}>
          <section className={`${k.panel} ${s.box}`}>
            <p className={k.label}>Optimize for</p>
            <ul className={s.radios} role="list">
              <li>
                <span className={s.radio}>
                  <span className={m.out} style={at(650, 200)} />
                </span>
                Leads <span className={`${k.soft} ${s.note}`}>form fills on the ad</span>
              </li>
              <li {...cue(550)}>
                <span className={s.radio}>
                  <span className={m.pop} style={at(650, 260)} />
                </span>
                Opportunities created <span className={`${k.soft} ${s.note}`}>reported back from the CRM</span>
              </li>
            </ul>
          </section>
          <section className={`${k.panel} ${s.box}`}>
            <p className={k.label}>Who sees it</p>
            <p className={s.list}>
              <Logo slug="hubspot" size={13} />
              <b>Target accounts</b>
              <span className={`${k.soft} ${s.soft}`}>412 grocery and cold-storage companies, synced from HubSpot</span>
            </p>
            <div className={s.chips}>
              {TITLES.map((t, i) => (
                <span key={t} className={`${k.chip} ${i === 3 ? m.pop : ""}`} style={i === 3 ? at(1500, 300) : undefined}>
                  {t}
                </span>
              ))}
              <span className={`${s.add} ${m.out}`} style={at(1450, 160)} {...cue(1350)}>
                + Job title
              </span>
            </div>
          </section>
          <section className={`${k.panel} ${s.box} ${s.money}`}>
            <p className={k.label}>Budget</p>
            <p>
              <b>$180 a day</b> <span className={k.soft}>· paced across the quarter</span>
            </p>
          </section>
        </div>

        <div className={s.ad}>
          <p className={s.adHead}>
            <span className={s.adMark} aria-hidden="true" />
            <span>
              <b>Trellicor</b>
              <small>Promoted</small>
            </span>
          </p>
          <p className={s.adCopy}>A cooler that fails on a Saturday costs a store its weekend. The checklist our grocers run every month, free.</p>
          <div className={s.doc}>
            <p className={s.docKicker}>Template · 6 pages</p>
            <p className={s.docTitle}>The walk-in cooler PM checklist</p>
            <span className={s.docLines} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>
          <p className={s.adFoot}>Read in the feed · Download with a work email</p>
        </div>
      </div>
    </div>
  );
}
