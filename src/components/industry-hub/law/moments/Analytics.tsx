import type { CSSProperties } from "react";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./analytics.module.css";

/*
 * Conversion & analytics for a law firm: signed cases by where they came
 * from and which practice area, and how fast a person first answered,
 * hour by hour. The gap after 6 pm shows; choosing it shows what it cost.
 * Working figures in a fictional firm's report, not results.
 */

const AREAS = ["Injury", "Family", "Criminal", "Estate"];
const SOURCES: { name: string; n: number[] }[] = [
  { name: "Search ads", n: [9, 7, 6, 1] },
  { name: "Maps and local", n: [6, 4, 5, 2] },
  { name: "Referrals", n: [3, 5, 2, 8] },
  { name: "Website, organic", n: [4, 3, 2, 3] },
];
// Minutes to a first human answer, by hour from 8 am to 11 pm.
const HOURS = [4, 3, 3, 5, 4, 6, 5, 4, 7, 9, 31, 44, 52, 58, 61, 64];

export function Analytics() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <header className={s.head}>
        <span className={s.title}>Intake report</span>
        <span className={s.range}>Q1 2026 · all offices</span>
      </header>
      <div className={s.body}>
        <section className={s.panel}>
          <p className={s.ph}>Signed cases, by source and practice area</p>
          <div className={s.grid}>
            <span />
            {AREAS.map((a) => (
              <span key={a} className={s.col}>
                {a}
              </span>
            ))}
            {SOURCES.map((src, r) => (
              <div key={src.name} className={s.row}>
                <span className={s.src}>{src.name}</span>
                {src.n.map((n, c) => (
                  <span key={c} data-dark={n / 9 >= 0.55 ? "" : undefined} className={`${s.cell} ${m.pop}`} style={{ ...at(150 + (r * 4 + c) * 35, 380), "--p": `${n / 9 >= 0.55 ? 70 + ((n / 9 - 0.55) / 0.45) * 30 : 8 + (n / 9) * 60}%` } as CSSProperties}>
                    {n}
                  </span>
                ))}
              </div>
            ))}
            <div className={`${s.row} ${s.total}`}>
              <span className={s.src}>All sources</span>
              {AREAS.map((area, c) => (
                <span key={area} className={s.sum}>
                  {SOURCES.reduce((t, src) => t + src.n[c], 0)}
                </span>
              ))}
            </div>
          </div>
          <dl className={s.kpis}>
            <div>
              <dt>Consultations held</dt>
              <dd>211</dd>
            </div>
            <div>
              <dt>Signed</dt>
              <dd>70</dd>
            </div>
            <div>
              <dt>Median days, call to signature</dt>
              <dd>6</dd>
            </div>
          </dl>
        </section>
        <section className={s.panel}>
          <p className={s.ph}>Minutes to a first human answer, by hour</p>
          <div className={s.chart}>
            {HOURS.map((v, i) => (
              <span key={i} className={`${s.bar} ${m.growY}`} data-late={i >= 10 ? "" : undefined} style={{ ...at(300 + i * 30, 500), height: `${(v / 64) * 100}%` } as CSSProperties} {...(i === 12 ? cue(1500) : {})} />
            ))}
          </div>
          <p className={s.axis}>
            <span>8 am</span>
            <span>6 pm</span>
            <span>11 pm</span>
          </p>
          <div className={`${s.tip} ${m.pop}`} style={at(1650, 320)}>
            <b>After 6 pm, a caller waits about 50 minutes</b>
            <span>Night calls sign at a third the daytime rate. The after-hours line starts Monday.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
