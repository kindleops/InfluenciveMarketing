"use client";

import { useState, type CSSProperties } from "react";
import { useEntry } from "../shared-b/useEntry";
import s from "./journey.module.css";

/*
 * How the services connect for a brokerage: one buyer's record from the
 * first search to the closing table, seven months later. Each month holds
 * what reached the buyer and what the buyer did, and which part of the
 * work it came from, so the closing is credited to where it started. The
 * visitor steps through the months. Brackwater Realty and the buyer are
 * fictional.
 */

type Touch = { what: string; by: string; person?: boolean };
const MONTHS: { m: string; touches: Touch[] }[] = [
  { m: "Nov", touches: [{ what: "Read \u201cLiving in Park Hill\u201d from a search", by: "Search & content" }, { what: "Saved a search: Park Hill, 3+ beds", by: "Website" }] },
  { m: "Dec", touches: [{ what: "Four new-listing alerts, two opened", by: "Email" }, { what: "December market note", by: "Email" }] },
  { m: "Jan", touches: [{ what: "Saved Krameria St after a price change", by: "Email · website" }, { what: "Maya\u2019s six-week call: \u201cnot before spring\u201d", by: "Agent", person: true }] },
  { m: "Feb", touches: [{ what: "Liked a Park Hill post, joined the open-house list", by: "Social" }, { what: "Five alerts, one shared with a partner", by: "Email" }] },
  { m: "Mar", touches: [{ what: "Signed in at the Dahlia St open house", by: "Agent", person: true }, { what: "Thank-you text the next morning", by: "Automation" }] },
  { m: "Apr", touches: [{ what: "Forest St alert at 7:00 am", by: "Email" }, { what: "Asked the listing chat at 10:42 pm; tour booked", by: "AI agent" }, { what: "Toured with Maya on Saturday", by: "Agent", person: true }] },
  { m: "May", touches: [{ what: "Offer accepted, deadlines tracked", by: "Transaction app" }, { what: "Inspection resolution signed and filed", by: "Automation" }] },
  { m: "Jun", touches: [{ what: "Closed on Thu, Jun 3", by: "Agent", person: true }, { what: "Credited to the saved search from November", by: "Analytics" }] },
];

export function Journey() {
  const [ref, state] = useEntry<HTMLElement>();
  const [on, setOn] = useState("Apr");
  const month = MONTHS.find((x) => x.m === on) ?? MONTHS[5];
  return (
    <article ref={ref} className={s.j} data-stage={state} aria-label="One buyer's record">
      <header className={s.head}>
        <p className={s.house}>Jordan K. · Brackwater client record</p>
        <p className={s.count}>
          First touch <b>Nov 2026</b> · closed <b>Jun 2027</b>
        </p>
      </header>
      <div className={s.months} role="group" aria-label="Month">
        {MONTHS.map((x, i) => (
          <button key={x.m} type="button" className={s.month} aria-pressed={on === x.m} onClick={() => setOn(x.m)} style={{ "--i": i } as CSSProperties}>
            <span className={s.mName}>{x.m}</span>
            <span className={s.ticks} aria-hidden="true">
              {x.touches.map((t, k) => (
                <span key={k} data-person={t.person ? "" : undefined} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <ol className={s.touches} key={on} aria-live="polite">
        {month.touches.map((t, i) => (
          <li key={t.what} style={{ "--i": i } as CSSProperties}>
            <span className={s.what}>{t.what}</span>
            <span className={s.by} data-person={t.person ? "" : undefined}>
              {t.by}
            </span>
          </li>
        ))}
      </ol>
      <p className={s.foot}>Seven months, one record, and the credit where it started.</p>
    </article>
  );
}
