import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Analytics and conversion for a dental practice: consults by procedure,
 * followed past the booking to whether the plan was accepted, by where the
 * patient came from. Beside it, a shorter booking form under test. Marenhill
 * Dental and its figures are fictional; none of them is a result.
 */

const ROWS = [
  { proc: "Implants", consults: 31, accepted: 17, src: "Search ads, then Maps" },
  { proc: "Aligners", consults: 44, accepted: 21, src: "Instagram, then referrals" },
  { proc: "Crowns and veneers", consults: 19, accepted: 12, src: "Existing patients" },
  { proc: "New patient exams", consults: 88, accepted: 74, src: "Maps, then the website" },
  { proc: "Emergency visits", consults: 23, accepted: 15, src: "Calls from Maps" },
  { proc: "Whitening", consults: 26, accepted: 18, src: "Existing patients" },
];

export function Analytics() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="chart" size={15} /> Marenhill · March and April
        </span>
        <span className={`${u.push} ${s.r}`}>From the schedule and treatment plans</span>
      </header>
      <div className={s.body}>
        <section className={s.table}>
          <div className={s.th}>
            <span>Procedure</span>
            <span>Consults to accepted plans</span>
            <span>Most came from</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.proc} className={s.row} data-on={i === 0 ? "" : undefined} {...(i === 0 ? cue(1600, 500) : {})}>
              <span className={s.proc}>{r.proc}</span>
              <span className={s.bars}>
                <span className={s.track}>
                  <span className={`${s.all} ${m.grow}`} style={{ width: `${(r.consults / 88) * 100}%`, ...at(200 + i * 120, 600) }} />
                  <span className={`${s.acc} ${m.grow}`} style={{ width: `${(r.accepted / 88) * 100}%`, ...at(700 + i * 120, 600) }} />
                </span>
                <span className={s.nums}>
                  {r.accepted} of {r.consults}
                </span>
              </span>
              <span className={s.src}>{r.src}</span>
            </div>
          ))}
          <p className={s.legend}>
            <span className={s.kAll} /> Consults <span className={s.kAcc} /> Plans accepted
          </p>
        </section>
        <section className={`${s.test} ${m.rise}`} style={at(1200, 460)}>
          <p className={s.tH}>
            Test · online booking form <span className={u.tag} data-t="info">Day 12</span>
          </p>
          <div className={s.v}>
            <b>9 fields</b>
            <span>Insurance details asked up front</span>
            <small>31 of 100 who start, finish</small>
          </div>
          <div className={`${s.v} ${m.mark}`} data-on="" style={at(2200, 320, { "--mark-from": "#fff" })}>
            <b>4 fields</b>
            <span>Insurance confirmed by phone after</span>
            <small>54 of 100 who start, finish</small>
          </div>
          <div className={s.plan}>
            <p>
              <span>Starts so far</span>
              <b>212 of 400 planned</b>
            </p>
            <span className={s.pTrack}>
              <span style={{ width: `${(212 / 400) * 100}%` }} />
            </span>
            <small>Read at 400 starts, then keep the version with more finished bookings.</small>
          </div>
        </section>
      </div>
    </div>
  );
}
