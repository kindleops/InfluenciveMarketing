import type { CSSProperties } from "react";
import type { LocationPage } from "@/content/commercial/types";
import { Room } from "../Optic";
import o from "../optic.module.css";
import type { City } from "./cities";
import { places } from "./fit";
import { Rest } from "../industry/Rest";
import { Follow } from "./Follow";
import { Later } from "./Later";
import e from "./essay.module.css";
import { heading, set, whole } from "./words";

/*
 * The market as reading, beside the land it is about: the day sheet, printed
 * on the page's own paper and running off its edge. It holds still while the
 * essay and its notes go by, and the places a paragraph names are marked on
 * it as that paragraph is read (Follow.tsx). Without script, and on a phone,
 * the places the text names simply stand in full ink.
 */

type Props = {
  slug: string;
  city?: City;
  heart: string;
  title: string;
  standfirst: string;
  paragraphs: string[];
  notesTitle: string;
  notes: LocationPage["landscape"];
};

/** "Fort Mill, SC" is Fort Mill in a sentence, "I-285, the Perimeter" the Perimeter. */
const spoken = (name: string) => (/^I-/.test(name) ? name.split(/, the | \/ /) : [name.replace(/, [A-Z]{2}$/, "").replace(/^The /, "")]);
const says = (text: string, name: string) => spoken(name).some((n) => new RegExp(`\\b${n.replace(/[.]/g, "\\.")}\\b`).test(text));

export function Essay({ slug, city, heart, title, standfirst, paragraphs, notesTitle, notes }: Props) {
  const text = [standfirst, ...paragraphs, ...notes.map((n) => `${n.title}. ${n.detail}`)];
  const land = city ? places(city.day, city.road, heart, (name) => text.some((t) => says(t, name))) : [];
  /* What each passage names, as positions in the list. */
  const names = (t: string) => land.flatMap((p, i) => (says(t, p.name) ? [i] : [])).join(" ") || undefined;
  const at = (kind: string, ext: string) => `/optic/cities/${slug}/${kind}.${ext}`;
  return (
    <Room ground="porcelain" id="market" aria-labelledby="market-title" className={e.market}>
      <div className={`${o.wrap} ${e.columns}`}>
        <div className={e.essay}>
          <h2 id="market-title" className={o.headline}>
            {heading(title)}
          </h2>
          {standfirst && (
            <p className={e.first} data-names={names(standfirst)}>
              {set(standfirst)}
            </p>
          )}
          <p data-names={names(paragraphs[0])}>{set(paragraphs[0])}</p>
          <Rest flat>
            {paragraphs.slice(1).map((p) => (
              <p key={p} data-names={names(p)}>
                {set(p)}
              </p>
            ))}
          </Rest>
        </div>
        <div className={e.notes}>
          <h2 className={o.title}>{notesTitle}</h2>
          {notes.map((n) => (
            <section key={n.title} data-names={names(`${n.title}. ${n.detail}`)}>
              <h3 className={o.sub}>{heading(n.title)}</h3>
              <p className={o.body}>{whole(n.detail)}</p>
            </section>
          ))}
        </div>
        {city && (
          <div className={e.side}>
            <div className={e.sheet}>
              <Later>
                <picture>
                  <source type="image/avif" srcSet={at("day", "avif")} />
                  <img src={at("day", "webp")} alt={city.day.alt} width={1600} height={2000} loading="lazy" fetchPriority="low" decoding="async" />
                </picture>
              </Later>
              <div className={e.places} aria-hidden="true">
                {land.map((p, i) => (
                  <span
                    key={p.name}
                    className={e[p.as]}
                    data-place={i}
                    data-wide={p.wide}
                    data-tall={p.tall}
                    data-named={text.some((t) => says(t, p.name)) ? "" : undefined}
                    style={{ left: `${p.x}%`, top: `${p.y}%` } as CSSProperties}
                  >
                    <span>{p.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <Follow room="market" />
    </Room>
  );
}
