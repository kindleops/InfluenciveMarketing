/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Journal index. One essay so far, set large rather than padded out with
 * placeholders. */

import Link from "next/link";
import { ESSAY } from "../content";
import { to } from "../paths";
import p from "../pages.module.css";
import site from "../site.module.css";

export default function Journal() {
  return (
    <>
      <header className={`${site.wrap} ${p.pageHead}`}>
        <p className={site.label}>Journal · 1 essay</p>
        <h1 className={site.h1}>Journal</h1>
        <p className={site.lead}>Occasional writing about drawing, building and keeping buildings in use.</p>
      </header>
      <section className={`${site.wrap} ${p.journalList}`} aria-label="Essays">
        <article className={p.journalEntry}>
          <p className={p.journalMeta}>
            <time dateTime={ESSAY.date}>{ESSAY.dateLabel}</time>
            <span>{ESSAY.minutes} minute read</span>
            <span>Essay 01</span>
          </p>
          <h2 className={p.journalTitle}>
            <Link href={to(`/journal/${ESSAY.slug}`)}>{ESSAY.title}</Link>
          </h2>
          <p className={p.journalDek}>{ESSAY.dek}</p>
          <p className={`${site.serif} ${p.journalExcerpt}`}>{ESSAY.paragraphs[0]}</p>
          <Link className={site.textLink} href={to(`/journal/${ESSAY.slug}`)} aria-label={`Read the essay: ${ESSAY.title}`}>
            Read the essay <span className={site.arrow} aria-hidden="true" />
          </Link>
        </article>
      </section>
    </>
  );
}
