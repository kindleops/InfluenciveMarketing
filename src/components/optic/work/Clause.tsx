"use client";

import { useState, type ReactNode } from "react";
import { useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./clause.module.css";

/*
 * The contract itself, large, and the findings where a lawyer would write
 * them: in the margin, level with their clause. Choosing one runs the marker
 * over the sentence it came from. The clauses are the sample contract's own,
 * word for word as the approved capture shows them; the third finding has its
 * clause on a page no capture shows, so it is not here.
 */

const SWEEP: readonly Act[] = [{ key: "mark", label: "Mark the clause", beats: 1, delay: () => 380 }];
type Finding = "renewal" | "convenience";

export function Clause({ children }: { children: ReactNode }) {
  const film = useFilm("clause", SWEEP, { opening: "finished" });
  const [at, setAt] = useState<Finding>("renewal");
  const choose = (k: Finding) => {
    setAt(k);
    film.choose(0);
  };
  const mark = (k: Finding, text: string) => (
    <mark className={s.mark} data-on={at === k && film.beat > 0 ? "" : undefined}>
      {text}
    </mark>
  );
  return (
    <div {...film.rootProps} className={s.layout} aria-label="Two findings and the clauses behind them">
      <div className={s.head}>{children}</div>
      <div className={s.sheet} data-at={at}>
        <p className={s.before}>
          1.3 Provider shall deliver a written status report to Client no less frequently than every two (2) weeks during any active engagement, describing work completed, work planned and any material
          risks to the schedule.
        </p>
        <div className={s.term}>
          <p className={s.article}>2. Term and Termination</p>
          <p className={s.before}>
            2.1 The initial term of this Agreement commences on the Effective Date and continues until March 13, 2029, unless earlier terminated in accordance with this Section 2 (the “Initial Term”).
          </p>
        </div>
        <p data-clause="renewal">
          2.2{" "}
          {mark(
            "renewal",
            "Following the Initial Term, this Agreement shall automatically renew for successive periods of twelve (12) months (each, a “Renewal Term”) unless either Party provides written notice of non-renewal at least sixty (60) days prior to the end of the then-current term.",
          )}
        </p>
        <p data-clause="convenience">
          2.3 {mark("convenience", "Either Party may terminate this Agreement for convenience upon ninety (90) days prior written notice to the other Party.")} Either Party may terminate this Agreement for
          material breach upon thirty (30) days prior written notice if the breaching Party has not cured the breach within that period.
        </p>
      </div>
      <div className={s.notes} role="group" aria-label="Findings">
        <button type="button" className={s.note} aria-pressed={at === "renewal"} onClick={() => choose("renewal")}>
          <b>Automatic renewal</b>
          <span>Medium, Section 2.2</span>
          <span className={s.says}>This agreement renews automatically unless notice is given at least 60 days before the end of the term. Track that date.</span>
        </button>
        <button type="button" className={s.note} aria-pressed={at === "convenience"} onClick={() => choose("convenience")}>
          <b>Termination for convenience</b>
          <span>Info, Section 2.3</span>
        </button>
      </div>
    </div>
  );
}
