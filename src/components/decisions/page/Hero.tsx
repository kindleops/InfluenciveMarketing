import type { ReactNode } from "react";
import { Opening } from "@/components/optic/Opening";
import { Crumbs, type Ground } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import type { Photograph } from "@/components/optic/stills";
import { Button } from "@/components/ui/Button";
import s from "./page.module.css";
import { keepWhole } from "./words";

/*
 * The decision pages' opening: one sentence, a short paragraph and the way
 * in, beside a photograph of the page's object; then the film, in the next
 * room, on a plain ground. A page whose photograph is still to come opens on
 * the film itself, standing in the evening sky.
 */

export function Hero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  photo,
  film,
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
  /** The film's own ground after a photograph: never the one of the room that follows it. */
  ground?: Ground;
  children: ReactNode;
  id?: string;
}) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  if (photo)
    return (
      <>
        <Opening
          {...photo}
          id={id}
          className={s.opening}
          title={keepWhole(title)}
          long={title.length > 40}
          measure={13}
          lead={lead}
          trail={trail}
          href={primary.href}
          action={primary.label}
          aside={secondary}
        />
        <Film id={`${id}-film`} title={film} ground={ground}>
          {children}
        </Film>
      </>
    );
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
          </div>
        </div>
      </div>
      <Scene>{children}</Scene>
    </section>
  );
}

/** The film in the room after the opening, on a plain ground: what it shows, what it is, and the software itself down to the room's end. */
export function Film({ id, title, ground = "void", children }: { id: string; title: string; ground?: Ground; children: ReactNode }) {
  return (
    <section className={`${o.room} ${s.film}`} data-ground={ground} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.filmHead}`}>
        <h2 id={id} className={o.headline}>
          {keepWhole(title)}
        </h2>
        <p className={`${o.fine} ${s.filmNote}`}>{NOTE}</p>
      </div>
      {children}
    </section>
  );
}

/* Every film is set at an invented business, and some show real software: said once, in view, at each. */
const NOTE = "Example business, simulated data. Products named are illustrative; no integration, partnership or endorsement is implied.";

/** The sky, the film standing in it, and the line that says what it is. */
function Scene({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={s.scene}>
        <div className={s.sky} aria-hidden="true" />
        {children}
      </div>
      <div className={s.shore}>
        <p className={`${o.wrap} ${s.note}`}>{NOTE}</p>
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
