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
 * model and the bars move. A fictional company's working data, in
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
        {SOURCES.map((r, i) => (
          <div key={r.name} className={s.row}>
            <span className={s.name}>{r.name}</span>
            <span className={s.plot}>
              <span className={s.bar} style={{ ...at(150 + i * 80, 600), "--w1": r.last / MAX, "--w2": r.multi / MAX, "--sw": `${1700 + i * 50}ms` } as CSSProperties} data-up={r.multi > r.last ? "" : undefined} />
            </span>
            <span className={`${s.value} ${k.stack}`}>
              <span className={m.out} style={at(1700 + i * 50, 160)}>${r.last}k</span>
              <span className={m.swap} style={at(1780 + i * 50)}>${r.multi}k</span>
            </span>
          </div>
        ))}
        <p className={s.foot}>
          <span className={k.stack}>
            <span className={m.out} style={at(1700, 160)}>Same $880k either way; only the credit moves.</span>
            <span className={m.swap} style={at(2300)}>Content and posts touched 7 of the 10 largest new deals.</span>
          </span>
        </p>
      </div>
    </div>
  );
}
