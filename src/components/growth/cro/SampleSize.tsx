"use client";

import { useState } from "react";
import { Count } from "@/components/bench/seo/motion";
import { Field } from "../Field";
import t from "../tool.module.css";
import s from "./sample.module.css";

/*
 * "How long does the test need?": the visitor's page in, the sample and the
 * days out, before anything is built. The usual standard for a test: a
 * one-in-twenty chance of calling a lift that is not there, and an
 * eight-in-ten chance of catching one that is. More versions than two make
 * the bar stricter (each is compared with the original). The days are
 * rounded up to whole weeks so every weekday counts the same, and drawn as
 * a calendar.
 */

const START = { rate: 30, lift: 3, daily: 2400, versions: 2 };
/** Two-sided z for a one-in-twenty false alarm, split across the comparisons. */
const Z_ALPHA = [0, 1.96, 2.241, 2.394];
const Z_POWER = 0.8416;
const n0 = (x: number) => Math.round(x).toLocaleString("en-US");

export function SampleSize({ guide }: { guide: string }) {
  const [v, setV] = useState(START);
  const set = (k: keyof typeof START) => (n: number) => setV((x) => ({ ...x, [k]: n }));
  const p1 = v.rate / 1000;
  const p2 = (v.rate + v.lift) / 1000;
  const z = Z_ALPHA[v.versions - 1] + Z_POWER;
  const per = Math.ceil((z * z * (p1 * (1 - p1) + p2 * (1 - p2))) / ((p2 - p1) * (p2 - p1)));
  const days = Math.ceil((per * v.versions) / v.daily);
  const weeks = Math.ceil(days / 7);
  const long = weeks > 8;
  const shown = Math.min(weeks, 8);
  return (
    <div className={t.frame}>
      <div className={t.bar}>
        <span className={t.barTitle}>Test length</span>
        <span className={t.barNote}>Worked out in your browser</span>
        <button type="button" className={t.reset} onClick={() => setV(START)}>
          Reset
        </button>
      </div>
      <div className={t.body}>
        <div className={t.fields}>
          <Field label="Orders per 1,000 visitors today" value={v.rate} min={5} max={200} step={1} format={(n) => String(n)} onChange={set("rate")} />
          <Field label="Smallest lift worth shipping, per 1,000" value={v.lift} min={1} max={40} step={0.5} format={(n) => `+${n.toFixed(1)}`} onChange={set("lift")} />
          <Field label="Visitors a day to the page" value={v.daily} min={100} max={20000} step={100} format={n0} onChange={set("daily")} />
          <Field label="Versions, the original included" value={v.versions} min={2} max={4} step={1} format={(n) => String(n)} onChange={set("versions")} />
        </div>
        <div className={t.out}>
          <p className={t.kicker}>Visitors each version needs</p>
          <p className={t.answer}>
            <span className={t.answerValue}>
              <Count value={per} format={n0} ms={260} />
            </span>
          </p>
          <p className={t.sentence} aria-live="polite">
            At <b>{n0(v.daily)}</b> visitors a day split {v.versions} ways, that is <b>{days} days</b>. Run it for{" "}
            <b>
              {weeks} full {weeks === 1 ? "week" : "weeks"}
            </b>{" "}
            so every weekday counts the same, and read it once, at the end.
            {long && " That is longer than most pages can hold still: test a bolder change, or a page with more traffic."}
          </p>
          <div className={s.cal} aria-hidden="true">
            <span className={s.calHead}>
              <span>The test on a calendar</span>
              <b>{long ? "8+ weeks" : `${weeks} ${weeks === 1 ? "week" : "weeks"}`}</b>
            </span>
            <span className={s.weeks}>
              {Array.from({ length: shown }, (_, w) => (
                <span key={w} className={s.week}>
                  {Array.from({ length: 7 }, (_, d) => (
                    <i key={d} data-on={w * 7 + d < days ? "" : undefined} />
                  ))}
                </span>
              ))}
            </span>
          </div>
          <p className={t.cta}>
            <a href={guide}>How we decide what is worth testing</a>
          </p>
        </div>
      </div>
    </div>
  );
}
