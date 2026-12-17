"use client";

import { useId, useState, type CSSProperties } from "react";
import { Count } from "@/components/bench/seo/motion";
import s from "./figure.module.css";

/*
 * The paid search economics model, run with the reader's own numbers: from
 * what a customer is worth back to the most a lead and a click can cost. The
 * defaults reproduce the report's worked example. Rates are entered as a
 * number out of 100, the way the report states them. Nothing leaves the page.
 */

type Key = "deal" | "margin" | "allowance" | "qualified" | "won" | "conversion";
const FIELDS: { key: Key; label: string; money?: boolean; min: number; max: number; step: number; hint: string }[] = [
  { key: "deal", label: "Average deal value", money: true, min: 1000, max: 250000, step: 500, hint: "Revenue from a new customer’s first engagement" },
  { key: "margin", label: "Gross margin", min: 5, max: 95, step: 1, hint: "Of every 100 dollars of revenue, what is left after delivery" },
  { key: "allowance", label: "Acquisition allowance", min: 5, max: 100, step: 1, hint: "Of every 100 dollars of gross profit, what you will spend to win a customer" },
  { key: "qualified", label: "Leads that qualify", min: 1, max: 100, step: 1, hint: "Out of every 100 leads" },
  { key: "won", label: "Qualified leads won", min: 1, max: 100, step: 1, hint: "Out of every 100 qualified leads" },
  { key: "conversion", label: "Visitors who become leads", min: 0.5, max: 40, step: 0.5, hint: "Out of every 100 landing page visitors" },
];
const DEFAULTS: Record<Key, number> = { deal: 30000, margin: 60, allowance: 30, qualified: 40, won: 25, conversion: 5 };

const usd = (n: number, cents = false) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 }).format(n);

export function Model() {
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  const initial = Object.fromEntries((Object.keys(DEFAULTS) as Key[]).map((k) => [k, fmt(DEFAULTS[k])])) as Record<Key, string>;
  const [raw, setRaw] = useState(initial);
  const id = useId();
  const parse = (x: string) => {
    const n = Number(x.replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const v = Object.fromEntries((Object.keys(raw) as Key[]).map((k) => [k, parse(raw[k])])) as Record<Key, number>;
  // Rates are out of 100: anything above is corrected to 100 as it is typed.
  const isRate = (k: Key) => !FIELDS.find((f) => f.key === k)?.money;
  const set = (k: Key, x: string) => {
    const clean = x.replace(/[^0-9.,]/g, "");
    setRaw((o) => ({ ...o, [k]: isRate(k) && parse(clean) > 100 ? "100" : clean }));
  };

  const gp = v.deal * (v.margin / 100);
  const cac = gp * (v.allowance / 100);
  const l2c = (v.qualified / 100) * (v.won / 100);
  const cpl = cac * l2c;
  const cpc = cpl * (v.conversion / 100);
  const leadsPer = l2c > 0 ? 1 / l2c : 0;
  const changed = (Object.keys(DEFAULTS) as Key[]).some((k) => v[k] !== DEFAULTS[k]);

  const chain = [
    { label: "Gross profit per customer", value: gp, f: (n: number) => usd(n) },
    { label: "Allowable acquisition cost", value: cac, f: (n: number) => usd(n) },
    { label: "Leads per customer", value: leadsPer, f: (n: number) => (n ? (Math.round(n * 10) / 10).toLocaleString("en-US") : "None") },
    { label: "Allowable cost per lead", value: cpl, f: (n: number) => usd(n) },
  ];

  return (
    <div className={s.model}>
      <fieldset className={s.inputs}>
        <legend className="sr-only">Your numbers</legend>
        {FIELDS.map((f) => {
          const clamped = Math.min(f.max, Math.max(f.min, v[f.key]));
          return (
            <div key={f.key} className={s.field}>
              <label htmlFor={`${id}-${f.key}`}>
                <span>{f.label}</span>
                <small>{f.hint}</small>
              </label>
              <span className={s.num}>
                {f.money && <i>$</i>}
                <input
                  id={`${id}-${f.key}`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={raw[f.key]}
                  maxLength={f.money ? 9 : 5}
                  aria-describedby={f.money ? undefined : `${id}-${f.key}-of`}
                  onChange={(e) => set(f.key, e.target.value)}
                  onBlur={() => set(f.key, fmt(v[f.key]))}
                />
                {!f.money && <i id={`${id}-${f.key}-of`}>of 100</i>}
              </span>
              <input
                type="range"
                className={s.range}
                min={f.min}
                max={f.max}
                step={f.step}
                value={clamped}
                onChange={(e) => set(f.key, fmt(Number(e.target.value)))}
                aria-hidden="true"
                tabIndex={-1}
                style={{ "--p": `${((clamped - f.min) / (f.max - f.min)) * 100}%` } as CSSProperties}
              />
            </div>
          );
        })}
      </fieldset>

      <div className={s.outputs} aria-live="polite">
        <ol className={s.chain} role="list">
          {chain.map((o) => (
            <li key={o.label}>
              <span>{o.label}</span>
              <b>
                <Count value={o.value} format={o.f} />
              </b>
            </li>
          ))}
        </ol>
        <div className={s.answer}>
          <span>Allowable cost per click</span>
          <b>
            <Count value={cpc} format={(n) => usd(n, cpc < 100)} />
          </b>
          <small>The most an average click can cost while each customer costs no more than your allowance.</small>
        </div>
        {changed && (
          <button type="button" className={s.reset} onClick={() => setRaw(initial)}>
            Reset to the worked example
          </button>
        )}
      </div>
    </div>
  );
}
