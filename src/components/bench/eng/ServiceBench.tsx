import type { ReactNode } from "react";
import { Page } from "@/components/kit/Kit";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";
import { Scope, type Area } from "./Scope";
import l from "./lower.module.css";

/*
 * A service page made from a definition: the film on the first screen, one
 * art-directed section of the page's own, what the work covers on one sheet
 * with who it is not for, and the lower page every service has
 * (optic/ServicePage). The demo keeps the #demo anchor the consultant links to.
 */

export type BenchSpec = {
  slug: string;
  /** One sentence, no period. */
  h1: string;
  lead: string;
  /** The second way in, beside Start a project: an anchor on the page. */
  aside: { label: string; href: string };
  demo: ReactNode;
  /** The page's own section between the hero and the scope. */
  feature: ReactNode;
  scope: { lead: string; areas: Area[]; ground?: "paper" | "cool" };
  /** Who it is not for: three lines, any with a link onward. */
  notFor: ReactNode[];
  close: { title: string; lead: string };
  /** The hero's light (a lighting.css temperature). */
  light?: "silver" | "cobalt" | "violet" | "cyan" | "ivory";
};

export function ServiceBench({ spec }: { spec: BenchSpec }) {
  return (
    <ServicePage
      slug={spec.slug}
      close={spec.close}
      opening={
        <FilmOpening title={spec.h1} lead={spec.lead} aside={spec.aside} href={startHref(spec.slug)} trail={serviceTrail(spec.slug)}>
          {spec.demo}
        </FilmOpening>
      }
    >
      <Page>
        {spec.feature}

        <section className={l.scope} id="scope" aria-labelledby="scope-title" data-light="silver" data-light-at="left">
          <div className={l.wrap}>
            <div className={l.scopeHead}>
              <h2 id="scope-title" className={l.title}>
                What the work covers
              </h2>
              <p className={l.scopeLead}>{spec.scope.lead}</p>
            </div>
            <Scope areas={spec.scope.areas} ground={spec.scope.ground} />
            <div className={l.fit}>
              <h3 className={l.fitTitle}>Not the right fit if you want</h3>
              <ul className={l.fitList} role="list">
                {spec.notFor.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Page>
    </ServicePage>
  );
}
