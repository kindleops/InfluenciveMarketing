import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Backdrop, PointerLight } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { curly, heading } from "./typeset";
import s from "./reading.module.css";

/* The shared parts of every reading page. Server components. */

export function ReadingPage({ children }: { children: ReactNode }) {
  // The premium card light: any [data-spot] card on the page is lit under the pointer.
  return <PointerLight className={s.page}>{children}</PointerLight>;
}

/**
 * The visible trail. On an article or an answer it ends at the page above,
 * because the headline just below is the page's name. The BreadcrumbList
 * markup is the page's own, and complete.
 */
export function Crumbs({ trail }: { trail: { name: string; path?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={s.crumbs}>
        {trail.map((t) =>
          t.path ? (
            <li key={t.name}>
              <Link href={t.path}>{t.name}</Link>
            </li>
          ) : (
            <li key={t.name}>
              <span aria-current="page">{t.name}</span>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

/**
 * The opener: trail, the topic or level when there is one, the h1, a dek, a meta line, and the
 * page's figure beside them (below them on a phone).
 */
export function Masthead({
  trail,
  kicker,
  title,
  titleSize,
  dek,
  meta,
  actions,
  figure,
  children,
  id = "page-title",
}: {
  trail: { name: string; path?: string }[];
  kicker?: ReactNode[];
  title: ReactNode;
  titleSize?: "long";
  dek?: ReactNode;
  meta?: ReactNode[];
  actions?: ReactNode;
  figure?: ReactNode;
  /** Anything that must follow the h1 directly (an answer's first paragraph). */
  children?: ReactNode;
  id?: string;
}) {
  return (
    <header className={s.mast}>
      {/* The premium backdrop; its light sits behind the figure when there is one. */}
      <div className={s.mastLight}>
        <Backdrop lightLeft={figure ? "74%" : "30%"} lightTop="46%" strength={0.55} />
      </div>
      <div className={s.wrap}>
        <Crumbs trail={trail} />
        <div className={s.mastGrid} data-solo={figure ? undefined : ""}>
          <div className={s.mastText}>
            {kicker && kicker.length > 0 && (
              <p className={s.kicker}>
                {kicker.map((k, i) => (
                  <span key={i}>{k}</span>
                ))}
              </p>
            )}
            <h1 id={id} className={`${s.h1} ${pm.rise}`} data-size={titleSize}>
              {typeof title === "string" ? heading(title) : title}
            </h1>
            {children}
            {dek && (
              <p className={`${s.dek} ${pm.rise}`} style={{ "--d": 1 } as CSSProperties}>
                {typeof dek === "string" ? curly(dek) : dek}
              </p>
            )}
            {meta && meta.length > 0 && (
              <p className={s.meta}>
                {meta.map((m, i) => (
                  <span key={i}>{m}</span>
                ))}
              </p>
            )}
            {actions && <div className={s.actions}>{actions}</div>}
          </div>
          {figure && <div className={s.mastFig}>{figure}</div>}
        </div>
      </div>
    </header>
  );
}

/** The paper sheet: an optional margin column (contents) and the text column. */
export function Sheet({ side, children, id, label }: { side?: ReactNode; children: ReactNode; id?: string; label?: string }) {
  return (
    <section className={s.sheet} id={id} aria-label={label} data-sheet="">
      <div className={`${s.wrap} ${s.sheetGrid}`} data-no-toc={side ? undefined : ""}>
        {side && <div className={s.sheetSide}>{side}</div>}
        <div className={s.sheetMain}>{children}</div>
      </div>
    </section>
  );
}

/** A band on the dark ground: a heading column and its content. */
export function Band({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section className={s.band} id={id} aria-labelledby={`${id}-title`}>
      <div className={`${s.wrap} ${s.bandGrid}`}>
        <div>
          <h2 id={`${id}-title`} className={s.h2}>
            {heading(title)}
          </h2>
          {lead && <p className={s.bandLead}>{curly(lead)}</p>}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}

/** The page's one close. The footer's own statement steps aside for it. */
export function ReadingClose({ title, lead, href = "/start", cta = "Start a project" }: { title: string; lead: string; href?: string; cta?: string }) {
  return (
    <section className={s.close} aria-labelledby="close-title" data-page-close="">
      <div className={`${s.wrap} ${s.closeGrid}`}>
        <div>
          <h2 id="close-title" className={s.closeTitle}>
            {heading(title)}
          </h2>
          <p className={s.closeLead}>{curly(lead)}</p>
        </div>
        <Button href={href} size="lg" arrow>
          {cta}
        </Button>
      </div>
    </section>
  );
}

export { s as readingStyles };
