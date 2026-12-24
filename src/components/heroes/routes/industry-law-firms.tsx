"use client";

import { useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-law-firms.module.css";

/*
 * Law firms: "After hours". The headline is set as two numbered clauses
 * above one example week of calls, drawn midnight to midnight as fine ticks:
 * answered calls in bone, voicemails hollow, uncovered hours hatched. At the
 * right the band narrows through the intake gates to a signature line. One
 * real control turns on live answering after 5 pm and fills the evening
 * hours. On phones the day wraps into four six-hour rows. Example data.
 */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/* Relative call volume by hour, for the deterministic example week. */
const W = [1, 0, 0, 0, 0, 0, 1, 2, 4, 6, 6, 5, 4, 5, 5, 5, 5, 6, 6, 5, 4, 3, 2, 1];
const CALLS: { d: number; h: number }[] = (() => {
  let seed = 20261211;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const total = W.reduce((a, b) => a + b, 0);
  const out: { d: number; h: number }[] = [];
  for (let d = 0; d < 7; d++) {
    const n = d < 5 ? 13 + Math.floor(r() * 4) : 6 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      let p = r() * total;
      let h = 0;
      while (p >= W[h]) p -= W[h++];
      out.push({ d, h: h + Math.floor(r() * 12) / 12 });
    }
  }
  return out;
})();
const covered = (d: number, h: number) => d < 5 && ((h >= 8.5 && h < 12.5) || (h >= 13.5 && h < 17));
const LATE = 17;
const DARK: [number, number, number][] = DAYS.flatMap((_, d): [number, number, number][] =>
  d < 5
    ? [
        [d, 0, 8.5],
        [d, 12.5, 13.5],
        [d, 17, 24],
      ]
    : [[d, 0, 24]],
);
const LIVE: [number, number, number][] = DAYS.map((_, d) => [d, LATE, 24]);

const f = (n: number) => Math.round(n * 10000) / 10000;
/** An hour of the day as a US office writes it: 12 am, 9 am, noon, 5 pm. */
const hour = (h: number) => (h === 12 ? "noon" : `${((h + 11) % 12) + 1} ${h % 24 < 12 ? "am" : "pm"}`);
/** Split a span of hours into pieces that sit on the four six-hour rows. */
function pieces(d: number, a: number, b: number) {
  const out: CSSProperties[] = [];
  for (let r = 0; r < 4; r++) {
    const lo = Math.max(a, r * 6);
    const hi = Math.min(b, r * 6 + 6);
    if (hi > lo) out.push({ "--d": d, "--r": r, "--x": f(lo / 24), "--w": f((hi - lo) / 24), "--x6": f((lo - r * 6) / 6), "--w6": f((hi - lo) / 6) } as CSSProperties);
  }
  return out;
}
const callStyle = ({ d, h }: { d: number; h: number }) => {
  const r = Math.min(3, Math.floor(h / 6));
  return { "--d": d, "--r": r, "--x": f(h / 24), "--x6": f((h - r * 6) / 6) } as CSSProperties;
};
const GATES = ["answered", "qualified", "conflict-cleared", "consulted"];

export default function Hero({ data }: { data: HeroData }) {
  const [live, setLive] = useState(false);
  const answered = CALLS.filter((c) => covered(c.d, c.h) || (live && c.h >= LATE)).length;
  const vm = CALLS.length - answered;

  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS} data-live={live ? "" : undefined}>
      {/* The premium backdrop (src/components/premium): the grid, and its light behind the demonstration. */}
      <Backdrop />
      <div className="container">
        <div className={s.top}>
          <HeroCrumbs crumbs={data.crumbs} />
          <p className={s.log}>Call log · one example week · midnight to midnight</p>
        </div>
        <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
          <span className={s.clause}>
            <span className={s.num} aria-hidden="true">
              1.
            </span>
            <span>{data.title[0]}</span>
          </span>{" "}
          <span className={s.clause}>
            <span className={s.num} aria-hidden="true">
              2.
            </span>
            <span>{data.title[1]}</span>
          </span>
        </h1>

        <div className={s.board}>
          <div className={s.band}>
            <div className={s.axis} aria-hidden="true">
              {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
                <span key={h} style={{ left: `${(h / 24) * 100}%` }}>
                  {hour(h)}
                </span>
              ))}
            </div>
            <ul className={s.days} aria-hidden="true">
              {DAYS.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <ul className={s.rows} aria-hidden="true">
              {[0, 6, 12, 18].map((h) => (
                <li key={h}>{hour(h)}</li>
              ))}
            </ul>
            <div className={s.plot} aria-hidden="true">
              {DARK.flatMap(([d, a, b]) => pieces(d, a, b).map((st, i) => <span key={`k${d}-${a}-${i}`} className={s.dark} style={st} />))}
              {LIVE.flatMap(([d, a, b]) => pieces(d, a, b).map((st, i) => <span key={`l${d}-${i}`} className={s.live} style={st} />))}
              {CALLS.map((c, i) => {
                const ok = covered(c.d, c.h);
                return <i key={i} className={s.call} style={callStyle(c)} data-vm={ok || (live && c.h >= LATE) ? undefined : ""} data-late={!ok && c.h >= LATE ? "" : undefined} />;
              })}
              <span className={s.cut} style={{ "--x": f(LATE / 24), "--r": 2, "--x6": f(5 / 6) } as CSSProperties} />
              {[0, 1, 2, 3].map((r) => (
                <span key={`a${r}`} className={s.rowAxis} style={{ "--r": r } as CSSProperties}>
                  <span>{hour(r * 6)}</span>
                  <span>{hour(r * 6 + 3)}</span>
                  <span>{hour(r * 6 + 6)}</span>
                </span>
              ))}
            </div>
          </div>

        <div className={s.under}>
            <ul className={s.legend}>
              <li>
                <i data-k="a" aria-hidden="true" />
                Answered · {answered}
              </li>
              <li>
                <i data-k="v" aria-hidden="true" />
                Voicemail · {vm}
              </li>
              <li>
                <i data-k="d" aria-hidden="true" />
                Nobody covering
              </li>
            </ul>
            <button type="button" className={s.toggle} aria-pressed={live} onClick={() => setLive((v) => !v)}>
              <span className={s.switch} aria-hidden="true" />
              Live answering after 5 pm
            </button>
            <p className={s.note} aria-live="polite">
              {live
                ? "Evening calls now reach a person. What each one becomes is still decided at intake."
                : "Example week of calls. In the hatched hours nobody answers, so those calls go to voicemail."}
            </p>
          </div>

          <div className={s.intake}>
            <p className={s.intakeHead}>Intake</p>
            <svg className={s.funnel} viewBox="0 0 240 150" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <polygon points="0,0 200,64 200,86 0,150" />
              {[40, 80, 120, 160].map((x) => (
                <line key={x} x1={x} x2={x} y1={(64 * x) / 200} y2={150 - (64 * x) / 200} />
              ))}
              <line x1="200" x2="240" y1="75" y2="75" />
            </svg>
            <ol className={s.gates}>
              {GATES.map((g, i) => (
                <li key={g}>
                  <b>{i + 1}</b>
                  {g}
                </li>
              ))}
            </ol>
            <p className={s.sign}>
              4 signed agreements
              <small>Example week · illustrative count</small>
            </p>
          </div>
        </div>

        <div className={s.foot}>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.ctas}>
            <Button href={data.primary.href} arrow size="lg">
              {data.primary.label}
            </Button>
            {data.secondary && (
              <Button href={data.secondary.href} variant="secondary" size="lg">
                {data.secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
