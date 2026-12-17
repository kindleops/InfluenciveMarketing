import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import s from "./kit.module.css";

/*
 * The company pages' shared frame, at the benchmarks' scale
 * (docs/creative/VISUAL-SYSTEM.md): the hero (headline in two tones, the
 * way in, the page's own demonstration under it), a section head, and the
 * close. Each page brings its own demonstration and its own lower run; the
 * questions console and the onward index come from the SEO benchmark
 * (components/bench/seo/Lower), unchanged.
 */

type Action = { label: string; href: string };

export function Hero({
  id,
  label,
  title,
  lead,
  primary,
  secondary,
  children,
  light = "silver",
  wide = false,
  crumbs,
}: {
  id: string;
  label?: string;
  /** The trail above the headline, ending at this page; replaces the label. */
  crumbs?: { name: string; path: string }[];
  title: [string, string];
  lead: ReactNode;
  primary?: Action;
  secondary?: Action;
  children?: ReactNode;
  light?: string;
  /** The demonstration runs to the edge of a wider frame. */
  wide?: boolean;
}) {
  return (
    <section className={s.hero} aria-labelledby={id} data-light={light}>
      <div className={s.heroWrap}>
        <div className={s.heroHead}>
          {crumbs ? (
            <nav aria-label="Breadcrumb" className={s.label}>
              <ol className={s.crumbs}>
                <li>
                  <Link href="/">Home</Link>
                </li>
                {crumbs.map((c, i) => (
                  <li key={c.path}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>
                ))}
              </ol>
            </nav>
          ) : (
            label && <p className={s.label}>{label}</p>
          )}
          <h1 id={id} className={s.h1}>
            {title[0]} <span>{title[1]}</span>
          </h1>
        </div>
        <div className={s.heroSide}>
          <p className={s.heroLead}>{lead}</p>
          {(primary || secondary) && (
            <div className={s.actions}>
              {primary && (
                <Button href={primary.href} arrow>
                  {primary.label}
                </Button>
              )}
              {secondary && (
                <TextLink href={secondary.href} className={s.textLink}>
                  {secondary.label}
                </TextLink>
              )}
            </div>
          )}
        </div>
        {children && (
          <div className={s.product} data-wide={wide || undefined}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

function TextLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return href.startsWith("#") ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** A section's head: the title in two tones, one line beside it. */
export function Head({ id, title, lead, side = false }: { id: string; title: [string, string] | string; lead?: ReactNode; side?: boolean }) {
  return (
    <header className={s.head} data-side={side || undefined}>
      <h2 id={id} className={s.h2}>
        {typeof title === "string" ? (
          title
        ) : (
          <>
            {title[0]} <span>{title[1]}</span>
          </>
        )}
      </h2>
      {lead && <p className={s.lead}>{lead}</p>}
    </header>
  );
}

/** A section on the dark ground, at the system's rhythm. */
export function Band({ id, children, light, at, paper, tight, label }: { id?: string; children: ReactNode; light?: string; at?: "left" | "right"; paper?: boolean; tight?: boolean; label?: string }) {
  return (
    <section id={id} className={s.band} data-light={light} data-light-at={at} data-paper={paper || undefined} data-tight={tight || undefined} aria-labelledby={label}>
      <div className={s.wrap}>{children}</div>
    </section>
  );
}

/** The page's one close: what it has been asking, and the way in. */
export function Close({ title, lead, primary, secondary }: { title: string; lead: string; primary: Action; secondary?: Action }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="" data-light="cobalt" data-light-at="right">
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div>
          <h2 id="close-title" className={s.closeTitle}>
            {title}
          </h2>
          <p className={s.closeLead}>{lead}</p>
        </div>
        <div className={s.closeActions}>
          <Button href={primary.href} size="lg" arrow>
            {primary.label}
          </Button>
          {secondary && (
            <TextLink href={secondary.href} className={s.textLink}>
              {secondary.label}
            </TextLink>
          )}
        </div>
      </div>
    </section>
  );
}
