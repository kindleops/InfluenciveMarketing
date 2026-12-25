"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { ALL, CONDITIONS } from "./model";
import s from "./segment.module.css";

/*
 * Act two: a segment, built in Klaviyo one condition at a time: customers
 * who have ordered at least twice, who have opened an email lately, who
 * live where the shop ships, and who can be emailed at all. The estimate
 * recalculates as each condition is added, and the column on the right
 * shows who each condition leaves out.
 */

export const SEGMENT_BEATS = [900, 900, 900, 900];
export const SEGMENT_CUES = [null, "sg-add", "sg-add", "sg-add", "sg-add"];

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const STEPS = ["All profiles", "Ordered twice or more", "Clicked in 90 days", "In the United States", "Can receive email"];

export function SegmentAct({ beat }: Stage) {
  const shown = CONDITIONS.slice(0, beat);
  const count = beat === 0 ? ALL : CONDITIONS[beat - 1].count;
  const counts = [ALL, ...CONDITIONS.map((c) => c.count)];
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="klaviyo" size={22} />
        <span className={s.crumb}>Lists &amp; segments</span>
        <b className={s.name}>Repeat buyers, engaged</b>
      </header>
      <div className={s.body}>
        <section className={s.builder} aria-label="Segment definition">
          <p className={s.head}>Definition</p>
          <ol className={s.conditions}>
            {shown.map((c, i) => (
              <li key={i} data-fresh={i === beat - 1 ? "" : undefined}>
                {i > 0 && <span className={s.and}>AND</span>}
                <div className={s.condition}>
                  <small>{c.kind}</small>
                  <span className={s.parts}>
                    {c.text.map((t, j) => (
                      <span key={j} className={s.part} data-lead={j === 0 ? "" : undefined}>
                        {t}
                      </span>
                    ))}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          {beat < CONDITIONS.length && (
            <span className={s.add} data-cue="sg-add">
              {beat === 0 ? "+ Add a condition" : "+ Add another condition"}
            </span>
          )}
        </section>
        <div role="group" className={s.side} aria-label="Estimated size">
          <p className={s.head}>Estimated size</p>
          <p className={s.count}>
            <Count value={count} format={n} />
            <span> profiles</span>
          </p>
          <ul className={s.steps} role="list">
            {STEPS.map((label, i) => (
              <li key={label} data-on={i <= beat ? "" : undefined}>
                <span className={s.stepText}>
                  <span>{label}</span>
                  <b>{i <= beat ? n(counts[i]) : "–"}</b>
                </span>
                <span className={s.bar} aria-hidden="true">
                  <i style={{ transform: `scaleX(${i <= beat ? counts[i] / ALL : 0})` }} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
