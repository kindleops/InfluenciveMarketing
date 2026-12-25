import type { ReactNode } from "react";
import { FilmOpening } from "./FilmOpening";
import { Opening } from "./Opening";
import { ServicePage } from "./ServicePage";
import { Watch } from "./Watch";
import { serviceTrail, startHref } from "./service";

/*
 * A service whose way in is a photographed object: the object, then the
 * working product in a room of its own, then the page's own rooms, and the
 * lower page every service has (ServicePage). Until its photograph is there a
 * page opens with the film itself.
 */
type Props = {
  slug: string;
  /** One sentence, no period. */
  h1: string;
  lead: string;
  aside: { label: string; href: string };
  still?: { id: string; alt: string; light: "night" | "morning"; place?: "middle" | "low" | "high"; measure?: number; note?: ReactNode; over?: ReactNode };
  /** The heading over the film, once the photograph has taken the first screen. */
  watch: { title: string; lead?: string; run?: "left" | "right" | "both" };
  /** The film. It keeps its #demo anchor. */
  demo: ReactNode;
  close: { title: string; lead?: string; sun?: number; object?: ReactNode; className?: string; action?: string; children?: ReactNode };
  asks?: "void" | "porcelain";
  reading?: { label: string; href: string }[];
  className?: string;
  children: ReactNode;
};

export function DisciplinePage({ slug, h1, lead, aside, still, watch, demo, children, ...page }: Props) {
  const way = { title: h1, lead, aside, href: startHref(slug), trail: serviceTrail(slug) };
  return (
    <ServicePage slug={slug} {...page} opening={still ? <Opening {...way} {...still} still={still.id} id="page-title" /> : <FilmOpening {...way}>{demo}</FilmOpening>}>
      {still && (
        <Watch {...watch} ground={still.light === "night" ? "porcelain" : "void"}>
          {demo}
        </Watch>
      )}
      {children}
    </ServicePage>
  );
}
