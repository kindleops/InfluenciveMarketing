"use client";

import { useState, type CSSProperties } from "react";
import o from "../optic.module.css";
import s from "./worth.module.css";

/*
 * "Is it worth automating?": how often a task happens, times the minutes it
 * takes, on the visitor's own figures, and the design those figures point
 * to. Nothing is estimated beyond their own arithmetic.
 *
 * Each figure is a printed scale with a bead of the page's glass on it. The
 * control is the browser's own range input, laid over the scale.
 */

const DESIGNS = [
  { max: 2, name: "Rules only", text: "Almost every item can be decided from its fields. An if-statement is cheaper, faster and right every time." },
  { max: 6, name: "Rules, with one model step", text: "Rules do the predictable part. The model’s reading of the rest is checked against your records." },
  { max: 10, name: "A model reads, a person reviews", text: "Most items need reading. Start with approval on every item, and relax it only where the logs show it has earned that." },
];
const whole = (n: number) => Math.round(n).toLocaleString("en-US");

type ScaleProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** A tick this often, and a printed figure this often. */
  tick: number;
  figure: number;
  says: string;
  onChange: (v: number) => void;
};

/** The print: ticks along the lower edge, a figure at some of them, and the current one where the bead is. */
function Print({ value, min, max, tick, figure }: Pick<ScaleProps, "value" | "min" | "max" | "tick" | "figure">) {
  const at = (v: number) => ({ "--at": (v - min) / (max - min) }) as CSSProperties;
  const near = (v: number) => Math.abs(v - value) / (max - min) < 0.075;
  const marks: number[] = [];
  for (let v = Math.ceil(min / tick) * tick; v <= max; v += tick) marks.push(v);
  return (
    <>
      {marks.map((v) => (
        <i key={v} className={s.tick} data-long={v % figure === 0 ? "" : undefined} style={at(v)} />
      ))}
      {marks.filter((v) => v % figure === 0 && !near(v)).map((v) => (
        <span key={v} className={s.figure} style={at(v)}>
          {whole(v)}
        </span>
      ))}
      <span className={s.figure} data-now="" style={at(value)}>
        {whole(value)}
      </span>
    </>
  );
}

function Scale(p: ScaleProps) {
  return (
    <div className={s.scale} style={{ "--p": (p.value - p.min) / (p.max - p.min) } as CSSProperties}>
      <div className={s.print} aria-hidden="true">
        <Print {...p} />
      </div>
      <input type="range" min={p.min} max={p.max} step={p.step} value={p.value} aria-label={p.label} aria-valuetext={p.says} onChange={(e) => p.onChange(+e.target.value)} />
      <div className={s.bead} aria-hidden="true">
        <div className={s.print}>
          <Print {...p} />
        </div>
        <span className={s.gleam} />
      </div>
    </div>
  );
}

export function Worth() {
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

  return (
    <div className={`${o.wrap} ${s.worth}`}>
      <div className={s.ask}>
        <h2 id="worth-title" className={o.headline}>
          Is it worth automating?
        </h2>
        <p className={o.lede}>Before any build, the arithmetic: how often the task happens, times the minutes it takes. Try it on one task of yours.</p>
      </div>

      <div className={s.figures}>
        <p className={o.title}>
          <span className={o.num}>{whole(times)}</span> times a month,
        </p>
        <Scale label="Times a month" value={times} min={20} max={2000} step={20} tick={100} figure={500} says={`${whole(times)} times a month`} onChange={setTimes} />
        <p className={o.title}>
          at <span className={o.num}>{minutes}</span> {minutes === 1 ? "minute" : "minutes"} each,
        </p>
        <Scale label="Minutes each" value={minutes} min={1} max={30} step={1} tick={1} figure={5} says={`${minutes} ${minutes === 1 ? "minute" : "minutes"} each`} onChange={setMinutes} />
        <p className={o.title}>
          and <span className={o.num}>{reading}</span> in 10 need reading.
        </p>
        <Scale label="In 10 need reading" value={reading} min={0} max={10} step={1} tick={1} figure={2} says={`${reading} in 10 need reading`} onChange={setReading} />
        <p className={o.fine}>An email, a PDF, a question: anything a rule can’t decide from its fields. Nothing you enter leaves this page.</p>
      </div>

      <div className={s.answer} aria-live="polite">
        <p className={s.hours}>
          <b className={`${o.monument} ${o.num}`}>{hours < 10 ? hours.toFixed(1) : whole(hours)}</b> <span className={o.title}>hours a month</span>
        </p>
        <p className={o.body}>
          About {whole(hours * 12)} hours a year, before review time. {verdict}
        </p>
        <div className={s.design}>
          <h3 className={o.sub}>{design.name}</h3>
          <p className={o.body}>{design.text}</p>
        </div>
      </div>
    </div>
  );
}
