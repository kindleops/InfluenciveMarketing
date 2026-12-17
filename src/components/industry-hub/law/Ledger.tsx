"use client";

import { useState, type CSSProperties } from "react";
import { useEntry } from "../shared-b/useEntry";
import s from "./ledger.module.css";

/*
 * How the services connect for a law firm: one intake record that every
 * service writes to. Each inquiry keeps where it came from, how long the
 * firm took to answer, and what happened, so the site, search, the ads,
 * the after-hours agent and the follow-up emails are judged on cases
 * signed, not on calls. The visitor filters by practice area. Orrindale Law
 * Group and the people in it are fictional.
 */

type Area = "Injury" | "Family" | "Criminal" | "Estate";
const AREAS: (Area | "All")[] = ["All", "Injury", "Family", "Criminal", "Estate"];

const ROWS: { who: string; area: Area; source: string; answered: string; status: "Signed" | "Consult booked" | "Referred out" | "Conflict" }[] = [
  { who: "D. Nolan", area: "Injury", source: "Search · injury guide", answered: "4 min", status: "Signed" },
  { who: "G. Price", area: "Injury", source: "Ads · Columbus", answered: "2 min", status: "Signed" },
  { who: "R. Castillo", area: "Criminal", source: "After-hours line", answered: "Under 1 min", status: "Consult booked" },
  { who: "K. Brennan", area: "Family", source: "Search · custody guide", answered: "9 min", status: "Consult booked" },
  { who: "M. Abernathy", area: "Estate", source: "Business Profile · Dayton", answered: "11 min", status: "Consult booked" },
  { who: "J. Whitfield", area: "Injury", source: "Referral · Dr. office", answered: "6 min", status: "Conflict" },
  { who: "S. Okonkwo", area: "Estate", source: "Email · will reminder", answered: "18 min", status: "Referred out" },
];

export function Ledger() {
  const [ref, state] = useEntry<HTMLElement>();
  const [area, setArea] = useState<Area | "All">("All");
  return (
    <article ref={ref} className={s.led} data-stage={state} aria-label="The intake record">
      <header className={s.head}>
        <p className={s.house}>Orrindale Law Group · Intake, this week</p>
        <p className={s.count}>
          <b>7</b> inquiries · <b>2</b> signed · <b>3</b> consults
        </p>
      </header>
      <div className={s.filters} role="group" aria-label="Practice area">
        {AREAS.map((a) => (
          <button key={a} type="button" className={s.filter} aria-pressed={area === a} onClick={() => setArea(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className={s.cols} aria-hidden="true">
        <span>Inquiry</span>
        <span>Came from</span>
        <span>First answer</span>
        <span>Outcome</span>
      </div>
      <ol className={s.rows}>
        {ROWS.map((r, i) => (
          <li key={r.who} className={s.row} style={{ "--i": i } as CSSProperties} data-dim={area !== "All" && r.area !== area ? "" : undefined} data-status={r.status}>
            <span className={s.who}>
              {r.who}
              <small>{r.area}</small>
            </span>
            <span className={s.source}>{r.source}</span>
            <span className={s.answered}>{r.answered}</span>
            <span className={s.status}>{r.status}</span>
          </li>
        ))}
      </ol>
      <p className={s.foot}>Every source, judged on the cases it signs.</p>
    </article>
  );
}
