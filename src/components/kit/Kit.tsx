import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { LinkGroup } from "./LinkGroup";
import s from "./kit.module.css";

/*
 * The benchmark page kit (docs/creative/VISUAL-SYSTEM.md): the few shared
 * parts of a service or industry page. The hero and its product
 * demonstration are each page's own work and are not here.
 *
 * Server components, no client JavaScript: the FAQ is native <details>.
 */

/** Wraps a page's sections and sets the system's scale and rhythm. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={[s.page, className].filter(Boolean).join(" ")}>{children}</div>;
}

/** A section with an optional heading and one optional line under it. */
export function Section({
  id,
  title,
  lead,
  paper = false,
  children,
}: {
  id: string;
  title?: string;
  lead?: string;
  /** Sets this section on the warm paper ground. One per page at most. */
  paper?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={s.section} data-paper={paper ? "" : undefined} aria-labelledby={title ? `${id}-title` : undefined} id={id}>
      <div className={s.wrap}>
        {title && (
          <header className={s.head}>
            <h2 id={`${id}-title`} className={s.h2}>
              {title}
            </h2>
            {lead && <p className={s.lead}>{lead}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

/** What the visitor gets: short typographic columns divided by hairlines. */
export function Outcomes({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className={s.outcomes} role="list" data-count={items.length}>
      {items.map((it) => (
        <li key={it.title}>
          <h3 className={s.h3}>{it.title}</h3>
          <p>{it.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** How an engagement runs: at most four steps, one line each. */
export function Steps({ items }: { items: { when: string; title: string; body: string }[] }) {
  return (
    <ol className={s.steps}>
      {items.map((it) => (
        <li key={it.title}>
          <span className={s.when}>{it.when}</span>
          <h3 className={s.h3}>{it.title}</h3>
          <p>{it.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** Questions as native disclosure rows. The answers stay in the document. */
export function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className={s.faq}>
      {faqs.map((f) => (
        <details key={f.q} className={s.q}>
          <summary>
            <span>{f.q}</span>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** A quiet list of onward links. */
export function Onward({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className={s.onward} role="list">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href}>
            {l.label}
            <span aria-hidden="true"> →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Onward links in labelled groups (for example by industry, related,
 * answers): a compact index, not a section of its own weight. Every link
 * given is rendered: these are the page's internal links, and the page
 * decides how many to pass. On a phone each group opens on request.
 */
export function OnwardGroups({ groups }: { groups: { label: string; links: { label: string; href: string }[] }[] }) {
  const shown = groups.filter((g) => g.links.length > 0);
  return (
    <div className={s.groups} data-count={shown.length}>
      {shown.map((g) => (
        <LinkGroup key={g.label} label={g.label} links={g.links} />
      ))}
    </div>
  );
}

/**
 * The page's one close: a line, a sentence and the way in. The site footer's
 * own statement steps aside on a page that has this (SiteFooter.module.css).
 */
export function Close({ title, body, href, cta = "Start a project", secondary }: { title: string; body?: string; href: string; cta?: string; secondary?: { label: string; href: string } }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="">
      <CloseLight />
      <div className={s.wrap}>
        <h2 id="close-title" className={`${s.closeTitle} ${pm.ink}`}>
          {title}
        </h2>
        {body && <p className={s.lead}>{body}</p>}
        <div className={s.closeActions}>
          <Button href={href} size="lg" arrow>
            {cta}
          </Button>
          {secondary && (
            <Link href={secondary.href} className={s.textLink}>
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/** The single disclosure for a page's fictional example. */
export function Disclosure({ children }: { children: ReactNode }) {
  return <p className={s.disclosure}>{children}</p>;
}

/**
 * The premium light of a page's close (founder direction, 17 Dec 2026): a
 * fine grid fading up from the bottom, a horizon of brand light rising from
 * the section's lower edge and a lit hairline across its top. Decorative and
 * static; it sits behind the content of any section that is positioned
 * (Close, and the service pages' own closes). Reduced motion changes nothing:
 * there is no motion.
 */
export function CloseLight() {
  return (
    <div aria-hidden="true" className={s.closeLight}>
      <span className={s.closeEdge} />
      <span className={s.closeRim} />
    </div>
  );
}

/** The premium rise's stagger step (premium.module.css .rise reads --d). */
export const rise = (n: number) => ({ "--d": n }) as CSSProperties;

/** The words of a page's h1: one sentence in one ink, no period. Two parts only where a line has to break. */
export function Headline({ text }: { text: string | readonly string[] }) {
  return [text].flat().map((part, i) => (
    <Fragment key={part}>
      {i > 0 && " "}
      <span className={`${pm.rise} ${pm.ink}`} style={rise(i)}>
        {part}
      </span>
    </Fragment>
  ));
}
