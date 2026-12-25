import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Win } from "./Win";
import s from "./budget.module.css";

/*
 * /research/anatomy-of-a-50k-month-acquisition-system: the report's example
 * month as one bar, cut into the report's seven layers in its own shares,
 * and the three kinds of work they add up to. What each layer is for stands
 * in the report's own figure.
 */
const PARTS: { label: string; value: number; layer: "media" | "make" | "run" }[] = [
  { label: "Demand capture media", value: 30, layer: "media" },
  { label: "Demand creation media", value: 25, layer: "media" },
  { label: "Retargeting and nurture", value: 8, layer: "media" },
  { label: "Creative and content", value: 14, layer: "make" },
  { label: "Landing pages and CRO", value: 7, layer: "make" },
  { label: "Measurement and tooling", value: 5, layer: "run" },
  { label: "Team and management", value: 11, layer: "run" },
];
const LAYERS = (
  [
    ["media", "Media"],
    ["make", "What the media runs on"],
    ["run", "Measurement and people"],
  ] as const
).map(([layer, name]) => ({ name, value: PARTS.filter((p) => p.layer === layer).reduce((n, p) => n + p.value, 0) }));
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export function BudgetPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="An example fifty thousand dollar month, split into seven layers" caption="The report’s example month. Media is only part of it; the rest is what makes the media work." bare={bare}>
      <Win title="Monthly acquisition plan" meta="One month, by layer">
        <p className={s.total}>$50,000</p>
        <div className={s.bar} aria-hidden="true">
          {PARTS.map((p, i) => (
            <span key={p.label} className={s.seg} data-layer={p.layer} style={{ flexGrow: p.value, "--i": i } as CSSProperties} />
          ))}
        </div>
        <ul className={s.parts} role="list">
          {LAYERS.map((l) => (
            <li key={l.name} style={{ flex: `${l.value} 1 0` }}>
              <b>{usd(l.value * 500)}</b>
              {l.name}
            </li>
          ))}
        </ul>
      </Win>
    </Plate>
  );
}
