"use client";

import { useState, type CSSProperties } from "react";
import { useEntry } from "../shared-b/useEntry";
import s from "./claims.module.css";

/*
 * How the services connect for a fintech: one library of approved claims
 * that every service writes from. Each claim carries its review status and
 * where it is in use; the ads, the site, the emails and the app listing all
 * draw on the same lines, so a claim is reviewed once and changed in one
 * place. The visitor filters by channel. Sign-off belongs to the
 * company's own compliance team; the library keeps the record. Ledgerwick
 * is fictional.
 */

type Channel = "Ads" | "Website" | "Email" | "App store" | "Agent";
const CHANNELS: (Channel | "All")[] = ["All", "Ads", "Website", "Email", "App store", "Agent"];

const CLAIMS: { text: string; status: "Approved" | "In review" | "Changes asked"; note: string; used: Channel[] }[] = [
  { text: "No monthly fee.", status: "Approved", note: "Tue, Apr 6 · K. Brandt", used: ["Ads", "Website", "Email", "App store"] },
  { text: "Pay your crew by ACH for free.", status: "Approved", note: "Tue, Apr 6 · K. Brandt", used: ["Ads", "Website"] },
  { text: "Every fee is listed on one page.", status: "Approved", note: "Fri, Mar 26 · K. Brandt", used: ["Website", "Email", "Agent"] },
  { text: "Held payments are checked by a person before release.", status: "Approved", note: "Mon, Mar 15 · L. Ortiz", used: ["Agent", "Website"] },
  { text: "Open an account in ten minutes.", status: "In review", note: "Needs the median time from the product", used: ["Ads"] },
  { text: "The safest way to pay contractors.", status: "Changes asked", note: "Not supportable as written", used: [] },
];

export function Claims() {
  const [ref, state] = useEntry<HTMLElement>();
  const [ch, setCh] = useState<Channel | "All">("All");
  return (
    <article ref={ref} className={s.lib} data-stage={state} aria-label="The approved claims library">
      <header className={s.head}>
        <p className={s.house}>Ledgerwick · Claims library</p>
        <p className={s.count}>
          <b>4</b> approved · <b>1</b> in review · <b>1</b> sent back
        </p>
      </header>
      <div className={s.filters} role="group" aria-label="Where a claim is used">
        {CHANNELS.map((c) => (
          <button key={c} type="button" className={s.filter} aria-pressed={ch === c} onClick={() => setCh(c)}>
            {c}
          </button>
        ))}
      </div>
      <ol className={s.rows}>
        {CLAIMS.map((c, i) => (
          <li key={c.text} className={s.row} style={{ "--i": i } as CSSProperties} data-dim={ch !== "All" && !c.used.includes(ch) ? "" : undefined} data-status={c.status}>
            <span className={s.text}>&ldquo;{c.text}&rdquo;</span>
            <span className={s.status}>
              <b>{c.status}</b>
              <small>{c.note}</small>
            </span>
            <span className={s.used}>
              {c.used.length ? c.used.map((u) => <span key={u}>{u}</span>) : <em>Not in use</em>}
            </span>
          </li>
        ))}
      </ol>
      <p className={s.foot}>Reviewed once. Used everywhere it&rsquo;s true.</p>
    </article>
  );
}
