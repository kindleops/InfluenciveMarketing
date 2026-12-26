import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Crumbs } from "../Optic";
import o from "../optic.module.css";
import type { City } from "./cities";
import { leads, type Lead } from "./fit";
import { Shot } from "./Shot";
import s from "./arrival.module.css";

/*
 * The way into a city's page: the city itself from the air at dusk, the whole
 * first screen. The title stands in the dark part of the picture, under the
 * horizon; the towns are named on it, and the road in peach carries its name.
 * A phone has a picture, an order and names of its own.
 */

type Props = {
  slug: string;
  /** Not there yet: the opening is the evening sky alone. */
  city?: City;
  /** The town the market is called after. */
  heart: string;
  title: string;
  lead: string;
  trail: { name: string; path: string }[];
  more: { label: string; href: string };
};

/** Names of more than one word, which a title does not break. */
const NAMES = /(Dallas–Fort Worth|St\. Paul|New York|Los Angeles|San Francisco|San Diego|Washington, D\.C\.)/;

/* Here the highway itself runs through the words' place: the night is deeper there. */
const CROSSED = ["phoenix"];

const pc = (n: number) => `${n}%`;

function Names({ list, kind, road, at }: { list: Lead[]; kind: "wide" | "tall"; road: string; at?: City["wide"]["road"] }) {
  return (
    <ul className={s.names} data-kind={kind} role="presentation">
      {list.map((n, i) => (
        <li
          key={n.name}
          data-set={n.beside ?? (n.back ? "back" : "up")}
          data-near={n.x < 61 ? "" : undefined}
          data-far={n.x + (n.back || n.beside === "left" ? 0 : n.name.length * 0.56 + 1) > 92 ? "" : undefined}
          style={{ "--x": pc(n.x), "--y": pc(n.y), "--row": n.row ?? 0, "--i": i } as CSSProperties}
        >
          <span>{n.name}</span>
        </li>
      ))}
      {at && (
        <li className={s.road} data-set={at[2]} data-near={at[0] < 61 ? "" : undefined} style={{ "--x": pc(at[0]), "--y": pc(at[1]) } as CSSProperties}>
          <span>{road}</span>
        </li>
      )}
    </ul>
  );
}

export function Arrival({ slug, city, heart, title, lead, trail, more }: Props) {
  /* Where the city's own lights stand far to the left, the title keeps clear of them. */
  const lights = city?.wide.towns[heart]?.[0] ?? 100;
  const reach = Math.max(36, Math.min(46, lights - 5.4));
  return (
    <section
      className={`${o.room} ${s.arrival}`}
      data-ground="void"
      aria-labelledby="page-title"
      style={city && ({ "--wide-sky": city.wide.horizon / 100, "--tall-sky": city.tall.horizon / 100, "--reach": `${reach}vw`, ...(CROSSED.includes(slug) && { "--calm": 0.94, "--calm-to": "22%" }) } as CSSProperties)}
    >
      <div className={`${o.wrap} ${s.words}`}>
        <Crumbs trail={trail} />
        <h1 id="page-title" className={o.display} data-long={title.length > 54 ? "" : undefined}>
          {title.split(NAMES).map((part, i) => (i % 2 ? <span key={i} className={s.whole}>{part}</span> : part))}
        </h1>
        <p className={`${o.lede} ${s.lead}`}>{lead}</p>
      </div>
      <div className={`${o.wrap} ${o.actions} ${s.actions}`}>
        <Button href="/start" size="lg" arrow>
          Start a project
        </Button>
        <a className={o.link} href={more.href}>
          {more.label}
        </a>
      </div>
      {/* After the words: on a phone it hangs under them, and a slow page must not push it down. */}
      <div className={s.air} data-empty={city ? undefined : ""}>
        {city && (
          <div className={s.frame}>
            <Shot dir={`/optic/cities/${slug}`} name="dusk" alt={city.wide.alt} eager />
            <div aria-hidden="true">
              <Names list={leads(city.wide, "wide", heart, city.road)} kind="wide" road={city.road} at={city.wide.road} />
              <Names list={leads(city.tall, "tall", heart, city.road)} kind="tall" road={city.road} at={city.tall.road} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
