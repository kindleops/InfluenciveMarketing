import type { ReactNode } from "react";
import { Opening } from "@/components/optic/Opening";
import { Crumbs, type Ground } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import type { Photograph } from "@/components/optic/stills";
import { Button } from "@/components/ui/Button";
import s from "./page.module.css";
import { inTwo, keepWhole } from "./words";

/** A title is one step smaller beside its picture when it is long, or when its last two words are: "professional services" stays on one line. */
const small = (title: string) => title.length > 40 || title.split(" ").slice(-2).join(" ").length > 19;

/*
 * The decision pages' opening: one sentence, a short paragraph and the way
 * in, beside a photograph of the page's object; then the film, in the next
 * room, on a plain ground, with the rest of a paragraph that ran long. A page whose photograph is still to come opens on
 * the film itself.
 */

export function Hero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  photo,
  film,
  business,
  ground,
  children,
  id = "hero-title",
}: {
  crumbs: { name: string; path: string }[];
  /** One sentence, no period. */
  title: string;
  lead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  photo?: Photograph;
  /** What the film shows: the heading of its room. */
  film: string;
  /** The invented business it is set at. */
  business?: string;
  /** The film's own ground after a photograph: never the one of the room that follows it. */
  ground?: Ground;
  children: ReactNode;
  id?: string;
}) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  if (photo) {
    const { first, rest } = inTwo(lead);
    return (
      <>
        <Opening
          {...photo}
          id={id}
          className={s.opening}
          title={keepWhole(title)}
          long={small(title)}
          measure={13}
          lead={first}
          trail={trail}
          href={primary.href}
          action={primary.label}
          aside={secondary}
        />
        <Film id={`${id}-film`} title={film} lead={rest} business={business} ground={ground}>
          {children}
        </Film>
      </>
    );
  }
  return (
    <section className={s.hero} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.words}`}>
        <Crumbs trail={trail} />
        <div className={s.head}>
          <h1 id={id} className={s.h1} data-length={lengthOf(title)}>
            {keepWhole(title)}
          </h1>
          <div className={s.way}>
            <p className={s.lead}>{lead}</p>
            <div className={o.actions}>
              <Button href={primary.href} size="lg" arrow>
                {primary.label}
              </Button>
              {secondary && (
                <a href={secondary.href} className={o.link}>
                  {secondary.label}
                </a>
              )}
            </div>
            <p className={`${o.fine} ${s.note}`}>{said(business)}</p>
          </div>
        </div>
      </div>
      <div className={s.scene}>{children}</div>
    </section>
  );
}

/** The film in the room after the opening, on a plain ground: what it shows, what it is, and the software itself down to the room's end. */
export function Film({ id, title, lead, business, ground = "void", children }: { id: string; title: string; lead?: string; business?: string; ground?: Ground; children: ReactNode }) {
  return (
    <section className={`${o.room} ${s.film}`} data-ground={ground} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.filmHead}`}>
        <h2 id={id} className={o.headline}>
          {keepWhole(title)}
        </h2>
        {lead && <p className={o.lede}>{lead}</p>}
        <p className={o.small}>{said(business)}</p>
      </div>
      {children}
    </section>
  );
}

/** Every film is set at an invented business, and some show real software: said once on the page, in view, here. */
const said = (business?: string) => `${business ? `${business} is invented, and so are the figures on this page.` : "The businesses and figures in this demonstration are invented."} Product names belong to their owners.`;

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
