import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./visits.module.css";

/*
 * Marketing analytics for clinics: new-patient visits by clinic and by the
 * way they found the practice, counted from the schedule, not the ad
 * platforms, and only ever in aggregate: any cell under ten is hidden. The
 * pointer switches from visits to cost per new patient. A fictional
 * practice's working data.
 */

const SOURCES = ["Maps & local", "Search", "Paid search", "Referrals"];
const CLINICS = [
  { name: "Cary", v: [142, 88, 61, 54], c: ["$9", "$14", "$71", "$0"] },
  { name: "Durham, Ninth St", v: [96, 70, 48, 0], c: ["$11", "$15", "$83", "\u2014"] },
  { name: "North Raleigh", v: [118, 64, 39, 31], c: ["$10", "$17", "$76", "$0"] },
];

export function Visits() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>New patients · October</span>
        <span className={k.soft}>From the schedule · cells under 10 hidden</span>
        <span className={`${s.seg} ${k.push}`} role="group" aria-label="Measure">
          <span className={s.opt}>
            <i className={m.out} style={at(1600, 200)} aria-hidden="true" />
            Visits
          </span>
          <span className={s.opt} {...cue(1450)}>
            <i className={m.fade} style={at(1620, 220)} aria-hidden="true" />
            <span className={m.press} style={at(1450)}>
              Cost each
            </span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <div className={s.table}>
          <div className={s.head}>
            <span>Clinic</span>
            {SOURCES.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          {CLINICS.map((c, r) => (
            <div key={c.name} className={`${s.row} ${m.rise}`} style={at(150 + r * 110)}>
              <span className={s.clinic}>{c.name}</span>
              {c.v.map((v, i) => (
                <span key={i} className={s.cell}>
                  <span className={k.stack}>
                    <span className={m.out} style={at(1700 + i * 40, 160)}>
                      {v < 10 ? <span className={s.hid}>Hidden</span> : v}
                    </span>
                    <span className={m.swap} style={at(1780 + i * 40)}>
                      {v < 10 ? <span className={s.hid}>Hidden</span> : c.c[i]}
                    </span>
                  </span>
                  <span className={s.heat} style={{ opacity: v < 10 ? 0 : 0.12 + (v / 150) * 0.5 }} aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className={s.foot}>
          <span className={k.stack}>
            <span className={m.out} style={at(1700, 160)}>Maps and local search bring the most new patients at every clinic.</span>
            <span className={m.swap} style={at(2200)}>Paid search costs most per new patient; local listings cost least.</span>
          </span>
        </p>
      </div>
    </div>
  );
}
