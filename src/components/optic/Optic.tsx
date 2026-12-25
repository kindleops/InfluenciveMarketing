import Link from "next/link";
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Fold } from "./Fold";
import { Plus } from "./Plus";
import { AreaButton, More } from "./Reveal";
import { Spacing } from "./Spacing";
import o from "./optic.module.css";

/*
 * The parts of a refined page (styles: ./optic.module.css; the reasons:
 * docs/creative-phase-iii/DIRECTION.md). Server components, no script: a
 * page's own instrument is its own work and is not here.
 *
 *   <Optic>                 the page: tokens, ground, type
 *     <Room ground="sky">   a section on one of three grounds
 *     <Scope …/>            what the work covers, in one of three settings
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
      <Spacing />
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

export type Area = { title: string; text: ReactNode };

/** The areas themselves: name and text. On a phone each is one line that opens, the first of them open. */
export function Areas({ areas }: { areas: Area[] }) {
  return (
    <ul className={o.areas} role="list">
      {areas.map((a, i) => (
        <li key={a.title} data-open={i ? undefined : ""}>
          <h3 className={o.title}>{a.title}</h3>
          <AreaButton title={a.title} open={!i} />
          <p className={o.body}>{a.text}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * What the work covers: one heading, the areas, a sentence to each. `set` is
 * how it is laid out, so two services never look like one template. Anything
 * after the list reads as its last word.
 */
export function Scope({ title = "What the work covers", areas, set = "table", children }: { title?: string; areas: Area[]; set?: "table" | "beside" | "pairs"; children?: ReactNode }) {
  return (
    <div className={cx(o.wrap, o.scope)} data-set={set}>
      <h2 id="scope-title" className={cx(o.headline, o.scopeHead)}>
        {title}
      </h2>
      <Areas areas={areas} />
      {children && <div className={o.last}>{children}</div>}
    </div>
  );
}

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

/** As many links as fill about two lines; a single one is never left behind. */
const lines = (links: LinkGroup["links"]) => {
  let n = 0;
  for (let sum = 0; n < links.length; n++) if ((sum += links[n].label.length + 4) > 118 && n) break;
  return links.length - n < 2 ? links.length : n;
};

/** Where to go next: a line or two of links to a group, set to be read, the rest of them one press away. On a phone all of it waits behind the heading. */
export function Onward({ id = "more", title = "Keep reading", groups }: { id?: string; title?: string; groups: LinkGroup[] }) {
  const shown = groups.filter((g) => g.links.length > 0);
  return (
    <div className={o.wrap}>
      <Fold id={id} title={title} className={cx(o.title, o.onwardTitle)} bare>
        <div className={o.onward}>
          {shown.map((g) => {
            const n = lines(g.links);
            return (
              <nav key={g.label} aria-label={`${title}: ${g.label}`}>
                <h3>{g.label}</h3>
                <ul role="list">
                  {g.links.map((l, i) => (
                    <li key={l.href} data-rest={i < n ? undefined : ""}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                  {n < g.links.length && <More count={g.links.length - n} of={g.label} />}
                </ul>
              </nav>
            );
          })}
        </div>
      </Fold>
    </div>
  );
}

type CloseProps = { title: string; lead?: string; href: string; action?: string; sun?: number; object?: ReactNode; className?: string; children?: ReactNode };

/**
 * The last word: one line and one action. `object` is the page's own, back
 * once more under the signature sky. A page without one ends in half the
 * height, on a horizon: at night, or at daybreak where the page was shot in
 * the morning.
 */
export function Close({ title, lead, href, action = "Start a project", sun, object, className, children }: CloseProps) {
  return (
    <Room ground="sky" className={cx(o.close, className)} aria-labelledby="close-title" data-page-close="" data-quiet={object ? undefined : ""}>
      <Sky sun={sun} />
      {object}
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
