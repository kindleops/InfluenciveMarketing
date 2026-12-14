/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The home hero: headline, introduction and an exploded axonometric of
 * Four Yards that settles into place. CSS motion only; drawn in full from
 * the first frame; at rest under reduced motion. The brand kit renders this
 * same component in its "website hero" application. */

import Link from "next/link";
import { PROJECTS } from "../content";
import { Drawing } from "../drawing/svg";
import { BUILDINGS } from "../drawing/examples";
import { axo } from "../drawing/views";
import { to } from "../paths";
import h from "../home.module.css";
import site from "../site.module.css";

/** `titleAs="p"` when the hero is shown inside another page (the brand kit). */
export function Hero({ idPrefix = "fw", titleAs = "h1" }: { idPrefix?: string; titleAs?: "h1" | "p" }) {
  const Title = titleAs;
  const p1 = PROJECTS[0];
  const b1 = BUILDINGS[p1.slug];
  return (
      <section className={h.hero} aria-labelledby={`${idPrefix}-home-title`}>
        <div className={h.heroText}>
          <p className={site.label}>Fenwright · Architects</p>
          <Title id={`${idPrefix}-home-title`} className={`${site.h1} ${h.heroTitle}`}>
            Drawn to be built.
          </Title>
          <p className={`${site.lead} ${h.heroLead}`}>
            We design houses, rooms for learning and new lives for old buildings, and we draw each one as an instruction to the person who will build it.
          </p>
          <div className={h.heroActions}>
            <Link className={site.button} href={to("/projects")}>
              See the projects <span className={site.arrow} aria-hidden="true" />
            </Link>
            <Link className={site.textLink} href={to("/practice")}>
              How we work
            </Link>
          </div>
        </div>
        <figure className={h.heroFigure}>
          <div className={h.heroDrawing}>
            <Drawing view={axo(b1, { gap: 13 })} id={`${idPrefix}-hero`} motion="assemble" explodeFrom={30} label="Four Yards: an exploded axonometric drawing of four gabled terrace houses, showing the ground slab, the walls of each floor and the four roofs lifted apart" />
          </div>
          <figcaption className={h.heroCaption}>
            <span>
              <strong>{p1.name}</strong> · Exploded axonometric
            </span>
            <span>Project {p1.no} · Not to scale · Example project</span>
          </figcaption>
        </figure>
      </section>
  );
}
