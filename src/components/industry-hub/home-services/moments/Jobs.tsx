import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./jobs.module.css";

/*
 * Marketing analytics for a home service company: every channel read to
 * the job, from the call or booking to the work sold, with the cost of a
 * booked job beside it. The pointer opens the paid search row to show
 * where its calls are lost. A fictional company's working data for
 * November.
 */

const ROWS = [
  { ch: "Maps & local", calls: 412, booked: 288, sold: "$118k", cost: "$21" },
  { ch: "Local ads", calls: 236, booked: 141, sold: "$64k", cost: "$58" },
  { ch: "Paid search", calls: 198, booked: 79, sold: "$41k", cost: "$112" },
  { ch: "Members", calls: 154, booked: 149, sold: "$52k", cost: "$6" },
];

export function Jobs() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Channels to jobs · November</span>
        <span className={k.soft}>Calls, bookings and invoices joined</span>
      </div>
      <div className={s.body}>
        <div className={s.table}>
          <div className={s.head}>
            <span>Channel</span>
            <span>Calls &amp; bookings</span>
            <span>Booked jobs</span>
            <span>Sold</span>
            <span>Cost per booked job</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.ch} className={`${s.row} ${m.rise}`} style={at(150 + i * 90)} data-open={r.ch === "Paid search" ? "" : undefined} {...(r.ch === "Paid search" ? cue(1400) : {})}>
              <span className={s.ch}>{r.ch}</span>
              <span>{r.calls}</span>
              <span>{r.booked}</span>
              <span>{r.sold}</span>
              <span className={s.cost}>{r.cost}</span>
            </div>
          ))}
        </div>
        <div className={`${s.detail} ${m.sheet}`} style={at(1600)}>
          <p className={s.dHead}>Paid search · why 119 calls didn&rsquo;t book</p>
          <div className={s.reasons}>
            <span>
              <b>54</b> missed after 6 pm
            </span>
            <span>
              <b>38</b> outside service area
            </span>
            <span>
              <b>27</b> price shoppers
            </span>
          </div>
          <p className={s.next}>Next: send after-hours paid calls to the call agent, and tighten the ad radius.</p>
        </div>
      </div>
    </div>
  );
}
