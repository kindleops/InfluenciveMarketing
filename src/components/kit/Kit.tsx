import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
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
 * answers). Each group shows at most `max` links, so the section never
 * becomes a wall; put the "all of them" link last in a group and it is kept.
 */
export function OnwardGroups({ groups, max = 6 }: { groups: { label: string; links: { label: string; href: string }[] }[]; max?: number }) {
  const shown = groups.filter((g) => g.links.length > 0);
  return (
    <div className={s.groups} data-count={shown.length}>
      {shown.map((g) => {
        const links = g.links.length > max ? [...g.links.slice(0, max - 1), g.links[g.links.length - 1]] : g.links;
        return (
          <nav key={g.label} aria-label={g.label}>
            <h3 className={s.groupLabel}>{g.label}</h3>
            <ul role="list">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        );
      })}
    </div>
  );
}

/**
 * The page's one close: a line, a sentence and the way in. The site footer's
 * own statement steps aside on a page that has this (base.css).
 */
export function Close({ title, body, href, cta = "Start a project", secondary }: { title: string; body?: string; href: string; cta?: string; secondary?: { label: string; href: string } }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="">
      <div className={s.wrap}>
        <h2 id="close-title" className={s.closeTitle}>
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
