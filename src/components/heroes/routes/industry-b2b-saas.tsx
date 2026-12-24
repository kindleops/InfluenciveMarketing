"use client";

import { useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-b2b-saas.module.css";

/*
 * B2B SaaS: product-led. The headline sits above; underneath, the release
 * instrument rises like a product shot, wide and slightly tilted, standing
 * on the infrastructure that feeds it: edge, API, flags, events, warehouse,
 * CRM. Pick a cohort to read the rollout. Fictional product, example data.
 */

type Cohort = "int" | "10" | "25" | "all";
const COHORTS: { id: Cohort; label: string; on?: number; off?: number; n: string; band?: [number, number] }[] = [
  { id: "int", label: "Internal", on: 52.0, off: 31.0, n: "14 internal users", band: [40, 80] },
  { id: "10", label: "10 accounts", on: 47.9, off: 31.2, n: "10 of 180 accounts", band: [80, 140] },
  { id: "25", label: "25 accounts", on: 45.7, off: 31.1, n: "25 of 180 accounts", band: [140, 240] },
  { id: "all", label: "All accounts", n: "Waits for a person to approve" },
];

const OFF = [29.8, 30.2, 30.6, 30.1, 30.9, 31.2, 30.8, 31, 31.4, 31.1, 30.9, 31.3, 31, 31.2, 31.1, 30.9, 31.1, 31, 31.2, 31.1, 31, 31.2, 31.1, 31, 31.1];
const ON = [0, 0, 0, 0, 36, 49, 53, 51.5, 47, 49.2, 48.1, 47.4, 48.3, 47.9, 45.1, 46.2, 45.4, 45.9, 45.3, 45.8, 45.6, 45.9, 45.5, 45.8, 45.7];
const y = (v: number) => (100 - ((v - 25) / 30) * 100).toFixed(1);
const line = (arr: number[], from = 0) =>
  arr
    .map((v, d) => (d < from ? null : `${d === from ? "M" : "L"}${d * 10} ${y(v)}`))
    .filter(Boolean)
    .join("");

const NODES: { id: string; x: number; y: number }[] = [
  { id: "EDGE", x: 130, y: 400 },
  { id: "API", x: 190, y: 650 },
  { id: "FLAGS", x: 560, y: 800 },
  { id: "EVENTS", x: 1040, y: 800 },
  { id: "WAREHOUSE", x: 1410, y: 650 },
  { id: "CRM", x: 1470, y: 400 },
  { id: "BILLING", x: 800, y: 200 },
  { id: "EMAIL", x: 1250, y: 220 },
];
const pos = (id: string) => NODES.find((n) => n.id === id)!;
const WIRES = [
  ["EDGE", "API"],
  ["API", "FLAGS"],
  ["FLAGS", "EVENTS"],
  ["EVENTS", "WAREHOUSE"],
  ["WAREHOUSE", "CRM"],
  ["EDGE", "BILLING"],
  ["BILLING", "EMAIL"],
  ["EMAIL", "CRM"],
  ["FLAGS", "BILLING"],
].map(([a, b]) => {
  const p = pos(a);
  const q = pos(b);
  const mx = (p.x + q.x) / 2;
  return `M${p.x} ${p.y}C${mx} ${p.y} ${mx} ${q.y} ${q.x} ${q.y}`;
});

function Floor() {
  return (
    <div className={s.floor} aria-hidden="true">
      <svg viewBox="0 0 1600 900" focusable="false">
        {WIRES.map((d) => (
          <path key={d} d={d} className={s.wire} />
        ))}
        {WIRES.map((d, i) => (
          <path key={`p${i}`} d={d} className={s.packet} style={{ animationDelay: `${-i * 0.9}s`, animationDuration: `${4.5 + (i % 3)}s` }} />
        ))}
        {NODES.map((n) => (
          <g key={n.id} className={s.node}>
            <rect x={n.x - 110} y={n.y - 34} width={220} height={68} rx={10} />
            <text x={n.x} y={n.y + 8} textAnchor="middle">
              {n.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const [cohort, setCohort] = useState<Cohort>("25");
  const c = COHORTS.find((x) => x.id === cohort)!;
  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS}>
      <div className={`container ${s.head}`}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
          <span>{data.title[0]}</span> <em>{data.title[1]}</em>
        </h1>
        <div className={s.side}>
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

      <div className={s.stage}>
        <Floor />
        <div className={s.app} role="group" aria-label="Example release instrument for a fictional product">
          <div className={s.chrome}>
            <span className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>Fernbrook · release 2026.12.3</span>
            <span className={s.live}>Rolling out · example data</span>
          </div>

          <ol className={s.rail} aria-label="Release steps">
            <li>
              <small>Commit</small>a41f2c9<span>tests pass</span>
            </li>
            <li>
              <small>Preview</small>pr-218<span>app.example.com</span>
            </li>
            <li>
              <small>Flag</small>checklist_v2<span>on for cohorts</span>
            </li>
            <li>
              <small>Cohort</small>25 / 180<span>accounts</span>
            </li>
          </ol>

          <div className={s.read}>
            <div className={s.figure} aria-live="polite">
              <span className={s.big}>{c.on ? `${c.on.toFixed(1)}%` : "Held"}</span>
              <p>
                {c.on ? (
                  <>
                    Activation, flag on · {c.n}
                    <br />
                    Flag off <b>{c.off!.toFixed(1)}%</b> · difference <b data-up="">+{(c.on - c.off!).toFixed(1)} pts</b>
                  </>
                ) : (
                  <>
                    All 180 accounts
                    <br />
                    <b>{c.n}</b>
                  </>
                )}
              </p>
            </div>
            <div className={s.chart} role="img" aria-label="Example chart: activation with the flag on rises above the flag-off baseline of about 31 and settles near 46 over 24 days.">
              <svg viewBox="0 0 240 100" preserveAspectRatio="none" focusable="false">
                <defs>
                  <clipPath id="saas-wipe">
                    <rect className={s.wipe} x="0" y="-10" width="250" height="120" />
                  </clipPath>
                </defs>
                {COHORTS.filter((k) => k.band).map((k) => (
                  <rect key={k.id} x={k.band![0]} y={0} width={k.band![1] - k.band![0]} height={100} className={s.band} data-on={k.id === cohort ? "" : undefined} />
                ))}
                {[25, 50, 75].map((g) => (
                  <path key={g} d={`M0 ${g}H240`} className={s.grid} vectorEffect="non-scaling-stroke" />
                ))}
                <path d={line(OFF)} className={s.off} />
                <path d={line(ON, 4)} className={s.on} clipPath="url(#saas-wipe)" />
              </svg>
              <span className={s.axis} style={{ left: 0, bottom: "-1.1rem" }}>
                day 0
              </span>
              <span className={s.axis} style={{ right: 0, bottom: "-1.1rem" }}>
                day 24
              </span>
              <span className={s.axis} style={{ left: "17%", top: "0.2rem" }}>
                INT
              </span>
              <span className={s.axis} style={{ left: "34.5%", top: "0.2rem" }}>
                10
              </span>
              <span className={s.axis} style={{ left: "59.5%", top: "0.2rem" }}>
                25
              </span>
            </div>
            <div className={s.cohorts} role="group" aria-label="Read the rollout by cohort">
              {COHORTS.map((k) => (
                <button key={k.id} type="button" aria-pressed={k.id === cohort} onClick={() => setCohort(k.id)}>
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div className={s.trace}>
            <p className={s.traceHead}>Pipeline trace · Kestrel Labs (example)</p>
            <ol>
              <li>
                <span>D0</span>Trial from the pricing page
              </li>
              <li>
                <span>D3</span>Reached value: first checklist done
              </li>
              <li>
                <span>D9</span>Product-qualified: 4 seats active
              </li>
              <li>
                <span>D16</span>Opportunity in the CRM, sourced to trial
              </li>
              <li data-now="">
                <span>D41</span>Closed-won
              </li>
            </ol>
            <p>Every stage carries its source. Example data.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
