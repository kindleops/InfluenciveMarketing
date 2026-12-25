import type { ReactNode } from "react";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { ServicePage } from "@/components/optic/ServicePage";
import { startHref } from "@/components/optic/service";
import { photograph } from "@/components/optic/stills";
import { Scene } from "./Scene";
import { Scope, type Area } from "./Scope";

/*
 * The pages of paid media and local SEO. One order of rooms, a definition per
 * page, a different product in every part of it:
 *
 *   - the opening: the headline and the way in, then the page's film, the
 *     client's real tools with the work happening in them;
 *   - the page's large instrument, the width and the height of the screen;
 *   - a working tool on the visitor's own numbers, on porcelain;
 *   - the photograph of the discipline, once it is taken;
 *   - what the work covers, with the tools each area runs in, and who it is
 *     not for;
 *   - the questions, the onward links and the close.
 *
 * From the registry entry: title, description and canonical; the Service,
 * BreadcrumbList and FAQPage JSON-LD; the FAQs; the industry pages, related
 * pages and answers; /start?need=. The trail is in the BreadcrumbList markup
 * only, as on the other pages that open on a film.
 */

export type GrowthDef = {
  slug: string;
  /** One sentence. Two parts only where a line has to break. */
  title: string | [string, string];
  lead: string;
  film: ReactNode;
  /** The in-page link beside "Start a project", to the tool. */
  toolLink: string;
  /** The page's large instrument, between the film and the tool. */
  feature: ReactNode;
  tool: { title: string; lead: string; note: string; node: ReactNode };
  scene: { still: string; title: string; lead: string };
  scope: { title: string; lead: string; areas: Area[]; set: "beside" | "pairs" };
  notFor: ReactNode[];
  close: { title: string; lead: string };
};

const PARTNER = { label: "How to choose the right partner", href: "/guides/how-to-choose-a-marketing-agency" };

export function GrowthPage({ def }: { def: GrowthDef }) {
  const start = startHref(def.slug, true);
  const photo = photograph(def.scene.still);
  return (
    <ServicePage
      slug={def.slug}
      start={start}
      reading={[PARTNER]}
      close={def.close}
      // Without the picture the grounds change places, so no two neighbors share one.
      asks={photo ? "void" : "porcelain"}
      opening={
        <FilmOpening edges title={def.title} lead={def.lead} aside={{ label: def.toolLink, href: "#tool" }} href={start}>
          {def.film}
        </FilmOpening>
      }
    >
      {def.feature}

      <Room ground="porcelain" tight id="tool" aria-labelledby="tool-title">
        <div className={o.wrap}>
          <h2 id="tool-title" className={o.headline}>
            {def.tool.title}
          </h2>
          <p className={o.lede} style={{ marginTop: "1.25rem", maxWidth: "31em" }}>
            {def.tool.lead} {def.tool.note}
          </p>
          {def.tool.node}
        </div>
      </Room>

      <Scene photo={photo} id="scene-title" title={def.scene.title} lead={def.scene.lead} />

      <Scope ground={photo ? "porcelain" : "void"} title={def.scope.title} lead={def.scope.lead} areas={def.scope.areas} notFor={def.notFor} set={def.scope.set} />
    </ServicePage>
  );
}
