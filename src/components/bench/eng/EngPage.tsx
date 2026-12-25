import type { ReactNode } from "react";
import { Opening } from "@/components/optic/Opening";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";
import type { Photograph } from "@/components/optic/stills";
import s from "./engpage.module.css";

/*
 * An engineering service: its photographed object, then the working product
 * from one edge of the screen to the other, then the page's own rooms, and
 * the lower page every service has (ServicePage).
 */
type Props = {
  slug: string;
  /** One sentence, no period. */
  h1: string;
  lead: string;
  aside: { label: string; href: string };
  still: Photograph & { place?: "middle" | "low" | "high"; measure?: number; note?: ReactNode; over?: ReactNode };
  /** The heading over the film, and one sentence on what happens in it. */
  watch: { title: string; lead: string };
  /** The film. It keeps its #demo anchor. */
  demo: ReactNode;
  close: { title: string; lead?: string; sun?: number; object?: ReactNode; className?: string; action?: string; children?: ReactNode };
  asks?: "void" | "porcelain";
  className?: string;
  children: ReactNode;
};

export function EngPage({ slug, h1, lead, aside, still, watch, demo, children, ...page }: Props) {
  return (
    <ServicePage slug={slug} {...page} opening={<Opening title={h1} lead={lead} aside={aside} href={startHref(slug)} trail={serviceTrail(slug)} {...still} id="page-title" />}>
      <Room ground={still.light === "night" ? "porcelain" : "void"} className={s.watch} aria-labelledby="watch-title">
        <div className={`${o.wrap} ${s.words}`}>
          <h2 id="watch-title" className={o.headline}>
            {watch.title}
          </h2>
          <p className={o.lede}>{watch.lead}</p>
        </div>
        {demo}
      </Room>
      {children}
    </ServicePage>
  );
}
