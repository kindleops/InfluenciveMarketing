import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./people.module.css";

/*
 * Website for a firm: clients choose people, so the site is built around
 * finding the right one. A manufacturer filters by its industry and the
 * question it has; two advisors remain, each with the work they do and an
 * office, and one can be booked from the card. Wexcombe and its people are
 * fictional.
 */

const PEOPLE = [
  { init: "MC", name: "Mira Castell", role: "Partner, Tax", line: "R&D credits and tax planning for manufacturers", office: "Minneapolis", keep: true },
  { init: "TA", name: "Tom Aldana", role: "Principal, Advisory", line: "Outsourced CFO work for owner-led companies", office: "St. Paul", keep: true },
  { init: "GB", name: "Greta Bowe", role: "Partner, Audit", line: "Audits and reviews for nonprofits", office: "Madison", keep: false },
  { init: "SK", name: "Sam Kowal", role: "Senior Manager, Tax", line: "Individual and trust returns", office: "Minneapolis", keep: false },
];

export function People() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <header className={`${k.top} ${s.top}`}>
        <span className={s.word}>Wexcombe</span>
        <span className={s.menu}>
          <span>Services</span>
          <span>Industries</span>
          <span>People</span>
          <span>Insights</span>
        </span>
        <span className={`${k.chip} ${k.push}`}>Client portal</span>
      </header>
      <div className={s.body}>
        <p className={s.h}>Find the right advisor</p>
        <div className={s.filters}>
          <span className={s.filter} data-on="">
            Industry: Manufacturing
          </span>
          <span className={s.filter} {...cue(800)}>
            <i className={m.fade} style={at(950, 200)} aria-hidden="true" />
            <span className={m.press} style={at(800)}>
              Question: R&amp;D tax credit
            </span>
          </span>
          <span className={s.count}>
            <span className={k.stack}>
              <span className={m.out} style={at(1000, 160)}>4 people</span>
              <span className={m.swap} style={at(1060)}>2 people</span>
            </span>
          </span>
        </div>
        <div className={s.cards}>
          {PEOPLE.map((p, i) => (
            <div key={p.name} className={`${s.card} ${p.keep ? "" : m.out}`} style={p.keep ? undefined : at(1000, 220)} data-first={i === 0 ? "" : undefined}>
              <span className={s.portrait} aria-hidden="true">
                {p.init}
              </span>
              <span className={s.who}>
                <b>{p.name}</b>
                <small>
                  {p.role} · {p.office}
                </small>
                <span className={s.line}>{p.line}</span>
              </span>
              {i === 0 && (
                <span className={`${k.btn} ${s.book}`} {...cue(2000)}>
                  <span className={m.press} style={at(2000)}>
                    <span className={m.out} style={at(2120, 140)}>Book 20 minutes</span>
                    <span className={m.swap} style={at(2180)}>Booked · Tue 10:00 am</span>
                  </span>
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
