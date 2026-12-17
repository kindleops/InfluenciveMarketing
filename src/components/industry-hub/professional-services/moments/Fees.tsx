import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./fees.module.css";

/*
 * Marketing analytics for a firm: first-year fees from new clients, by
 * where they came from and the practice that took them on, joined from the
 * website, the CRM and billing. Read by count, referrals look like most of
 * the business; read by fees, the R&D guide and its search traffic bring
 * the larger engagements. A fictional firm's working data, in thousands
 * of dollars.
 */

const ROWS = [
  { src: "Client referrals", count: 41, fees: 312 },
  { src: "Partner articles & search", count: 18, fees: 296 },
  { src: "Paid search", count: 14, fees: 118 },
  { src: "Events", count: 6, fees: 74 },
];

export function Fees() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>New clients · 2026</span>
        <span className={k.soft}>Website, CRM and billing joined</span>
        <span className={`${s.seg} ${k.push}`} role="group" aria-label="Measure">
          <span className={s.opt}>
            <i className={m.out} style={at(1500, 200)} aria-hidden="true" />
            Clients
          </span>
          <span className={s.opt} {...cue(1350)}>
            <i className={m.fade} style={at(1520, 220)} aria-hidden="true" />
            <span className={m.press} style={at(1350)}>
              First-year fees
            </span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        {ROWS.map((r, i) => (
          <div key={r.src} className={s.row}>
            <span className={s.name}>{r.src}</span>
            <span className={s.plot}>
              <span className={s.bar} style={{ ...at(150 + i * 80, 600), "--w1": r.count / 45, "--w2": r.fees / 330, "--sw": `${1600 + i * 50}ms` } as CSSProperties} data-up={i === 1 ? "" : undefined} />
            </span>
            <span className={`${s.value} ${k.stack}`}>
              <span className={m.out} style={at(1600 + i * 50, 160)}>{r.count}</span>
              <span className={m.swap} style={at(1680 + i * 50)}>${r.fees}k</span>
            </span>
          </div>
        ))}
        <p className={s.foot}>
          <span className={k.stack}>
            <span className={m.out} style={at(1600, 160)}>79 new clients; just over half came by referral.</span>
            <span className={m.swap} style={at(2200)}>The R&amp;D guide&rsquo;s clients average $16k in their first year.</span>
          </span>
        </p>
      </div>
    </div>
  );
}
