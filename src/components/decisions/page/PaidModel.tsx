"use client";

import { useId, useRef, useState } from "react";
import o from "@/components/optic/optic.module.css";
import s from "./paidmodel.module.css";

/*
 * The paid search model for /compare/seo-vs-ppc, set straight on the page:
 * six numbers to change, and what follows from them beside them.
 * The same arithmetic as the report's model (components/editorial/
 * PaidSearchModel, left unchanged for the report): from what a customer is
 * worth back to the most a lead and a click can cost. Shares are entered
 * as "in 100" so the copy carries no symbol; nothing leaves the page.
 */

type Key = "deal" | "margin" | "allowance" | "qualified" | "won" | "conversion";
const FIELDS: { key: Key; label: string; unit: "$" | "in 100"; hint: string }[] = [
  { key: "deal", label: "Average deal value", unit: "$", hint: "Revenue from a new customer’s first engagement" },
  { key: "margin", label: "Gross margin", unit: "in 100", hint: "Dollars kept from every hundred, after delivery" },
  { key: "allowance", label: "Acquisition allowance", unit: "in 100", hint: "Share of gross profit you’ll spend to win a customer" },
  { key: "qualified", label: "Leads that qualify", unit: "in 100", hint: "Leads that turn out to be real prospects" },
  { key: "won", label: "Qualified leads won", unit: "in 100", hint: "Qualified leads that sign" },
  { key: "conversion", label: "Visitors who inquire", unit: "in 100", hint: "Landing page visitors who become leads" },
];
const DEFAULTS: Record<Key, number> = { deal: 30000, margin: 60, allowance: 30, qualified: 40, won: 25, conversion: 5 };

const usd = (n: number, cents = false) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents ? 2 : 0, minimumFractionDigits: cents ? 2 : 0 }).format(n);
const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export function PaidModel() {
  const initial = Object.fromEntries((Object.keys(DEFAULTS) as Key[]).map((k) => [k, fmt(DEFAULTS[k])])) as Record<Key, string>;
  const [raw, setRaw] = useState(initial);
  const first = useRef<HTMLInputElement>(null);
  const id = useId();
  const parse = (x: string) => {
    const n = Number(x.replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };
  const v = Object.fromEntries((Object.keys(raw) as Key[]).map((k) => [k, parse(raw[k])])) as Record<Key, number>;
  const set = (k: Key, x: string) => setRaw((o) => ({ ...o, [k]: x.replace(/[^0-9.,]/g, "") }));

  const gp = v.deal * (v.margin / 100);
  const cac = gp * (v.allowance / 100);
  const l2c = (v.qualified / 100) * (v.won / 100);
  const cpl = cac * l2c;
  const cpc = cpl * (v.conversion / 100);
  const leadsPer = l2c > 0 ? 1 / l2c : 0;
  const changed = (Object.keys(DEFAULTS) as Key[]).some((k) => v[k] !== DEFAULTS[k]);

  const out = [
    { label: "Gross profit per customer", value: usd(gp) },
    { label: "Allowable acquisition cost", value: usd(cac) },
    { label: "Leads per customer", value: leadsPer ? (Math.round(leadsPer * 10) / 10).toLocaleString("en-US") : "None" },
    { label: "Allowable cost per lead", value: usd(cpl) },
  ];

  return (
    <figure className={s.model} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className={o.title}>
        Allowable cost per lead and per click
      </h3>
      <div className={s.body}>
        <fieldset className={s.inputs}>
          <legend className="sr-only">Your numbers</legend>
          {FIELDS.map((f) => (
            <div key={f.key} className={s.field}>
              <label htmlFor={`${id}-${f.key}`}>
                <span className={s.label}>{f.label}</span>
                <span className={s.hint}>{f.hint}</span>
              </label>
              <span className={s.control}>
                {f.unit === "$" && <i aria-hidden="true">$</i>}
                <input
                  ref={f === FIELDS[0] ? first : undefined}
                  id={`${id}-${f.key}`}
                  inputMode="decimal"
                  autoComplete="off"
                  value={raw[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  onBlur={() => set(f.key, fmt(v[f.key]))}
                  aria-describedby={f.unit === "$" ? undefined : `${id}-${f.key}-u`}
                />
                {f.unit !== "$" && (
                  <i id={`${id}-${f.key}-u`} className={s.unit}>
                    in 100
                  </i>
                )}
              </span>
            </div>
          ))}
        </fieldset>
        <div className={s.outputs} aria-live="polite">
          <dl>
            {out.map((x) => (
              <div key={x.label}>
                <dt>{x.label}</dt>
                <dd>{x.value}</dd>
              </div>
            ))}
            <div className={s.answer}>
              <dt>Allowable cost per click</dt>
              <dd>{usd(cpc, cpc < 100)}</dd>
            </div>
          </dl>
          <p className={o.small}>The most an average click can cost while each customer costs no more than your allowance.</p>
          {changed && (
            <button
              type="button"
              className={`${o.link} ${s.reset}`}
              onClick={(e) => {
                setRaw(initial);
                // The button leaves with the change it undoes: a keyboard goes on from the first number.
                if (e.detail === 0) first.current?.focus();
              }}
            >
              Reset to the example
            </button>
          )}
        </div>
      </div>
      <figcaption className={o.small}>The defaults are an example, not a benchmark. Change any input and every output follows.</figcaption>
    </figure>
  );
}
