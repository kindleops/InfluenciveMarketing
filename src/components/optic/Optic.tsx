import Link from "next/link";
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import o from "./optic.module.css";

/*
 * The parts of a refined page (styles: ./optic.module.css; the reasons:
 * docs/creative-phase-iii/DIRECTION.md). Server components, no script: a
 * page's own instrument is its own work and is not here.
 *
 *   <Optic>                 the page: tokens, ground, type
 *     <Room ground="sky">   a section on one of three grounds
 *     <Scope …/>            what the work covers, as a ruled list
 *     <Questions …/>        the questions, native disclosure
 *     <Onward …/>           every internal link the page owes, set quietly
 *     <Close …/>            the last word, under the signature sky
 */

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/** The page. Everything inside reads its tokens from here. */
export function Optic({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cx(o.page, className)} style={style}>
      {children}
    </div>
  );
}

export type Ground = "void" | "porcelain" | "sky";

type RoomProps = {
  as?: ElementType;
  /** void: near-black, quiet. porcelain: daylight. sky: the signature light, once or twice a page. */
  ground?: Ground;
  /** Less air above and below. */
  tight?: boolean;
  /** No padding: the content composes its own edges. */
  bleed?: boolean;
  children: ReactNode;
} & HTMLAttributes<HTMLElement>;

/** A section on its own ground. Neighbours never share one. */
export function Room({ as: Tag = "section", ground = "void", tight, bleed, className, children, ...rest }: RoomProps) {
  return (
    <Tag className={cx(o.room, className)} data-ground={ground} data-tight={tight ? "" : undefined} data-bleed={bleed ? "" : undefined} {...rest}>
      {children}
    </Tag>
  );
}

/** The signature sky, behind a room's content. `sun` is where the warm light sits, 0–100 across. */
export function Sky({ sun, className }: { sun?: number; className?: string }) {
  return <div className={cx(o.sky, className)} style={sun != null ? ({ "--sun": `${sun}%` } as CSSProperties) : undefined} aria-hidden="true" />;
}

/**
 * Where this page sits: the pages above it, as links. The page itself is
 * named by its title, so here it is named only to assistive technology.
 */
export function Crumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className={o.crumbs}>
      <ol role="list">
        {trail.map((t, i) => (
          <li key={t.path}>
            {i < trail.length - 1 ? (
              <Link href={t.path}>{t.name}</Link>
            ) : (
              <span className="sr-only" aria-current="page">
                {t.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type Area = { title: string; text: string };

/** What the work covers: the areas in large type, a sentence to each. Anything after the list reads as its last word. */
export function Scope({ title = "What the work covers", areas, children }: { title?: string; areas: Area[]; children?: ReactNode }) {
  return (
    <div className={o.wrap}>
      <h2 id="scope-title" className={o.small}>
        {title}
      </h2>
      <ul className={o.ledger} role="list">
        {areas.map((a) => (
          <li key={a.title}>
            <h3 className={o.headline}>{a.title}</h3>
            <p className={o.body}>{a.text}</p>
          </li>
        ))}
      </ul>
      {children && <div className={o.after}>{children}</div>}
    </div>
  );
}

const Plus = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true">
    <path d="M7 1.5v11M1.5 7h11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** The page's questions. Every answer is in the HTML; the browser does the opening. */
export function Questions({ title = "Questions", faqs, children }: { title?: string; faqs: { q: string; a: string }[]; children?: ReactNode }) {
  return (
    <div className={cx(o.wrap, o.grid)}>
      <div className={o.asksTitle}>
        <h2 id="faq-title" className={o.headline}>
          {title}
        </h2>
        {children}
      </div>
      <div className={o.asks}>
        {faqs.map((f, i) => (
          <details key={f.q} className={o.ask} open={i === 0}>
            <summary>
              {f.q}
              <Plus />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export type LinkGroup = { label: string; links: { label: string; href: string }[] };

/** Where to go next: the internal links, in columns, without decoration. */
export function Onward({ id = "more", title = "Keep reading", groups }: { id?: string; title?: string; groups: LinkGroup[] }) {
  const shown = groups.filter((g) => g.links.length > 0);
  return (
    <div className={o.wrap}>
      <h2 id={`${id}-title`} className={o.title} style={{ marginBottom: "clamp(1.75rem, 1.2rem + 1.6vw, 3rem)" }}>
        {title}
      </h2>
      <div className={o.onward}>
        {shown.map((g) => (
          <nav key={g.label} aria-label={`${title}: ${g.label}`}>
            <h3>{g.label}</h3>
            <ul role="list">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </div>
  );
}

/** The last word: one line, one action, and the sky it all happens under. */
export function Close({ title, lead, href, action = "Start a project", sun, children }: { title: string; lead?: string; href: string; action?: string; sun?: number; children?: ReactNode }) {
  return (
    <Room ground="sky" className={o.close} aria-labelledby="close-title" data-page-close="">
      <Sky sun={sun} />
      <div className={o.wrap}>
        <h2 id="close-title" className={o.display} style={{ maxWidth: "13ch" }}>
          {title}
        </h2>
        {lead && <p className={o.lede}>{lead}</p>}
        <div className={o.actions}>
          <Button href={href} size="lg" arrow>
            {action}
          </Button>
          {children}
        </div>
      </div>
    </Room>
  );
}
