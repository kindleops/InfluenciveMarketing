"use client";

import { useState, type CSSProperties } from "react";
import { useEntry } from "../shared-b/useEntry";
import s from "./record.module.css";

/*
 * How the services connect for a franchise system: one master record per
 * location that every service reads from. Change it once (here, closing a
 * pool for a holiday) and the website, the listings, the ads, the agent
 * and the emails all carry the change. The visitor makes the change.
 * Halcyra Swim School is fictional.
 */

const DEST = [
  { where: "Location page", what: "Hours and banner" },
  { where: "Google Business Profile", what: "Special hours" },
  { where: "Apple Maps and Bing", what: "Special hours" },
  { where: "Local ads", what: "Paused for the day" },
  { where: "Front desk agent", what: "Answers with the closure" },
  { where: "Family emails", what: "Local news block" },
];

export function LocationRecord() {
  const [ref, state] = useEntry<HTMLElement>();
  const [closed, setClosed] = useState(false);
  return (
    <article ref={ref} className={s.rec} data-stage={state} data-closed={closed ? "" : undefined} aria-label="A location's master record">
      <header className={s.head}>
        <p className={s.house}>Halcyra South Lamar · master record</p>
        <p className={s.count} aria-live="polite">
          {closed ? (
            <>
              <b>All six updated</b> 9:14 am
            </>
          ) : (
            <>
              Read by <b>6</b> destinations
            </>
          )}
        </p>
      </header>
      <div className={s.grid}>
        <dl className={s.fields}>
          <div>
            <dt>Address</dt>
            <dd>S Lamar Blvd, Austin, TX</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>Mon to Fri 3 to 8 pm · Sat and Sun 8 am to 2 pm</dd>
          </div>
          <div>
            <dt>Mon, May 25</dt>
            <dd className={s.holiday}>{closed ? "Closed for Memorial Day" : "Regular hours"}</dd>
          </div>
          <div>
            <dt>Water</dt>
            <dd>90°F</dd>
          </div>
        </dl>
        <button type="button" className={s.btn} aria-pressed={closed} onClick={() => setClosed((c) => !c)}>
          Close Mon, May 25 for Memorial Day
        </button>
      </div>
      <ol className={s.dest}>
        {DEST.map((d, i) => (
          <li key={d.where} style={{ "--i": i } as CSSProperties}>
            <span className={s.where}>{d.where}</span>
            <span className={s.what}>{d.what}</span>
          </li>
        ))}
      </ol>
      <p className={s.foot}>Changed once. True everywhere a family looks.</p>
    </article>
  );
}
