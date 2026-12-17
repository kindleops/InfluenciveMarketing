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
 * the larger engagements, and the guides inside that row are read one by
 * one. A fictional firm's working data, in thousands
 * of dollars.
 */

const ROWS = [
  { src: "Client referrals", count: 41, fees: 312 },
  { src: "Partner articles & search", count: 18, fees: 296 },
  { src: "Paid search", count: 14, fees: 118 },
  { src: "Events", count: 6, fees: 74 },
];

const PRACTICES = [
  { name: "Tax", count: 44, fees: 452 },
  { name: "Advisory", count: 21, fees: 214 },
  { name: "Audit", count: 14, fees: 134 },
];
const PIECES = [
  { name: "R&D credit guide", count: 11, fees: 176 },
  { name: "Nonprofit audit guide", count: 4, fees: 72 },
  { name: "Other articles", count: 3, fees: 48 },
];

export function Fees() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>New clients · 2026</span>
        <span className={k.soft}>Website, CRM and billing joined</span>
        <span className={`${s.seg} ${k.push}`} role="group" aria-label="Measure">
          <span className={s.opt}>
            <i className={m.out} style={at(1100, 200)} aria-hidden="true" />
            Clients
          </span>
          <span className={s.opt} {...cue(950)}>
            <i className={m.fade} style={at(1120, 220)} aria-hidden="true" />
            <span className={m.press} style={at(950)}>
              First-year fees
            </span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <dl className={s.kpis}>
          <div>
            <dt>New clients</dt>
            <dd>79</dd>
          </div>
          <div>
            <dt>First-year fees</dt>
            <dd>$800k</dd>
          </div>
          <div>
            <dt>Per client</dt>
            <dd>$10.1k</dd>
          </div>
        </dl>
        <div className={s.split}>
          <div className={s.bars}>
            {ROWS.map((r, i) => (
              <div key={r.src} className={s.row}>
                <span className={s.name}>{r.src}</span>
                <span className={s.plot}>
                  <span className={s.bar} style={{ ...at(150 + i * 80, 600), "--w1": r.count / 45, "--w2": r.fees / 330, "--sw": `${1200 + i * 50}ms` } as CSSProperties} data-up={i === 1 ? "" : undefined} />
                </span>
                <span className={`${s.value} ${k.stack}`}>
                  <span className={m.out} style={at(1200 + i * 50, 160)}>{r.count}</span>
                  <span className={m.swap} style={at(1280 + i * 50)}>${r.fees}k</span>
                </span>
              </div>
            ))}
            <p className={s.foot}>
              <span className={k.stack}>
                <span className={m.out} style={at(1200, 160)}>79 new clients; just over half came by referral.</span>
                <span className={m.swap} style={at(1800)}>By fees, articles and search sit level with referrals.</span>
              </span>
            </p>
          </div>
          <div className={`${s.inside} ${m.rise}`} style={at(1900)}>
            <p className={s.insideHead}>Inside partner articles &amp; search</p>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Piece</th>
                  <th>Clients</th>
                  <th>Fees</th>
                </tr>
              </thead>
              <tbody>
                {PIECES.map((p, i) => (
                  <tr key={p.name} data-lead={i === 0 ? "" : undefined}>
                    <td>{p.name}</td>
                    <td>{p.count}</td>
                    <td>${p.fees}k</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={s.note}>The R&amp;D guide&rsquo;s clients average $16k in their first year.</p>
          </div>
        </div>
        <div className={s.practice}>
          <p className={s.pHead}>
            <span>By practice</span>
            <span className={k.stack}>
              <span className={m.out} style={at(1200, 160)}>79 clients</span>
              <span className={m.swap} style={at(1280)}>$800k</span>
            </span>
          </p>
          <div className={s.stackBar}>
            {PRACTICES.map((p) => (
              <span key={p.name} className={s.part} data-p={p.name} style={{ "--c": p.count / 79, "--f": p.fees / 800, "--sw": "1250ms" } as CSSProperties}>
                <span className={k.stack}>
                  <span className={m.out} style={at(1200, 160)}>{p.name} {p.count}</span>
                  <span className={m.swap} style={at(1280)}>{p.name} ${p.fees}k</span>
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
