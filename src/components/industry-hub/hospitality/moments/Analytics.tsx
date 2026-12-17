import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Analytics: a hotel group's revenue by channel for the quarter, first as
 * booked, then net of commission, media and fees, which is the comparison
 * that decides where the next dollar goes. Calloway Hotels and its figures
 * are fictional.
 */

const MAX = 1420;
const ROWS = [
  { name: "Direct, own website", gross: 1420, net: 1368 },
  { name: "Online travel agencies", gross: 1180, net: 956 },
  { name: "Metasearch", gross: 312, net: 268 },
  { name: "Brand search", gross: 286, net: 271 },
  { name: "Paid social", gross: 164, net: 131 },
];
const money = (k: number) => (k >= 1000 ? `$${(k / 1000).toFixed(2)}M` : `$${k}K`);

export function Analytics() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.title}>Revenue by channel</span>
        <span className={s.scope}>Calloway Hotels · 4 properties · Jan to Mar</span>
        <span className={s.toggle}>
          <span className={s.knob} style={at(1800, 320)} aria-hidden="true" />
          <span className={s.opt}>Booked</span>
          <span className={s.opt} {...cue(1700)}>
            Net of costs
          </span>
        </span>
      </div>

      <div className={s.rows}>
        {ROWS.map((r, i) => (
          <div key={r.name} className={s.row}>
            <span className={s.name}>{r.name}</span>
            <span className={s.track}>
              <span className={`${s.gross} ${m.grow}`} style={at(250 + i * 70, 800, { width: `${(r.gross / MAX) * 100}%` })} />
              <span className={`${s.net} ${m.grow}`} style={at(1850 + i * 50, 520, { width: `${(r.net / MAX) * 100}%` })} />
            </span>
            <span className={s.value}>
              <span className={m.out} style={at(1850, 160)}>{money(r.gross)}</span>
              <span className={m.swap} style={at(1900 + i * 50)}>{money(r.net)}</span>
            </span>
          </div>
        ))}
      </div>

      <div className={s.foot}>
        <p className={`${s.note} ${m.rise}`} style={at(2600)}>
          Agency bookings lose <b>$224K</b> to commission this quarter; the direct site loses <b>$52K</b> to fees and media.
        </p>
      </div>
    </div>
  );
}
