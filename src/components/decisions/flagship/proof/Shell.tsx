import type { ReactNode } from "react";
import { FilmOpening } from "@/components/optic/FilmOpening";
import type { Ground } from "@/components/optic/Optic";
import { ServicePage } from "@/components/optic/ServicePage";
import { startHref } from "@/components/optic/service";
import { photograph } from "@/components/optic/stills";

/*
 * What the conversion, email and analytics pages share: the film and the
 * page's photograph on the first screen, then the page's own rooms (children),
 * and the lower page every
 * service has (optic/ServicePage).
 */

/** One part of the work: what it is for, what it includes, and the products it is done in. */
export type Area = { title: string; text: string; items: string[]; tools: string[] };

export type Definition = {
  slug: string;
  /** One sentence, no period, two lines at 1440. */
  title: string;
  lead: string;
  film: ReactNode;
  /** The photograph beside the film (optic/series.ts), and which part of it stays in view there. */
  photo: string;
  at?: string;
  /** The link beside "Start a project", to the instrument. */
  toolLink: string;
  areas: Area[];
  notFor: ReactNode[];
  close: { title: string; lead: string };
};

const PARTNER = [{ label: "How to choose the right partner", href: "/guides/how-to-choose-a-marketing-agency" }];

export function Shell({ of, asks, children }: { of: Definition; /** The ground of the questions: never the one above them. */ asks?: Ground; children: ReactNode }) {
  const start = startHref(of.slug, true);
  return (
    <ServicePage
      slug={of.slug}
      start={start}
      reading={PARTNER}
      close={of.close}
      asks={asks}
      opening={
        <FilmOpening edges photo={photograph(of.photo)} at={of.at} title={of.title} lead={of.lead} aside={{ label: of.toolLink, href: "#tool" }} href={start}>
          {of.film}
        </FilmOpening>
      }
    >
      {children}
    </ServicePage>
  );
}

/** "Device QA" keeps its capitals inside a sentence, "Event tracking" does not. */
const inside = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);

/** What an area includes, as one line of a sentence. */
export const list = (items: string[]) => items.map((t, i) => (i ? inside(t) : t)).join(", ");
