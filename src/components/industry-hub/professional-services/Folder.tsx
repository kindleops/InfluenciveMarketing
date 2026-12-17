"use client";

import { useState } from "react";
import s from "./folder.module.css";

/*
 * How the services connect, shown as what they share: one engagement
 * file, from the article that brought the client in to the first invoice.
 * Each tab holds a page one of the services wrote into it; the visitor
 * turns the tabs. Wexcombe and the client are fictional.
 */

const TABS = [
  { tab: "First visit", by: "SEO & content", title: "Read: The R&D credit for Minnesota manufacturers", body: "Found by search, read twice, then the owner filtered the people page by manufacturing and booked twenty minutes with the tax partner.", meta: "Jan 14 · from search" },
  { tab: "Proposal", by: "Branding", title: "A research credit study, 2024 to 2026", body: "The proposal in the firm\u2019s document system: the question, the approach, the people and the fee, signed by the partner who will do the work.", meta: "Jan 29 · sent" },
  { tab: "Letter", by: "Automation", title: "Engagement letter, signed", body: "Signed in the portal. Scope and fees were read from the letter, the request list and the first invoice were set up, and the kickoff went on the calendar.", meta: "Feb 2 · signed" },
  { tab: "Requests", by: "AI agent & portal", title: "Documents: 4 of 4 received", body: "The agent tracked what arrived and drafted the one reminder; the partner approved it. The 1099s came back the next morning and filed themselves.", meta: "Feb 3 to Feb 11" },
  { tab: "Fees", by: "Analytics", title: "First-year fees, traced to the article", body: "Billing joined to the first visit, so the year\u2019s report can say which pieces of writing brought in which work.", meta: "Dec 31 · year end" },
];

export function Folder() {
  const [pick, setPick] = useState(0);
  const t = TABS[pick];
  return (
    <article className={s.folder} aria-label="One engagement file, from first visit to first-year fees">
      <div className={s.tabs} role="group" aria-label="Section of the file">
        {TABS.map((x, i) => (
          <button key={x.tab} type="button" className={s.tab} aria-pressed={i === pick} onClick={() => setPick(i)}>
            {x.tab}
          </button>
        ))}
      </div>
      <div className={s.sheet}>
        <header className={s.head}>
          <p className={s.word}>Wexcombe</p>
          <p className={s.client}>Client 2041 · Research credit study</p>
        </header>
        <div key={pick} className={s.page}>
          <p className={s.by}>{t.by}</p>
          <p className={s.title}>{t.title}</p>
          <p className={s.body}>{t.body}</p>
          <p className={s.meta}>{t.meta}</p>
        </div>
      </div>
    </article>
  );
}
