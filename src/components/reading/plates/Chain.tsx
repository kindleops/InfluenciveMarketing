import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Win } from "./Win";
import s from "./chain.module.css";

/*
 * /research/paid-search-economics-high-ticket-services: the report's worked
 * example, from what a customer is worth down to the most a click can cost.
 * Every figure is the report's own; the model in the text runs it with the
 * reader's numbers. All of it is there from the first frame; the movement
 * only walks down the chain, one rate at a time, and settles on the answer.
 */
const STEPS = [
  { label: "Gross profit per customer", by: "× gross margin, three fifths", value: "$18,000" },
  { label: "Allowable acquisition cost", by: "× allowance, three tenths", value: "$5,400" },
  { label: "Allowable cost per lead", by: "× one customer per ten leads", value: "$540" },
];

export function ChainPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="From the value of a customer to the most a click can cost" caption="The report’s worked example. Each line applies one more rate from the funnel." bare={bare}>
      <Win title="Bid ceiling" meta="Worked example" glyph={<Glyph />}>
        <div className={s.body}>
          <p className={s.start}>
            <span>Average deal value</span>
            <b>$30,000</b>
          </p>
          <ol className={s.steps} role="list">
            {STEPS.map((st, i) => (
              <li key={st.label} style={{ "--i": i } as CSSProperties}>
                <span className={s.by}>{st.by}</span>
                <span className={s.label}>{st.label}</span>
                <b className={s.value}>{st.value}</b>
              </li>
            ))}
          </ol>
          <div className={s.answer} style={{ "--i": 3 } as CSSProperties}>
            <span className={s.by}>× one lead per twenty visitors</span>
            <span className={s.label}>Allowable cost per click</span>
            <b className={s.value}>$27</b>
          </div>
        </div>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <path d="M6 1.5v9M3 7.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
