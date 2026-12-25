"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Room, type Ground } from "../Optic";
import { Slider } from "../controls";
import o from "../optic.module.css";
import w from "./worth.module.css";

/*
 * What a click may cost, worked back from what a customer is worth: the
 * arithmetic of the report on paid search, in the words of one trade and on
 * the visitor's own numbers. Everything is money or a count, so the sum can
 * be done in the head: the money for one customer, over the leads it takes,
 * over the clicks each lead takes. Nothing leaves the page.
 */
type Start = {
  deal: number;
  /** Of every hundred dollars, what is left after costs, and of that what may be spent to win the customer. */
  kept: number;
  spent: number;
  leads: number;
  clicks: number;
};

const usd = (n: number, cents = false) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 }).format(n);

export function Worth({ ground = "porcelain", title, value, one, start }: { ground?: Ground; title: string; /** What the trade calls the money of one customer. */ value: string; /** What it calls the customer once won. */ one: string; start: Start }) {
  const [v, setV] = useState(start);
  const set = (k: keyof Start) => (n: number) => setV((x) => ({ ...x, [k]: n }));
  const left = Math.round(v.deal * (v.kept / 100));
  const budget = Math.round(left * (v.spent / 100));
  const click = budget / v.leads / v.clicks;
  const sum = usd(click, click < 100);
  return (
    <Room id="model" tight ground={ground} aria-labelledby="model-title">
      <div className={`${o.wrap} ${w.worth}`}>
        <h2 id="model-title" className={`${o.headline} ${w.head}`}>
          {title}
        </h2>
        <div className={w.sum}>
          <output className={o.monument} data-long={sum.length > 6 ? "" : undefined} style={{ "--n": Math.max(5, sum.length) } as CSSProperties} aria-label={`${sum} a click`}>
            {sum}
          </output>
          <p className={o.lede}>
            {usd(budget)} to win one {one}, over {v.leads} {v.leads === 1 ? "lead" : "leads"} that take {v.clicks} {v.clicks === 1 ? "click" : "clicks"} each
          </p>
        </div>
        <div className={w.beads}>
          <Slider label={value} value={v.deal} min={1000} max={250000} step={500} format={usd} onChange={set("deal")} />
          <Slider label="Left after costs" value={v.kept} min={5} max={95} format={(n) => usd(Math.round(v.deal * (n / 100)))} onChange={set("kept")} />
          <Slider label={`Of that, spent to win one ${one}`} value={v.spent} min={5} max={100} format={(n) => usd(Math.round(left * (n / 100)))} onChange={set("spent")} />
          <Slider label={`Leads for one ${one}`} value={v.leads} min={1} max={60} onChange={set("leads")} />
          <Slider label="Clicks for one lead" value={v.clicks} min={2} max={100} onChange={set("clicks")} />
        </div>
        <p className={`${o.small} ${w.note}`}>
          An example to start from, and your numbers stay in your browser. The model comes from{" "}
          <Link href="/research/paid-search-economics-high-ticket-services" className={o.link}>
            our report on paid search
          </Link>
          .
        </p>
      </div>
    </Room>
  );
}
