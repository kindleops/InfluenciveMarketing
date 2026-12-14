"use client";

import { useState } from "react";
import s from "./home.module.css";

/* The straight answers, as a disclosure list. One opens at a time; the
   answer is in the HTML from the start, so search engines and readers
   without script get it too. */
export function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className={s.faq} role="list">
      {faqs.map((f, i) => (
        <li key={f.q} data-open={open === i || undefined}>
          <h3>
            <button type="button" aria-expanded={open === i} aria-controls={`faq-a-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{f.q}</span>
              <i aria-hidden="true" />
            </button>
          </h3>
          <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className={s.faqA} hidden={open !== i}>
            <p>{f.a}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
