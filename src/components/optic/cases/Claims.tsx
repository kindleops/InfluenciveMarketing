"use client";

import { useState } from "react";
import { Segments } from "../controls";
import o from "../optic.module.css";
import s from "./concept.module.css";

/*
 * 96 orders and the visits before each one. The visits are made up once, by a
 * fixed rule, so the picture is the same every time and the sums are real.
 */
const CHANNELS = ["Paid search", "Paid social", "Email"] as const;
const ORDERS: number[][] = (() => {
  let seed = 29;
  const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  return Array.from({ length: 96 }, () => {
    const visits = [0, 1, 2].filter((c) => next(1000) < [640, 600, 520][c]);
    return visits.map((v) => ({ v, k: next(1000) })).sort((a, b) => a.k - b.k).map((x) => x.v);
  });
})();

const RULES = [
  { key: "all", label: "Reported" },
  { key: "first", label: "First visit" },
  { key: "last", label: "Last visit" },
] as const;
type Rule = (typeof RULES)[number]["key"];

/** Which rows an order is counted in. Row 3 is the orders no channel can claim. */
const rows = (visits: number[], rule: Rule) => (visits.length === 0 ? (rule === "all" ? [] : [3]) : rule === "all" ? visits : [rule === "first" ? visits[0] : visits[visits.length - 1]]);

export function Claims() {
  const [rule, setRule] = useState<Rule>("all");
  const counted = ORDERS.map((v) => rows(v, rule));
  const sum = counted.reduce((n, r) => n + r.length, 0);
  const twice = rule === "all" && counted.filter((r) => r.length > 1).length;
  return (
    <div className={`${o.wrap} ${s.claims}`} data-rule={rule}>
      <p className={s.total} aria-live="polite">
        <b>{sum}</b>
        <span>{rule === "all" ? `orders claimed. The shop took ${ORDERS.length}, and ${twice} of them, in orange, were claimed more than once.` : `orders, each counted once and credited to the ${rule} visit before it.`}</span>
      </p>
      <Segments label="Who gets the credit" options={RULES} value={rule} onChange={setRule} />
      <div className={s.tracks}>
        {[...CHANNELS, "No campaign"].map((name, c) => (
          <div key={name}>
            <span>{name}</span>
            <svg viewBox="0 0 960 100" preserveAspectRatio="none" aria-hidden="true">
              {counted.map((r, i) => (
                <rect key={i} x={i * 10 + 2} width={6} y={0} height={100} data-on={r.includes(c) ? "" : undefined} data-twice={r.includes(c) && r.length > 1 ? "" : undefined} />
              ))}
            </svg>
            <b>{counted.filter((r) => r.includes(c)).length}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
