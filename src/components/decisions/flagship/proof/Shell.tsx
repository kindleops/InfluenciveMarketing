import type { ReactNode } from "react";
import { Mark } from "@/components/growth/Mark";
import type { Area } from "@/components/growth/Scope";
import { Page } from "@/components/kit/Kit";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { ServicePage } from "@/components/optic/ServicePage";
import { startHref } from "@/components/optic/service";
import s from "./shell.module.css";

/*
 * What the conversion, email and analytics pages share: the film on the first
 * screen, then the page's own instrument and its own account of the work
 * (children), and the lower page every service has (optic/ServicePage).
 */
type Props = {
  slug: string;
  /** One sentence, no period. */
  title: string | readonly string[];
  lead: string;
  film: ReactNode;
  toolLink: string;
  close: { title: string; lead: string };
  children: ReactNode;
};

const PARTNER = [{ label: "How to choose the right partner", href: "/guides/how-to-choose-a-marketing-agency" }];

export function Shell({ slug, title, lead, film, toolLink, close, children }: Props) {
  const start = startHref(slug, true);
  return (
    <ServicePage
      slug={slug}
      start={start}
      reading={PARTNER}
      close={close}
      opening={
        <FilmOpening title={title} lead={lead} aside={{ label: toolLink, href: "#tool" }} href={start}>
          {film}
        </FilmOpening>
      }
    >
      <Page>{children}</Page>
    </ServicePage>
  );
}

/** The products an area of the work runs in, by mark and name. */
export function Tools({ area }: { area: Area }) {
  return (
    <span className={s.tools}>
      {area.tools.map((t) => (
        <span key={t.name}>
          <Mark name={t.mark} size={15} label={t.name} />
          <span>{t.name}</span>
        </span>
      ))}
    </span>
  );
}
