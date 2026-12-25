import type { ReactNode } from "react";
import { Page } from "@/components/kit/Kit";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { ServicePage } from "@/components/optic/ServicePage";
import { serviceTrail, startHref } from "@/components/optic/service";

/*
 * What the agent, custom AI, web app and workflow pages share: the film
 * (#demo) on the first screen, then the page's own instrument and its own
 * account of the work (children), and the lower page every service has
 * (optic/ServicePage).
 */
type Props = {
  slug: string;
  /** One sentence, no period. */
  h1: string;
  lead: string;
  aside: { label: string; href: string };
  demo: ReactNode;
  close: { title: string; lead: string };
  children: ReactNode;
};

export function Shell({ slug, h1, lead, aside, demo, close, children }: Props) {
  return (
    <ServicePage
      slug={slug}
      close={close}
      opening={
        <FilmOpening title={h1} lead={lead} aside={aside} href={startHref(slug)} trail={serviceTrail(slug)}>
          {demo}
        </FilmOpening>
      }
    >
      <Page>{children}</Page>
    </ServicePage>
  );
}
