import type { CSSProperties } from "react";
import type { LocationPage } from "@/content/commercial/types";
import { Room } from "../Optic";
import o from "../optic.module.css";
import d from "./day.module.css";
import { Later } from "./Later";
import { heading, set, whole } from "./words";

/*
 * The market as reading, and the land it is about: the country of the
 * opening once more, by day and from straight above, printed on the page's
 * own paper. The essay stands on the paper west of the hills; the places it
 * names are named on the map, and its two notes are tied to theirs.
 */

type Note = LocationPage["landscape"][number];

/**
 * In percent of each sheet, from the coordinates: the wide one runs from the
 * Hill Country to the Colorado plain, a phone's from Georgetown to Kyle.
 * `essay`: the text names it. `side`: which side of its dot the name stands.
 */
const PLACES: { name: string; wide: [number, number]; tall?: [number, number]; side: "left" | "right"; essay?: boolean }[] = [
  { name: "Georgetown", wide: [54.7, 26.1], tall: [61.5, 9.9], side: "right", essay: true },
  { name: "Cedar Park", wide: [41.8, 34.5], tall: [43.7, 26.3], side: "left", essay: true },
  { name: "Dripping Springs", wide: [17.6, 55.1], tall: [10.4, 66.7], side: "right", essay: true },
  { name: "Round Rock", wide: [54.6, 34.3], tall: [61.4, 25.9], side: "right" },
  { name: "Taylor", wide: [79.1, 30.2], side: "left" },
  { name: "Kyle", wide: [36.6, 68.2], tall: [36.6, 92.5], side: "left" },
  { name: "San Marcos", wide: [30.8, 75.1], side: "left" },
];

const at = ([x, y]: [number, number], k: string) => ({ [`--${k}x`]: `${x}%`, [`--${k}y`]: `${y}%` });
const DIR = "/optic/austin";
/* The wide sheet in two sizes, and how wide it is printed (day.module.css, --w). */
const sheet = (ext: string) => `${DIR}/day-wide-1200.${ext} 1200w, ${DIR}/day-wide.${ext} 1800w`;
const SIZES = "(min-width: 75em) min(62vw, 74rem), 100vw";

export function Reading({ title, paragraphs, notes, city }: { title: string; paragraphs: string[]; notes: [Note, Note]; city: string }) {
  return (
    <Room ground="porcelain" aria-labelledby="market-title" className={d.market}>
      <div className={`${o.wrap} ${d.essay}`}>
        <h2 id="market-title" className={o.headline}>
          {heading(title)}
        </h2>
        {paragraphs.map((p) => (
          <p key={p}>{set(p)}</p>
        ))}
      </div>
      <div className={d.map}>
        <div className={d.notes}>
          {notes.map((n) => (
            <div key={n.title} className={d.note}>
              <h3 className={o.sub}>{heading(n.title)}</h3>
              <p className={o.small}>{whole(n.detail)}</p>
            </div>
          ))}
        </div>
        <div className={d.land}>
          <Later>
            <picture>
              <source media="(max-width: 43.6875em)" type="image/avif" srcSet={`${DIR}/day-tall.avif`} />
              <source media="(max-width: 43.6875em)" type="image/webp" srcSet={`${DIR}/day-tall.webp`} />
              <source type="image/avif" srcSet={sheet("avif")} sizes={SIZES} />
              <img
                src={`${DIR}/day-wide-1200.webp`}
                srcSet={sheet("webp")}
                sizes={SIZES}
                alt={`Relief map of the ${city} area by day, north up: the Hill Country and its lakes to the west, open plain to the east, and I-35 running south through Georgetown, Round Rock, ${city} and Kyle.`}
                loading="lazy"
                fetchPriority="low"
                decoding="async"
              />
            </picture>
          </Later>
          <div className={d.names} aria-hidden="true">
            {PLACES.map((p) => (
              <span key={p.name} className={d.place} data-side={p.side} data-essay={p.essay ? "" : undefined} data-tall={p.tall ? "" : undefined} style={{ ...at(p.wide, "w"), ...at(p.tall ?? p.wide, "t") } as CSSProperties}>
                <span>{p.name}</span>
              </span>
            ))}
            <span className={d.city}>{city}</span>
            <span className={d.street}>South Congress</span>
            <span className={d.road}>I-35</span>
            <span className={d.region}>Hill Country</span>
            <span className={d.water}>Lake Travis</span>
            <i className={d.ring} />
            <i className={d.ring} />
          </div>
        </div>
      </div>
    </Room>
  );
}
