import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Win } from "./Win";
import s from "./budget.module.css";

/*
 * /research/anatomy-of-a-50k-month-acquisition-system: the report's
 * illustrative month as a planning sheet. The whole first, unallocated; then
 * split into the report's seven layers, in its own shares.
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
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export function BudgetPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="An illustrative fifty thousand dollar month, split into seven layers" caption="The report’s illustrative month. Media is only part of it; the rest is what makes the media work." bare={bare}>
      <Win title="Monthly acquisition plan" meta="One month, by layer" glyph={<Glyph />}>
        <div className={s.body}>
          <p className={s.total}>
            <span>Monthly budget</span>
            <b>$50,000</b>
          </p>
          <div className={s.bar} aria-hidden="true">
            <span className={s.whole}>Unallocated</span>
            {PARTS.map((p, i) => (
              <span key={p.label} className={s.seg} data-layer={p.layer} style={{ flexGrow: p.value, "--i": i } as CSSProperties} />
            ))}
          </div>
          <ul className={s.rows} role="list">
            {PARTS.map((p, i) => (
              <li key={p.label} style={{ "--i": i } as CSSProperties}>
                <span className={s.key} data-layer={p.layer} aria-hidden="true" />
                <span className={s.label}>{p.label}</span>
                <span className={s.amt}>{usd(p.value * 500)}</span>
              </li>
            ))}
          </ul>
          <p className={s.legend}>
            <span>
              <i data-layer="media" /> Media
            </span>
            <span>
              <i data-layer="make" /> What the media runs on
            </span>
            <span>
              <i data-layer="run" /> Measurement and people
            </span>
          </p>
        </div>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <rect x="1.5" y="4" width="9" height="4" rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 4v4M8 4v4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
