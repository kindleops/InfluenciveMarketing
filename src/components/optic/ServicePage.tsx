import type { ReactNode } from "react";
import { Close, Onward, Optic, Questions, Room, type Ground } from "./Optic";
import { ServiceLd, serviceLinks } from "./service";

/*
 * What every service page shares, and nothing else: its structured data, the
 * questions, the links it owes the rest of the site and the last screen. The
 * opening and the rooms between belong to the page.
 *
 * From the registry entry, word for word: the Service, BreadcrumbList and
 * FAQPage JSON-LD (title and description are set by the route), the FAQs, the
 * industry pages, our own work, related pages and answers, and the
 * /start?need= path.
 */
type Props = {
  slug: string;
  /** The way in: an <Opening>, or the page's own first screen. */
  opening: ReactNode;
  /** The page's own rooms, in order. */
  children: ReactNode;
  /** The ground of the questions: never the one above them. */
  asks?: Ground;
  /** Where its buttons go, when not to the usual address (service.tsx, startHref). */
  start?: string;
  /** Reading this page keeps beyond its registry entry. */
  reading?: { label: string; href: string }[];
  close: { title: string; lead?: string; sun?: number; object?: ReactNode; className?: string; action?: string; children?: ReactNode };
  className?: string;
};

export function ServicePage({ slug, opening, children, asks = "void", start, reading, close, className }: Props) {
  const { p, start: usual, groups } = serviceLinks(slug, reading);
  return (
    <>
      <ServiceLd slug={slug} />
      <Optic className={className}>
        {opening}
        {children}
        <Room id="faq" ground={asks} aria-labelledby="faq-title">
          <Questions faqs={p.faqs} />
        </Room>
        <Room id="more" tight aria-labelledby="more-title" style={asks === "void" ? { paddingTop: 0 } : undefined}>
          <Onward groups={groups} />
        </Room>
        <Close {...close} href={start ?? usual} />
      </Optic>
    </>
  );
}
