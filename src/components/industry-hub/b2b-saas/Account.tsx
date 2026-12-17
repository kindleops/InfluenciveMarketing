"use client";

import { useState } from "react";
import s from "./account.module.css";

/*
 * How the services connect, shown as what they share: one account, from a
 * first search to its renewal. The line is the number of Pemberline stores
 * on Trellicor; each mark is a moment one of the services made, and the
 * visitor can step through them. Pemberline, Trellicor and the figures are
 * fictional working data.
 */

type Mark = { date: string; x: number; stores: number; what: string; by: string };
const MARKS: Mark[] = [
  { date: "Mar 3", x: 0.02, stores: 0, what: "Searched for grocery maintenance software; the AI answer cited the grocery page.", by: "SEO" },
  { date: "Mar 9", x: 0.05, stores: 0, what: "Booked a demo on the site and reached the Midwest rep in under a minute.", by: "Website & automation" },
  { date: "Mar 18", x: 0.1, stores: 40, what: "Started a trial; the assistant imported 40 stores and 1,309 assets.", by: "AI agent" },
  { date: "Mar 24", x: 0.15, stores: 40, what: "Store managers invited after the day-five email.", by: "Email" },
  { date: "Apr 15", x: 0.2, stores: 40, what: "Signed for 40 stores.", by: "Sales" },
  { date: "Sep 8", x: 0.56, stores: 62, what: "Added 22 stores after reading the summer field report.", by: "Content" },
  { date: "Apr 15, 2028", x: 0.96, stores: 62, what: "Renewed for all 62 stores, with the whole path on one record.", by: "Analytics" },
];

const W = 600;
const H = 150;
const y = (n: number) => H - 16 - (n / 70) * (H - 36);
const X = (x: number) => 12 + x * (W - 24);

export function Account() {
  const [pick, setPick] = useState(MARKS.length - 1);
  const p = MARKS[pick];
  // A step line: stores change only when a contract or trial does.
  let d = `M${X(0)} ${y(0)}`;
  let last = 0;
  for (const mk of MARKS) {
    if (mk.stores !== last) {
      d += ` H${X(mk.x)} V${y(mk.stores)}`;
      last = mk.stores;
    }
  }
  d += ` H${X(1)}`;

  return (
    <article className={s.sheet} aria-label="One Pemberline Foods account, from first visit to renewal">
      <header className={s.head}>
        <p className={s.word}>Pemberline Foods</p>
        <p className={s.meta}>Grocery · 62 stores · Ohio and Indiana · Account owner Elena Park</p>
      </header>

      <div className={s.chart}>
        <p className={s.axis}>Stores on Trellicor: {p.stores}</p>
        <svg viewBox={`0 0 ${W} ${H}`} className={s.svg} aria-hidden="true">
          {[0, 40, 62].map((n) => (
            <path key={n} d={`M${X(0)} ${y(n)} H${X(1)}`} className={s.grid} />
          ))}
          <path d={d} className={s.line} />
          {MARKS.map((mk, i) => (
            <circle key={mk.date} cx={X(mk.x)} cy={y(mk.stores)} r={i === pick ? 7 : 4.5} className={i === pick ? s.dotOn : s.dot} />
          ))}
        </svg>
        <p className={s.years} aria-hidden="true">
          <span>Mar 2027</span>
          <span>Apr 2028</span>
        </p>
      </div>

      <div className={s.marks} role="group" aria-label="Moments on the account">
        {MARKS.map((mk, i) => (
          <button key={mk.date} type="button" className={s.mark} aria-pressed={i === pick} onClick={() => setPick(i)}>
            {mk.date}
          </button>
        ))}
      </div>

      <p key={pick} className={s.detail} aria-live="polite">
        <span className={s.by}>{p.by}</span>
        <span>{p.what}</span>
      </p>
    </article>
  );
}
