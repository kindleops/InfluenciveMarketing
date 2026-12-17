import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Tag, Win } from "./Win";
import s from "./tracker.module.css";

/*
 * /playbooks/creative-testing-system: the shared creative tracker on review
 * day. A week of tests, then each one read against the decision rules the
 * playbook says to write before launch: scale, iterate, cut early, retire,
 * or log as inconclusive.
 */
const ROWS: { concept: string; format: string; spend: string; cpr: string; note: string; decision: string; tone?: "ok" | "info" | "bad" | "warn" }[] = [
  { concept: "Customer objection", format: "Video", spend: "$1,860", cpr: "$29", note: "Beats benchmark", decision: "Scale", tone: "ok" },
  { concept: "Before and after", format: "Static", spend: "$1,420", cpr: "$41", note: "Strong hook rate", decision: "Iterate", tone: "info" },
  { concept: "Founder explains", format: "Video", spend: "$310", cpr: "None yet", note: "Weak hold rate", decision: "Cut early", tone: "bad" },
  { concept: "Comparison chart", format: "Carousel", spend: "$2,240", cpr: "$52", note: "Rising three weeks", decision: "Retire", tone: "warn" },
  { concept: "Unboxing", format: "Creator", spend: "$960", cpr: "$39", note: "No clear signal", decision: "Inconclusive" },
];

export function TrackerPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="A creative tracker on review day, each test read against written rules" caption="Each test gets its verdict from rules agreed before launch, not from the mood in the room." bare={bare}>
      <Win title="Creative tracker" meta="Benchmark $38 per result" glyph={<Glyph />}>
        <div className={s.table} role="table" aria-label="Creative tests this week">
          <div className={s.head} role="row">
            <span role="columnheader">Concept</span>
            <span role="columnheader">Spend</span>
            <span role="columnheader">Per result</span>
            <span role="columnheader">Decision</span>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.concept} className={s.row} role="row" style={{ "--i": i } as CSSProperties}>
              <span role="cell" className={s.concept}>
                <b>{r.concept}</b>
                <span>{r.format}</span>
              </span>
              <span role="cell" className={s.num}>
                {r.spend}
              </span>
              <span role="cell" className={s.num}>
                {r.cpr}
              </span>
              <span role="cell" className={s.decision}>
                <span className={s.wait}>Due for review</span>
                <span className={s.verdict}>
                  <Tag tone={r.tone}>{r.decision}</Tag>
                  <small>{r.note}</small>
                </span>
              </span>
            </div>
          ))}
        </div>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <rect x="1.5" y="1.5" width="9" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M1.5 5h9M5 5v5.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
