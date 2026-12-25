"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { TEST } from "./model";
import { Pdp } from "./Pdp";
import s from "./experiment.module.css";

/*
 * Act two: the test, written before it runs. The variation changes one
 * line, the shipping note, to the cost itself. The metric that decides it
 * and the guardrails that can veto it are set, then the sample: how many
 * visitors each side needs to catch the smallest lift worth shipping, and
 * how many days that takes at the page's traffic. Only then does it start.
 */

export const TEST_BEATS = [900, 900, 1000, 900];
export const TEST_CUES = [null, "ex-edit", "ex-metric", "ex-sample", "ex-start"];

const n = (x: number) => x.toLocaleString("en-US");

function Preview({ label, shipping, changed }: { label: string; shipping: string; changed?: boolean }) {
  return (
    <figure className={s.variation} data-changed={changed ? "" : undefined}>
      <figcaption>
        <b>{label}</b>
        <span>{changed ? "1 change" : "Original"}</span>
      </figcaption>
      <div className={s.crop} aria-hidden="true">
        <div className={s.pdp}>
          <Pdp shipping={shipping} />
        </div>
      </div>
    </figure>
  );
}

export function ExperimentAct({ beat }: Stage) {
  const running = beat >= 4;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="flask" size={20} />
        <span className={s.crumb}>Experiments</span>
        <span className={s.sep} aria-hidden="true">
          /
        </span>
        <b className={s.name}>{TEST.name}</b>
        <span className={s.status} data-running={running ? "" : undefined}>
          {running ? `Running · day 1 of ${TEST.days}` : "Draft"}
        </span>
      </header>
      <div className={s.body}>
        <section className={s.main} aria-label="Hypothesis and variations">
          <p className={s.label}>Hypothesis</p>
          <p className={s.hypothesis}>{TEST.hypothesis}</p>
          <div className={s.variations}>
            <Preview label="Control" shipping={TEST.control} />
            <div className={s.edit} data-cue="ex-edit">
              <Preview label="Variation B" shipping={beat >= 1 ? TEST.variant : TEST.control} changed={beat >= 1} />
            </div>
          </div>
        </section>
        <div role="group" className={s.settings} aria-label="Test settings">
          <div className={s.row}>
            <p className={s.label}>Traffic</p>
            <span className={s.split} role="img" aria-label="Split evenly between control and variation B">
              <span>Control · half</span>
              <span>B · half</span>
            </span>
          </div>
          <div className={s.row}>
            <p className={s.label}>Decides it</p>
            <span className={s.chip} data-on="" data-cue="ex-metric">
              {TEST.metric}
            </span>
            <p className={s.label}>Can veto it</p>
            <span className={s.chips}>
              {TEST.guardrails.map((g) => (
                <span key={g} className={s.chip} data-on={beat >= 2 ? "" : undefined}>
                  {beat >= 2 ? g : "Add a guardrail"}
                </span>
              ))}
            </span>
          </div>
          <div className={s.row} data-cue="ex-sample">
            <p className={s.label}>Planned sample</p>
            {beat >= 3 ? (
              <div className={s.sample}>
                <b>{n(TEST.perArm)}</b>
                <span>visitors on each side</span>
                <small>
                  Enough to catch +{TEST.lift} per 1,000 from {TEST.baseline}: {TEST.days} days at {n(TEST.perDay)} a side, read once at the end.
                </small>
              </div>
            ) : (
              <span className={s.calc}>Work out the sample</span>
            )}
          </div>
          <span className={s.start} data-on={running ? "" : undefined} data-cue="ex-start">
            {running ? "Started" : "Start test"}
          </span>
        </div>
      </div>
    </div>
  );
}
