"use client";

import Link from "next/link";
import { useState } from "react";
import { Room, type Ground } from "../Optic";
import { Slider } from "../controls";
import o from "../optic.module.css";
import w from "./worth.module.css";

/*
 * What a click may cost, worked back from what a customer is worth: the
 * arithmetic of the report on paid search, on the visitor's own numbers. One
 * sum as large as the page allows, and six beads that rewrite it. Shares are
 * read "in 100"; nothing leaves the page. `start` and `value` begin it at
 * numbers, and under a name, of the trade the page is about.
 */
type Key = "deal" | "margin" | "allowance" | "qualified" | "won" | "conversion";
const FIELDS: { key: Key; label: string; min: number; max: number; step: number }[] = [
  { key: "deal", label: "Average deal value", min: 1000, max: 250000, step: 500 },
  { key: "margin", label: "Gross margin", min: 5, max: 95, step: 1 },
  { key: "allowance", label: "Acquisition allowance", min: 5, max: 100, step: 1 },
  { key: "qualified", label: "Leads that qualify", min: 1, max: 100, step: 1 },
  { key: "won", label: "Qualified leads won", min: 1, max: 100, step: 1 },
  { key: "conversion", label: "Visitors who inquire", min: 0.5, max: 40, step: 0.5 },
];
const EXAMPLE: Record<Key, number> = { deal: 30000, margin: 60, allowance: 30, qualified: 40, won: 25, conversion: 5 };

const usd = (n: number, cents = false) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 }).format(n);
const share = (n: number) => `${n} in 100`;

export function Worth({ ground = "porcelain", start, value }: { ground?: Ground; start?: Partial<Record<Key, number>>; value?: string }) {
  const [v, setV] = useState({ ...EXAMPLE, ...start });
  const profit = v.deal * (v.margin / 100);
  const customer = profit * (v.allowance / 100);
  const wins = (v.qualified / 100) * (v.won / 100);
  const lead = customer * wins;
  const click = lead * (v.conversion / 100);
  const sum = usd(click, click < 100);
  const chain = [
    ["Gross profit per customer", usd(profit)],
    ["Allowable acquisition cost", usd(customer)],
    ["Leads per customer", (Math.round((1 / wins) * 10) / 10).toLocaleString("en-US")],
    ["Allowable cost per lead", usd(lead)],
  ];
  return (
    <Room id="model" tight ground={ground} aria-labelledby="model-title">
      <div className={`${o.wrap} ${w.worth}`}>
        <div className={w.say}>
          <h2 id="model-title" className={o.headline}>
            What can you afford to pay for a click?
          </h2>
          <p className={o.lede}>Work backwards from what a customer is worth. Your numbers stay in your browser.</p>
        </div>
        <div className={w.sum}>
          <p className={o.sub}>Allowable cost per click</p>
          <output className={o.monument} data-long={sum.length > 6 ? "" : undefined}>
            {sum}
          </output>
        </div>
        <div className={w.beads}>
          {FIELDS.map((f) => (
            <Slider key={f.key} label={(f.key === "deal" && value) || f.label} value={v[f.key]} min={f.min} max={f.max} step={f.step} format={f.key === "deal" ? usd : share} onChange={(n) => setV((x) => ({ ...x, [f.key]: n }))} />
          ))}
        </div>
        <dl className={w.chain}>
          {chain.map(([k, n]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        <p className={`${o.small} ${w.note}`}>
          The most an average click can cost while each customer costs no more than your allowance. The numbers it starts with are an example, not a benchmark:{" "}
          <Link href="/research/paid-search-economics-high-ticket-services" className={o.link}>
            read the report behind the model
          </Link>
          .
        </p>
      </div>
    </Room>
  );
}
