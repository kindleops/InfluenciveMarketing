import type { ReactNode } from "react";
import { Opening } from "@/components/optic/Opening";
import { Crumbs } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import type { Photograph } from "@/components/optic/stills";
import { Button } from "@/components/ui/Button";
import s from "./page.module.css";
import { keepWhole, sentence } from "./words";

/*
 * The decision pages' opening: the page's words, then its film. The words
 * stand together (headline, deck, paragraph, the way in) on the dark; under
 * them the sky begins, and the software stands in it at the page's full
 * width, its foot on the horizon. Only the software, the trade it shows and
 * the hour of the sky differ from page to page.
 *
 * A page with a photograph of its trade opens on that instead, and the film
 * has the next room to itself, under the second part of the title.
 */

export function Hero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  photo,
  film: filmTitle,
  children,
  id = "hero-title",
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  photo?: Photograph;
  /** What the film shows, for a title that is one sentence and leaves it no name. */
  film?: string;
  children: ReactNode;
  id?: string;
}) {
  // A title whose first part is a sentence of its own has a deck under it;
  // one that runs on is one headline.
  const whole = /[.?!]$/.test(title[0].trim());
  const named = whole ? title[1] : filmTitle;
  if (photo && named)
    return (
      <>
        <Opening
          {...photo}
          id={id}
          className={s.opening}
          title={whole ? sentence(title[0]) : <>{keepWhole(title[0])} {sentence(title[1])}</>}
          measure={13}
          lead={lead}
          trail={[{ name: "Home", path: "/" }, ...crumbs]}
          href={primary.href}
          action={primary.label}
          aside={secondary}
        />
        <Film id={`${id}-film`} title={named}>
          {children}
        </Film>
      </>
    );
  return (
    <section className={s.hero} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.words}`}>
        <Crumbs trail={[{ name: "Home", path: "/" }, ...crumbs]} />
        <div className={s.head}>
          <h1 id={id} className={s.h1} data-length={lengthOf(whole ? title[0] : title.join(" "))}>
            <span className={s.line}>{whole ? sentence(title[0]) : keepWhole(title[0])}</span> <span className={whole ? s.deck : s.line}>{sentence(title[1])}</span>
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
      <Scene>{children}</Scene>
    </section>
  );
}

/** The film in the room after the opening, under a heading of its own. */
export function Film({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className={`${s.hero} ${s.film}`} aria-labelledby={id}>
      <div className={o.wrap}>
        <h2 id={id} className={o.headline}>
          {sentence(title)}
        </h2>
      </div>
      <Scene>{children}</Scene>
    </section>
  );
}

/** The sky, the film standing in it, and the line that says what it is. */
function Scene({ children }: { children: ReactNode }) {
  return (
    <>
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
    </>
  );
}

/**
 * How long a headline is, measured by the wider of its two lines when it is
 * set in two as evenly as its words allow. The size follows from it, so a
 * headline stays at two lines on a desk and the film starts at one height.
 */
function lengthOf(t: string): "short" | "mid" | "long" {
  if (t.length <= 26) return "short";
  const words = t.split(" ");
  const widest = Math.min(...words.slice(1).map((_, i) => Math.max(words.slice(0, i + 1).join(" ").length, words.slice(i + 1).join(" ").length)));
  return widest <= 23 ? "mid" : "long";
}
