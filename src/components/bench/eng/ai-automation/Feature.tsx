"use client";

import { useId, useState } from "react";
import { Count } from "@/components/bench/seo/motion";
import { Slider } from "../Slider";
import l from "../lower.module.css";
import s from "./feature.module.css";

/*
 * "Is it worth automating?": the sum in the first answer on the page (how
 * often a task happens, times the minutes it takes), worked on the
 * visitor's own figures, with the design those figures point to: rules
 * only, rules with one model step, or a model with a person reviewing.
 * Nothing is estimated for the visitor beyond their own arithmetic.
 */

const DESIGNS = [
  { max: 2, name: "Rules only", text: "Almost every item can be decided from its fields. An if-statement is cheaper, faster and right every time." },
  { max: 6, name: "Rules, with one model step", text: "Rules do the predictable part; a model reads only the items a rule can’t, and its reading is checked against your records." },
  { max: 10, name: "A model reads, a person reviews", text: "Most items need reading. Start with approval on every item, and relax it only where the logs show it has earned that." },
];

export function WorthIt() {
  const id = useId();
  const [times, setTimes] = useState(400);
  const [minutes, setMinutes] = useState(6);
  const [reading, setReading] = useState(4);
  const hours = (times * minutes) / 60;
  const design = DESIGNS.find((d) => reading <= d.max)!;
  const verdict =
    hours < 10
      ? "Under ten hours a month. A checklist may serve better than software."
      : hours < 40
        ? "Worth a closer look. Start with the step that takes longest."
        : "A strong candidate. Measure a baseline, then build an evaluation set from real items.";
  // The bar: the share of items a rule can decide against those that need reading.
  const ruleShare = (10 - reading) / 10;

  return (
    <section className={l.feature} id="worth-it" aria-labelledby="worth-title">
      <div className={`${l.wrap} ${l.featureGrid}`}>
        <div>
          <h2 id="worth-title" className={l.title}>
            Is it worth automating?
          </h2>
          <p className={l.featureLead}>Before any build, the arithmetic: how often the task happens, times the minutes it takes. Try it on one task of yours.</p>
          <p className={l.featureNote}>Nothing you enter leaves this page.</p>
        </div>

        <div className={s.sheet}>
          <div className={s.inputs}>
            <Slider id={`${id}-t`} label="Times a month" value={times} min={20} max={2000} step={20} onChange={setTimes} format={(v) => v.toLocaleString("en-US")} />
            <Slider id={`${id}-m`} label="Minutes each time" value={minutes} min={1} max={30} step={1} onChange={setMinutes} format={(v) => `${v} min`} />
            <Slider id={`${id}-r`} label="Items in ten that need reading" value={reading} min={0} max={10} step={1} onChange={setReading} format={(v) => `${v} in 10`} hint="An email, a PDF, a question: anything a rule can’t decide from its fields." />
          </div>

          <div className={s.out} aria-live="polite">
            <p className={s.big}>
              <b>
                <Count value={hours} format={(n) => (n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString("en-US"))} />
              </b>
              <span>hours a month</span>
            </p>
            <p className={s.year}>
              About <Count value={hours * 12} format={(n) => Math.round(n).toLocaleString("en-US")} /> hours a year, before review time.
            </p>
            <p className={s.verdict}>{verdict}</p>

            <div className={s.split} aria-hidden="true">
              <span className={s.rule} style={{ flexGrow: ruleShare || 0.0001 }} />
              <span className={s.model} style={{ flexGrow: 1 - ruleShare || 0.0001 }} />
            </div>
            <p className={s.legend}>
              <span data-k="rule">Decided by rules</span>
              <span data-k="model">Read by a model</span>
            </p>
            <div className={s.design}>
              <b>{design.name}</b>
              <span>{design.text}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
