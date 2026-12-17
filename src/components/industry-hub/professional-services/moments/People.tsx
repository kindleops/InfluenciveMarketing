import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./people.module.css";

/*
 * Website for a firm: clients choose people, so the site is built around
 * finding the right one. A manufacturer filters by its industry and the
 * question it has; the advisors who match are marked. The first one's
 * profile sits beside the list with what she writes and her open times,
 * and twenty minutes are booked from it. Wexcombe and its people
 * are fictional.
 */

const PEOPLE = [
  { init: "MC", name: "Mira Castell", role: "Partner, Tax", line: "R&D credits and tax planning for manufacturers", office: "Minneapolis", match: true },
  { init: "TA", name: "Tom Aldana", role: "Principal, Advisory", line: "Outsourced CFO work for owner-led companies", office: "St. Paul", match: true },
  { init: "GB", name: "Greta Bowe", role: "Partner, Audit", line: "Audits and reviews for nonprofits", office: "Madison", match: false },
  { init: "SK", name: "Sam Kowal", role: "Senior Manager, Tax", line: "Individual and trust returns", office: "Minneapolis", match: false },
];
const DAYS = [
  { d: "Mon", n: "12", slots: [] as string[] },
  { d: "Tue", n: "13", slots: ["10:00 am", "2:30 pm"] },
  { d: "Wed", n: "14", slots: ["9:00 am"] },
  { d: "Thu", n: "15", slots: ["11:30 am", "4:00 pm"] },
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
        <div className={s.find}>
          <p className={s.h}>Find the right advisor</p>
          <div className={s.filters}>
            <span className={s.filter} data-on="">
              Industry: Manufacturing
            </span>
            <span className={s.filter} {...cue(500)}>
              <i className={m.fade} style={at(620, 200)} aria-hidden="true" />
              <span className={m.press} style={at(500)}>
                Question: R&amp;D tax credit
              </span>
            </span>
          </div>
          <p className={s.count}>
            <span className={k.stack}>
              <span className={m.out} style={at(700, 160)}>4 people in manufacturing</span>
              <span className={m.swap} style={at(760)}>2 people for the R&amp;D credit</span>
            </span>
          </p>
          <ul className={s.cards} role="list">
            {PEOPLE.map((p, i) => (
              <li key={p.name} className={s.card} data-first={i === 0 ? "" : undefined}>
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
                {p.match && (
                  <span className={`${s.match} ${m.pop}`} style={at(780 + i * 90, 260)}>
                    Match
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* The first match's profile, opened beside the list. */}
        <div className={s.profile}>
          <div className={s.pHead}>
            <span className={s.pPortrait} aria-hidden="true">
              MC
            </span>
            <span className={s.who}>
              <b className={s.pName}>Mira Castell</b>
              <small>Partner, Tax · Minneapolis · 17 years</small>
            </span>
          </div>
          <p className={s.bio}>Leads the R&amp;D credit work for manufacturers in Minnesota and Wisconsin: what counts, the records that hold up, and the state credit beside the federal one.</p>
          <p className={s.wrote}>
            <span className={k.label}>Wrote</span>
            <span>The R&amp;D credit isn&rsquo;t for labs. It&rsquo;s for shop floors.</span>
          </p>
          <div className={s.cal}>
            <p className={k.label}>20 minutes, by video or at the Minneapolis office</p>
            <div className={s.days}>
              {DAYS.map((d) => (
                <div key={d.d} className={s.day}>
                  <span className={s.dayName}>
                    {d.d} <b>{d.n}</b>
                  </span>
                  {d.slots.length ? (
                    d.slots.map((t) => {
                      const pick = d.d === "Tue" && t === "10:00 am";
                      return (
                        <span key={t} className={s.slot} data-pick={pick ? "" : undefined} {...(pick ? cue(1900) : {})}>
                          {t}
                          {pick && <span className={`${s.ring} ${m.fade}`} style={at(2000, 220)} aria-hidden="true" />}
                        </span>
                      );
                    })
                  ) : (
                    <span className={s.none}>Full</span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <span className={`${k.btn} ${s.book}`} {...cue(2450)}>
            <span className={m.press} style={at(2450)}>
              <span className={m.out} style={at(2570, 140)}>Book Tue 10:00 am</span>
              <span className={m.swap} style={at(2630)}>Booked · Tue, Apr 13, 10:00 am</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
