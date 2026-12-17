import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { House } from "../House";
import s from "./paid.module.css";

/*
 * Paid media for a brokerage: a listing campaign set up under the housing
 * special ad category, so age, gender and narrow location targeting lock
 * as it is chosen, and the campaign is built to reach by the listing and
 * the creative instead. The ad carries the brokerage name and the equal
 * housing line. Brackwater Realty is fictional.
 */

const LOCKS = [
  { label: "Location", value: "Denver, 15 mi radius", note: "Smallest radius allowed" },
  { label: "Age", value: "18 to 65+", note: "Locked for housing" },
  { label: "Gender", value: "All", note: "Locked for housing" },
  { label: "Detailed targeting", value: "Not available", note: "Reach comes from the listing" },
];

export function Paid() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>Ads Manager</span>
        <span className={s.crumb}>Brackwater Realty · Just listed, Forest St</span>
        <span className={`${u.push} ${s.goal}`}>Goal: tour requests</span>
      </header>
      <div className={s.body}>
        <section className={s.set}>
          <div className={s.cat}>
            <span className={`${s.box} ${m.mark}`} style={at(400, 280, { "--mark-from": "#fff", "--mark-line-from": "#8a9099" })} {...cue(380)}>
              <span className={m.pop} style={at(450)}>
                <Ic n="check" size={12} />
              </span>
            </span>
            <span>
              <b>Special ad category: Housing</b>
              <small>Required for ads about homes for sale or rent.</small>
            </span>
          </div>
          <ul role="list" className={s.locks}>
            {LOCKS.map((l, i) => (
              <li key={l.label}>
                <span className={s.lLabel}>{l.label}</span>
                <span className={s.lValue}>
                  {l.value}
                  <small>{l.note}</small>
                </span>
                <span className={`${s.lock} ${m.pop}`} style={at(800 + i * 160)}>
                  <Ic n="lock" size={13} />
                </span>
              </li>
            ))}
          </ul>
          <span className={`${u.btn} ${s.publish}`} {...cue(2700)}>
            <span className={m.press} style={at(2700)}>
              <span className={u.stack}>
                <span className={m.out} style={at(2850, 140)}>
                  Publish
                </span>
                <span className={m.swap} style={at(2900)}>
                  Sent for review
                </span>
              </span>
            </span>
          </span>
        </section>
        <section className={s.preview}>
          <p className={s.pHead}>Feed preview</p>
          <div className={s.ad}>
            <p className={s.page}>
              <span className={s.avatar}>B</span>
              <span>
                <b>Brackwater Realty</b>
                <small>Sponsored</small>
              </span>
            </p>
            <p className={s.copy}>Just listed on Forest St in Park Hill: three bedrooms, a finished basement and a south-facing yard.</p>
            <div className={s.track}>
              <div className={`${s.slides} ${s.slide}`} style={at(1800, 600)}>
                <figure>
                  <House className={s.photo} siding="#e6e1d8" trim="#1f2326" roof="flat" />
                  <figcaption>
                    <b>$849,000</b> 3 bd · 3 ba
                  </figcaption>
                </figure>
                <figure>
                  <House className={s.photo} siding="#e6e1d8" trim="#1f2326" roof="flat" light="dusk" />
                  <figcaption>
                    <b>Open Sat 11 to 1</b> Book a tour
                  </figcaption>
                </figure>
                <figure>
                  <House className={s.photo} siding="#c9b79c" trim="#3a3430" roof="gable" />
                  <figcaption>
                    <b>More in Park Hill</b> 9 homes
                  </figcaption>
                </figure>
              </div>
            </div>
            <p className={s.ehl}>Brackwater Realty · Equal Housing Opportunity</p>
          </div>
        </section>
      </div>
    </div>
  );
}
