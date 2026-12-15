/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Projects: a drawing register (an ordered list, read as a table on wide
 * screens), then the three ground floors at one scale, so their sizes can be
 * compared honestly. */

import Link from "next/link";
import { PROJECTS } from "../content";
import { Drawing } from "../drawing/svg";
import { BUILDINGS } from "../drawing/examples";
import { footprint, grossArea } from "../drawing/measure";
import { elevation, plan } from "../drawing/views";
import { to } from "../paths";
import p from "../pages.module.css";
import site from "../site.module.css";

export default function Projects() {
  const extents = PROJECTS.map((pr) => {
    const f = footprint(BUILDINGS[pr.slug], true);
    return f.x[1] - f.x[0];
  });
  return (
    <>
      <header className={`${site.wrap} ${p.pageHead}`}>
        <p className={site.label}>Drawing register · {PROJECTS.length} projects</p>
        <h1 className={site.h1}>Projects</h1>
        <p className={site.lead}>Three projects, each drawn in full from a single model: plans, a section, an elevation and an axonometric. All three are fictional examples, unbuilt.</p>
      </header>

      <section className={`${site.wrap} ${p.register}`} aria-label="Drawing register">
        <div className={p.registerHead} aria-hidden="true">
          <span>No.</span>
          <span>Project</span>
          <span>Type</span>
          <span>Area</span>
          <span>Status</span>
          <span>South elevation</span>
        </div>
        <ol className={p.registerList}>
          {PROJECTS.map((pr) => {
            const b = BUILDINGS[pr.slug];
            return (
              <li key={pr.slug} className={p.registerRow}>
                <span className={p.regNo}>{pr.no}</span>
                <div className={p.regName}>
                  <h2 className={site.h3}>
                    <Link href={to(`/projects/${pr.slug}`)} className={p.regLink}>
                      {pr.name}
                    </Link>
                  </h2>
                  <p>{pr.line}</p>
                </div>
                <dl className={p.regFacts}>
                  <div>
                    <dt>Type</dt>
                    <dd>{pr.type}</dd>
                  </div>
                  <div>
                    <dt>Area</dt>
                    <dd>{grossArea(b)} m²</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{pr.status}</dd>
                  </div>
                </dl>
                <div className={p.regThumb} aria-hidden="true">
                  <Drawing view={elevation(b, { annotate: false })} id={`fh-reg-${pr.slug}`} label={`${pr.name}, south elevation`} />
                </div>
              </li>
            );
          })}
        </ol>
        <p className={site.exampleData}>Example data · areas computed from the drawings</p>
      </section>

      <section className={`${site.wrap} ${p.oneScale}`} aria-labelledby="fh-one-scale">
        <div className={p.oneScaleHead}>
          <h2 id="fh-one-scale" className={site.h2}>
            At one scale
          </h2>
          <p className={site.muted}>The three ground floors drawn at the same scale, north up, so the sizes compare truthfully.</p>
        </div>
        <div className={p.oneScaleRow}>
          {PROJECTS.map((pr, i) => (
            <figure key={pr.slug} style={{ flexGrow: extents[i] }} className={p.oneScaleItem}>
              <Link href={to(`/projects/${pr.slug}`)} aria-label={`${pr.name}, ground floor`} className={p.oneScaleLink}>
                <Drawing view={plan(BUILDINGS[pr.slug], 0, { annotate: false })} id={`fh-scale-${pr.slug}`} label={`${pr.name}, ground floor plan`} />
              </Link>
              <figcaption>
                <span className={p.oneScaleNo}>{pr.no}</span> {pr.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
