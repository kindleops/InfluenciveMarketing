import type { CSSProperties } from "react";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./pipeline.module.css";

/*
 * Marketing analytics for software: new pipeline by source, joined from
 * the CRM, the ad platforms and the site. Read on last touch, paid search
 * looks like the engine; read across every touch, the field report and the
 * founder's posts were in most of the deals. The pointer switches the
 * model and the bars move; beside them, the ten largest new deals show
 * every source each one touched. A fictional company's working data, in
 * thousands of dollars of pipeline this quarter.
 */

const SOURCES = [
  { name: "Paid search", last: 412, multi: 230 },
  { name: "Field report & guides", last: 96, multi: 221 },
  { name: "Founder & team posts", last: 38, multi: 150 },
  { name: "Organic search", last: 188, multi: 160 },
  { name: "Partner referrals", last: 146, multi: 119 },
];
const MAX = 420;
const COLS = ["Paid", "Report", "Posts", "SEO", "Partner"];
/** Touches per deal, in COLS order: the report or the posts are in 7 of the 10. */
const DEALS = [
  { who: "Grocery, 62 stores", k: 96, t: [1, 1, 1, 0, 0] },
  { who: "Grocery, 48 stores", k: 88, t: [1, 1, 0, 1, 0] },
  { who: "Cold storage, 6 sites", k: 74, t: [0, 0, 0, 0, 1] },
  { who: "Convenience, 140 stores", k: 71, t: [1, 0, 1, 1, 0] },
  { who: "Grocery, 31 stores", k: 60, t: [1, 1, 0, 0, 0] },
  { who: "Drugstores, 55 stores", k: 52, t: [1, 0, 0, 1, 0] },
  { who: "Grocery, 22 stores", k: 44, t: [0, 1, 1, 1, 0] },
  { who: "Food distributor, 4 sites", k: 41, t: [0, 0, 0, 0, 1] },
  { who: "Convenience, 38 stores", k: 33, t: [1, 0, 1, 0, 0] },
  { who: "Grocery, 12 stores", k: 26, t: [0, 1, 0, 1, 0] },
];

export function Pipeline() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>New pipeline by source</span>
        <span className={k.soft}>This quarter · $ thousands</span>
        <span className={`${s.model} ${k.push}`} role="group" aria-label="Attribution model">
          <span className={s.option}>
            <i className={m.out} style={at(1600, 200)} aria-hidden="true" />
            Last touch
          </span>
          <span className={s.option} {...cue(1450)}>
            <i className={m.fade} style={at(1620, 220)} aria-hidden="true" />
            <span className={m.press} style={at(1450)}>
              Every touch
            </span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <div className={s.bars}>
          {SOURCES.map((r, i) => (
            <div key={r.name} className={s.row}>
              <span className={s.name}>{r.name}</span>
              <span className={s.plot}>
                <span className={s.bar} style={{ ...at(150 + i * 80, 600), "--w1": r.last / MAX, "--w2": r.multi / MAX, "--sw": `${1300 + i * 50}ms` } as CSSProperties} data-up={r.multi > r.last ? "" : undefined} />
              </span>
              <span className={`${s.value} ${k.stack}`}>
                <span className={m.out} style={at(1300 + i * 50, 160)}>${r.last}k</span>
                <span className={m.swap} style={at(1380 + i * 50)}>${r.multi}k</span>
              </span>
            </div>
          ))}
          <p className={s.foot}>
            <span className={k.stack}>
              <span className={m.out} style={at(1300, 160)}>Same $880k either way; only the credit moves.</span>
              <span className={m.swap} style={at(1900)}>Content and posts touched 7 of the 10 largest new deals.</span>
            </span>
          </p>
        </div>

        {/* The ten largest new deals, and every source each one touched. */}
        <div className={s.deals}>
          <div className={s.dHead}>
            <span>Largest new deals</span>
            <span className={s.k}>Value</span>
            {COLS.map((c) => (
              <span key={c} className={s.col}>
                {c}
              </span>
            ))}
          </div>
          {DEALS.map((d, i) => (
            <div key={d.who} className={s.deal}>
              <span className={s.who}>{d.who}</span>
              <b className={s.k}>${d.k}k</b>
              {d.t.map((on, j) => (
                <span key={j} className={s.cell}>
                  {on ? <span className={`${s.dot} ${j === 1 || j === 2 ? `${s.content} ${m.pop}` : ""}`} style={j === 1 || j === 2 ? at(1500 + i * 40, 240) : undefined} /> : null}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
