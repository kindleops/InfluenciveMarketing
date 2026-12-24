"use client";

import { useState } from "react";
import { Count } from "@/components/bench/seo/motion";
import { Field } from "../Field";
import t from "../tool.module.css";
import s from "./bid.module.css";

/*
 * "What can you pay for a click?": the visitor's own numbers in, the most a
 * sale and a click can cost out, worked in the page. A customer is worth the
 * profit on the first order plus the orders that follow; keep the profit you
 * want per sale, and what is left is the ceiling on what an ad can cost.
 * Spread across the clicks it takes to make a sale, that is the ceiling on
 * a click. The split of the customer's value is drawn as one bar.
 */

const START = { order: 84, cost: 34, repeat: 0.6, buyers: 2.8, keep: 12 };
const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const round = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export function BidCeiling({ guide }: { guide: string }) {
  const [v, setV] = useState(START);
  const set = (k: keyof typeof START) => (n: number) => setV((x) => ({ ...x, [k]: n }));
  const profit = Math.max(0, v.order - v.cost);
  const lifetime = profit * (1 + v.repeat);
  const perSale = Math.max(0, lifetime - v.keep);
  const perClick = (perSale * v.buyers) / 100;
  const value = v.order * (1 + v.repeat);
  const parts = [
    { key: "cost", label: "Product and shipping", v: v.cost * (1 + v.repeat) },
    { key: "ads", label: "Most you can spend on ads", v: perSale },
    { key: "keep", label: "Profit you keep", v: Math.min(v.keep, lifetime) },
  ];
  return (
    <div className={t.frame}>
      <div className={t.bar}>
        <span className={t.barTitle}>Bid ceiling</span>
        <span className={t.barNote}>Worked out in your browser</span>
        <button type="button" className={t.reset} onClick={() => setV(START)}>
          Reset
        </button>
      </div>
      <div className={t.body}>
        <div className={t.fields}>
          <Field label="Average first order" value={v.order} min={20} max={400} step={1} format={round} onChange={set("order")} />
          <Field label="Product and shipping cost per order" value={v.cost} min={0} max={Math.max(10, v.order - 1)} step={1} format={round} onChange={set("cost")} />
          <Field label="Repeat orders per customer in a year" value={v.repeat} min={0} max={4} step={0.1} format={(n) => n.toFixed(1)} onChange={set("repeat")} />
          <Field label="Buyers in every 100 ad clicks" value={v.buyers} min={0.5} max={10} step={0.1} format={(n) => n.toFixed(1)} onChange={set("buyers")} />
          <Field label="Profit you want to keep per customer" value={v.keep} min={0} max={200} step={1} format={round} onChange={set("keep")} />
        </div>
        <div className={t.out}>
          <p className={t.kicker}>Most you can pay for a click</p>
          <p className={t.answer}>
            <span className={t.answerValue}>
              <Count value={perClick} format={usd} ms={260} />
            </span>
          </p>
          <p className={t.sentence} aria-live="polite">
            {perSale > 0 ? (
              <>
                A customer is worth <b>{usd(lifetime)}</b> in profit. Keep <b>{usd(v.keep)}</b> and up to <b>{usd(perSale)}</b> can go on ads for each new customer. Bid above <b>{usd(perClick)}</b> and each sale loses money.
              </>
            ) : lifetime > 0 ? (
              <>
                A customer is worth <b>{usd(lifetime)}</b> in profit and you want to keep <b>{usd(v.keep)}</b>. That leaves nothing for ads. Keep less, or raise what each customer brings in.
              </>
            ) : (
              <>An order leaves nothing after product and shipping, so there is no profit to spend on ads. Lower that cost, or raise what an order brings in.</>
            )}
          </p>
          <div className={s.split} aria-hidden="true">
            <span className={s.splitHead}>
              <span>A customer’s year of orders</span>
              <b>{usd(value)}</b>
            </span>
            <span className={s.track}>
              {parts.map((p) => (
                <span key={p.key} data-k={p.key} style={{ flexGrow: Math.max(0.0001, p.v) }} />
              ))}
            </span>
            <span className={s.legend}>
              {parts.map((p) => (
                <span key={p.key} data-k={p.key}>
                  <i />
                  {p.label}
                </span>
              ))}
            </span>
          </div>
          <p className={t.cta}>
            <a href={guide}>How we work this out for a whole account</a>
          </p>
        </div>
      </div>
    </div>
  );
}
