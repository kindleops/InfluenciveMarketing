import type { ReactNode } from "react";
import { Page } from "@/components/kit/Kit";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { ServicePage } from "@/components/optic/ServicePage";
import { startHref } from "@/components/optic/service";
import { Scope, type Area } from "./Scope";
import s from "./page.module.css";

/*
 * The growth service pages (paid media, local SEO, CRO, marketing
 * analytics, email), built to the SEO benchmark's standard
 * (docs/creative/VISUAL-SYSTEM.md, PHASE-II-DIRECTIVE §L and §M). One
 * shape, a definition per page, a different product in every part of it:
 *
 *   - the hero: the headline and the way in, then the page's film, the
 *     client's real tools with the work happening in them;
 *   - the page's own instrument, a working tool on the visitor's numbers;
 *   - what the work covers, on one sheet, with the tools each area runs
 *     in, and who it is not for;
 *   - the questions as a searchable console, the onward index, the close.
 *
 * From the registry entry, as the shared template had them: title,
 * description and canonical; the Service, BreadcrumbList and FAQPage
 * JSON-LD; the FAQs; the industry pages, related pages and answers;
 * /start?need=. The trail is in the BreadcrumbList markup only, as on the
 * other benchmark pages.
 */

export type GrowthDef = {
  slug: string;
  /** The two-tone headline: white, then gray. */
  /** One sentence, no period. Two parts only where a line has to break. */
  title: string | [string, string];
  lead: string;
  film: ReactNode;
  /** The in-page link beside "Start a project", to the instrument. */
  toolLink: string;
  /** A second, larger instrument of its own, between the film and the tool. */
  feature?: ReactNode;
  /** "wide": the question above the instrument, which takes the full width. */
  tool: { title: string; lead: string; note?: string; node: ReactNode; layout?: "wide" };
  /**
   * Each page lays its sheet out its own way: "cards" a grid led by the
   * platforms, "split" the heading and the fit list beside a list, "pipeline"
   * the stages in order from left to right, "spine" the areas either side of
   * one line, as a flow is drawn; the default is the benchmark's table.
   */
  scope: { title: string; lead: string; areas: Area[]; layout?: "cards" | "split" | "pipeline" | "spine" };
  notFor: ReactNode[];
  close: { title: string; lead: string };
  /** Extra onward reading, kept from the page this replaces. */
  reading?: { label: string; href: string }[];
};

const PARTNER = { label: "How to choose the right partner", href: "/guides/how-to-choose-a-marketing-agency" };

export function GrowthPage({ def }: { def: GrowthDef }) {
  const start = startHref(def.slug, true);
  return (
    <ServicePage
      slug={def.slug}
      start={start}
      reading={[...(def.reading ?? []), PARTNER]}
      close={def.close}
      opening={
        <FilmOpening title={def.title} lead={def.lead} aside={{ label: def.toolLink, href: "#tool" }} href={start}>
          {def.film}
        </FilmOpening>
      }
    >
      <Page>
        {def.feature}

        <section className={s.toolSection} data-layout={def.tool.layout} id="tool" aria-labelledby="tool-title" data-light="cobalt" data-light-at="right">
          <div className={s.toolWrap}>
            <div className={s.toolCopy}>
              <h2 id="tool-title" className={s.h2}>
                {def.tool.title}
              </h2>
              <p className={s.lead}>{def.tool.lead}</p>
              {def.tool.note && <p className={s.note}>{def.tool.note}</p>}
            </div>
            {def.tool.node}
          </div>
        </section>

        <section className={s.scope} data-layout={def.scope.layout} id="scope" aria-labelledby="scope-title" data-light="silver" data-light-at="left">
          <div className={s.wrap}>
            <div className={s.scopeHead}>
              <h2 id="scope-title" className={s.h2}>
                {def.scope.title}
              </h2>
              <p className={s.scopeLead}>{def.scope.lead}</p>
            </div>
            <Scope areas={def.scope.areas} />
            <div className={s.fit}>
              <h3 className={s.fitTitle}>Not the right fit if you want</h3>
              <ul className={s.fitList} role="list">
                {def.notFor.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </Page>
    </ServicePage>
  );
}
