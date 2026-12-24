import type { ReactNode } from "react";
import { Crumbs } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import type { Hour } from "../material/direction";
import s from "./page.module.css";

/*
 * The decision pages' opening: the page's words, then its film. The words
 * stand together (headline, deck, paragraph, the way in) on the dark; under
 * them the sky begins, and the software stands in it at the page's full
 * width, its foot on the horizon. Only the software, the trade it shows and
 * the hour of the sky differ from page to page.
 */

export function Hero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  children,
  id = "hero-title",
  hour = "dusk",
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  children: ReactNode;
  id?: string;
  /** The hour of the sky behind the film (../material/direction.ts). */
  hour?: Hour;
}) {
  // A title whose first part is a sentence of its own has a deck under it;
  // one that runs on is one headline.
  const whole = /[.?!]$/.test(title[0].trim());
  const letters = whole ? title[0].length : title[0].length + title[1].length + 1;
  return (
    <section className={s.hero} aria-labelledby={id} data-hour={hour}>
      <div className={`${o.wrap} ${s.words}`}>
        <Crumbs trail={[{ name: "Home", path: "/" }, ...crumbs]} />
        <div className={s.head}>
          <h1 id={id} className={s.h1} data-length={letters <= 26 ? "short" : letters <= 44 ? "mid" : "long"}>
            <span className={s.line}>{keepWhole(title[0])}</span> <span className={whole ? s.deck : s.line}>{title[1]}</span>
          </h1>
          <div className={s.way}>
            <p className={s.lead}>{lead}</p>
            <div className={o.actions}>
              <Button href={primary.href} arrow>
                {primary.label}
              </Button>
              {secondary && (
                <a href={secondary.href} className={o.link}>
                  {secondary.label}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={s.scene}>
        <div className={s.sky} aria-hidden="true" />
        {children}
      </div>
      {/* Every film is set at an invented business, and some show real software: said once, in view, under each. */}
      <div className={s.shore}>
        <p className={`${o.wrap} ${s.note}`}>
          Example business, simulated data. Products named are illustrative; no integration, partnership or endorsement is implied.
        </p>
      </div>
    </section>
  );
}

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

/** A phrase that stays on one line, in any heading. */
export function Whole({ children }: { children: ReactNode }) {
  return <span className={s.whole}>{children}</span>;
}

/** The first sentence of a passage, to set apart from the rest of it (Editorial). */
export function firstSentence(t: string) {
  const m = t.match(/^.+?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}
