import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Backdrop, GlowFrame } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import s from "./page.module.css";

/*
 * The decision pages' hero: the trail as the one quiet line above the
 * headline, the headline in two tones, one sentence, the way in, and the
 * page's demonstration under them at the container's width. On a phone the
 * demonstration's top is in the first screen.
 */

export function Hero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  children,
  id = "hero-title",
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  children: ReactNode;
  id?: string;
}) {
  return (
    <section className={s.hero} aria-labelledby={id}>
      <Backdrop />
      <div className={s.heroWrap}>
        <div className={s.heroHead}>
          <nav
            aria-label="Breadcrumb"
            className={`${s.crumbs} ${pm.rise}`}
            style={d(0)}
          >
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.path}>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page">{c.name}</span>
                  ) : (
                    <Link href={c.path}>{c.name}</Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1
            id={id}
            className={s.h1}
            data-long={title[0].length + title[1].length > 58 ? "" : undefined}
          >
            <span className={`${s.line} ${pm.rise} ${pm.ink}`} style={d(1)}>
              {keepWhole(title[0])}
            </span>{" "}
            <span className={`${pm.rise} ${pm.inkTone}`} style={d(2)}>
              {title[1]}
            </span>
          </h1>
        </div>
        <div className={`${s.heroAside} ${pm.rise}`} style={d(3)}>
          <p className={s.lead}>{lead}</p>
          <div className={s.actions}>
            <Button href={primary.href} arrow>
              {primary.label}
            </Button>
            {secondary && (
              <a href={secondary.href} className={s.textLink}>
                {secondary.label}
              </a>
            )}
          </div>
        </div>
        <div className={`${s.product} ${pm.rise}`} style={d(4)}>
          <GlowFrame>{children}</GlowFrame>
        </div>
      </div>
    </section>
  );
}

/** Stagger step for the premium rise. */
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/** Keeps hyphenated words (multi-location) from breaking at the hyphen; the text is unchanged. */
function keepWhole(t: string): ReactNode {
  return t.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={s.whole}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** The first sentence of a passage, for a lead that must stay short. */
export function firstSentence(t: string) {
  const m = t.match(/^.+?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}
