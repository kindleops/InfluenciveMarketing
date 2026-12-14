/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Home. One governing idea: the practice is shown by its drawings. The hero
 * is an exploded axonometric that settles into place (CSS only; everything
 * is drawn from the first frame, and under reduced motion it is simply at
 * rest), then the same project's elevation carried from drawing to street
 * as you scroll, then a section you can move, then three projects composed
 * three different ways. */

import Link from "next/link";
import { Built } from "../components/Built";
import { Hero } from "../components/Hero";
import { SectionCut } from "../components/SectionCut";
import { ESSAY, PRINCIPLES, PROJECTS } from "../content";
import { Drawing } from "../drawing/svg";
import { BUILDINGS } from "../drawing/examples";
import { grossArea } from "../drawing/measure";
import { axo, elevation, section } from "../drawing/views";
import { to } from "../paths";
import h from "../home.module.css";
import site from "../site.module.css";

export default function Home() {
  const [p1, p2, p3] = PROJECTS;
  const b1 = BUILDINGS[p1.slug];
  const b2 = BUILDINGS[p2.slug];
  const b3 = BUILDINGS[p3.slug];
  return (
    <>
      <Hero />

      <Built building={p1.slug} />

      <section className={`${site.wrap} ${h.cutSection}`} aria-labelledby="fw-cut-title">
        <div className={h.cutIntro}>
          <p className={site.label}>One model, every drawing</p>
          <h2 id="fw-cut-title" className={site.h2}>
            Move the cut
          </h2>
          <p className={site.lead}>
            Every drawing of a Fenwright project is cut from a single model. Slide section line A–A along {p2.name}: what the line cuts is drawn solid, what lies beyond is drawn in fine line, and the new gallery is red.
          </p>
        </div>
        <SectionCut building={p2.slug} />
      </section>

      <section className={`${site.wrap} ${h.work}`} aria-labelledby="fw-work-title">
        <div className={h.workHead}>
          <h2 id="fw-work-title" className={site.h2}>
            Three projects
          </h2>
          <Link className={site.textLink} href={to("/projects")}>
            The drawing register <span className={site.arrow} aria-hidden="true" />
          </Link>
        </div>

        <article className={h.workOne} aria-labelledby="fw-w1">
          <Link href={to(`/projects/${p1.slug}`)} className={h.workFigure} aria-hidden="true" tabIndex={-1}>
            <Drawing view={elevation(b1)} id="fw-home-e1" label={`${p1.name}, south elevation`} />
          </Link>
          <div className={h.workMeta}>
            <p className={site.label}>
              {p1.no} · {p1.type}
            </p>
            <h3 id="fw-w1" className={site.h3}>
              <Link href={to(`/projects/${p1.slug}`)}>{p1.name}</Link>
            </h3>
            <p className={h.workLine}>{p1.line}</p>
            <p className={h.workFacts}>
              {grossArea(b1)} m² gross internal area · {b1.levels.length} storeys · South elevation, 1:100
            </p>
          </div>
        </article>

        <article className={h.workTwo} aria-labelledby="fw-w2">
          <Link href={to(`/projects/${p2.slug}`)} className={h.workFigure} aria-hidden="true" tabIndex={-1}>
            <Drawing view={axo(b2, { gap: 11 })} id="fw-home-a2" label={`${p2.name}, exploded axonometric: the old brick shed in black and grey, the new gallery, columns, stair and store in red`} />
          </Link>
          <div className={h.workMeta}>
            <p className={site.label}>
              {p2.no} · {p2.type}
            </p>
            <h3 id="fw-w2" className={site.h3}>
              <Link href={to(`/projects/${p2.slug}`)}>{p2.name}</Link>
            </h3>
            <p className={h.workLine}>{p2.line}</p>
            <p className={h.workFacts}>
              {grossArea(b2)} m² · New work in red · Exploded axonometric
            </p>
          </div>
        </article>

        <article className={h.workThree} aria-labelledby="fw-w3">
          <div className={h.workMeta}>
            <p className={site.label}>
              {p3.no} · {p3.type}
            </p>
            <h3 id="fw-w3" className={site.h3}>
              <Link href={to(`/projects/${p3.slug}`)}>{p3.name}</Link>
            </h3>
            <p className={h.workLine}>{p3.line}</p>
            <p className={h.workFacts}>
              {grossArea(b3)} m² · {b3.grid.x.length - 1} bays of 3.6 m · Section A–A, 1:100
            </p>
          </div>
          <Link href={to(`/projects/${p3.slug}`)} className={h.workFigure} aria-hidden="true" tabIndex={-1}>
            <Drawing view={section(b3)} id="fw-home-s3" label={`${p3.name}, section through the eight bays and the saw-tooth roof`} />
          </Link>
        </article>
      </section>

      <section className={`${site.wrap} ${h.notes}`} aria-labelledby="fw-notes-title">
        <div className={h.notesHead}>
          <p className={site.label}>General notes</p>
          <h2 id="fw-notes-title" className={site.h2}>
            How a drawing becomes a building
          </h2>
          <Link className={site.textLink} href={to("/practice")}>
            The practice <span className={site.arrow} aria-hidden="true" />
          </Link>
        </div>
        <ol className={h.notesList}>
          {PRINCIPLES.slice(0, 3).map((n, i) => (
            <li key={n.title}>
              <span className={h.noteNo} aria-hidden="true">
                {i + 1}
              </span>
              <h3 className={h.noteTitle}>{n.title}</h3>
              <p>{n.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={h.journal} aria-labelledby="fw-journal-title">
        <div className={`${site.wrap} ${h.journalInner}`}>
          <p className={h.journalLabel}>
            Journal · <time dateTime={ESSAY.date}>{ESSAY.dateLabel}</time> · {ESSAY.minutes} minute read
          </p>
          <h2 id="fw-journal-title" className={h.journalTitle}>
            <Link href={to(`/journal/${ESSAY.slug}`)}>{ESSAY.title}</Link>
          </h2>
          <p className={h.journalDek}>{ESSAY.dek}</p>
          <div className={h.redLine} aria-hidden="true">
            <span />
          </div>
          <Link className={h.journalLink} href={to(`/journal/${ESSAY.slug}`)}>
            Read the essay <span className={site.arrow} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
