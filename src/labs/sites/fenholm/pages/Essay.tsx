/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * An essay, set in Newsreader at a reading measure, with two drawn figures
 * placed where the text refers to them. */

import Link from "next/link";
import { Mark, Wordmark } from "../components/Wordmark";
import { ESSAY } from "../content";
import { Drawing } from "../drawing/svg";
import { BUILDINGS } from "../drawing/examples";
import { plan } from "../drawing/views";
import { to } from "../paths";
import p from "../pages.module.css";
import site from "../site.module.css";

export default function Essay() {
  const paras = ESSAY.paragraphs;
  return (
    <article className={p.essay}>
      <header className={`${site.wrap} ${p.essayHead}`}>
        <p className={p.journalMeta}>
          <span>Journal</span>
          <time dateTime={ESSAY.date}>{ESSAY.dateLabel}</time>
          <span>{ESSAY.minutes} minute read</span>
        </p>
        <h1 className={p.essayTitle}>{ESSAY.title}</h1>
        <p className={p.essayDek}>{ESSAY.dek}</p>
      </header>
      <div className={`${site.wrap} ${p.essayBody}`}>
        <div className={p.essayText}>
          {paras.slice(0, 2).map((t) => (
            <p key={t.slice(0, 24)}>{t}</p>
          ))}
        </div>
        <figure className={p.essayFigurePlan}>
          <Drawing view={plan(BUILDINGS["the-weighhouse"], 0, { annotate: false })} id="fh-essay-fig1" label="Ground floor plan of The Weighhouse: the existing brick walls are drawn in black and the new columns, stair, store, WC and doors in red" />
          <figcaption>
            <span className={p.figNo}>Fig. 1</span> The Weighhouse, workshop floor plan. The old brick walls are black; the new columns, stair, store, WC and doors are red.
          </figcaption>
        </figure>
        <div className={p.essayText}>
          {paras.slice(2, 4).map((t) => (
            <p key={t.slice(0, 24)}>{t}</p>
          ))}
        </div>
        <figure className={`${p.essayFigure} ${p.essayFigureSmall}`}>
          <div className={p.figMarks}>
            <Mark size={88} />
            <Wordmark height={26} />
          </div>
          <figcaption>
            <span className={p.figNo}>Fig. 2</span> The mark is a section marker, and the wordmark is lettered on a ten-unit grid with one pen.
          </figcaption>
        </figure>
        <div className={p.essayText}>
          {paras.slice(4).map((t) => (
            <p key={t.slice(0, 24)}>{t}</p>
          ))}
        </div>
        <footer className={p.essayFoot}>
          <p className={site.label}>Filed under drawing, practice</p>
          <Link className={site.textLink} href={to("/journal")}>
            Back to the journal
          </Link>
        </footer>
      </div>
    </article>
  );
}
