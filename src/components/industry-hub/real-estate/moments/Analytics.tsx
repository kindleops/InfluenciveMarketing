import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Analytics and conversion for a brokerage: the last twelve months of
 * closings traced back to where each client first came from, however long
 * ago that was, with the months it took and the commission it earned. Beside
 * it, a test on the listing page's main button. Brackwater Realty and its
 * figures are fictional; none of them is a result.
 */

const ROWS = [
  { source: "Saved search on the site", closings: 31, months: "7.5", gci: "$412K", w: 100, on: true },
  { source: "Past clients and referrals", closings: 26, months: "2.0", gci: "$371K", w: 84 },
  { source: "Open houses", closings: 14, months: "5.0", gci: "$176K", w: 45 },
  { source: "Portal inquiries", closings: 9, months: "9.5", gci: "$102K", w: 29 },
  { source: "Paid social", closings: 6, months: "8.0", gci: "$71K", w: 19 },
];

export function Analytics() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={u.bar}>
        <span className={u.brand}>
          <Ic n="chart" size={15} /> Brackwater · Reports
        </span>
        <span className={`${u.push} ${s.range}`}>Closed May 2026 to Apr 2027 · by first source</span>
      </header>
      <div className={s.body}>
        <section className={s.table}>
          <div className={s.th}>
            <span>First source</span>
            <span>Closings</span>
            <span>Months to close</span>
            <span>GCI</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.source} className={s.row} data-on={r.on ? "" : undefined} {...(r.on ? cue(1500, 600) : {})}>
              <span className={s.src}>{r.source}</span>
              <span className={s.bar}>
                <span className={`${s.fill} ${m.grow}`} style={{ width: `${r.w}%`, ...at(250 + i * 120, 700) }} />
                <b>{r.closings}</b>
              </span>
              <span className={s.num}>{r.months}</span>
              <span className={s.num}>{r.gci}</span>
            </div>
          ))}
          <p className={`${s.note} ${m.rise}`} style={at(1700)}>
            Saved searches take longest to close and earn the most. Most would have been counted as &ldquo;no sale&rdquo; at 90 days.
          </p>
        </section>
        <section className={`${s.test} ${m.rise}`} style={at(900, 460)}>
          <p className={s.tH}>
            Test · listing page button <span className={u.tag} data-t="info">Day 18</span>
          </p>
          <div className={s.variant}>
            <span className={s.btnA}>Request info</span>
            <span className={s.rate}>
              <b>1.7</b> tour requests per 100 visits
            </span>
          </div>
          <div className={`${s.variant} ${m.mark}`} data-on="" style={at(2300, 320, { "--mark-from": "#fff" })}>
            <span className={s.btnB}>Book a tour</span>
            <span className={s.rate}>
              <b>
                <Tally moment="analytics" value={2.9} from={1.7} at={2300} length={500} format="dec1" />
              </b>{" "}
              tour requests per 100 visits
            </span>
          </div>
          <p className={s.tFoot}>Leading on 4,210 visits. Runs to 6,000 before a call is made.</p>
        </section>
      </div>
    </div>
  );
}
