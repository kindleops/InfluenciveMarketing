import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { LocalTime } from "@/components/markets/LocalTime";
import { Button } from "@/components/ui/Button";
import { SERIFS } from "./fonts";
import s from "./LocationsHero.module.css";

type Link2 = { label: string; href: string };
export type GazetteerZone = {
  label: string;
  /** The clock shown at the head of the column. */
  tz: string;
  places: { city: string; href: string; coord: string; /** Set when the place keeps a different clock. */ tz?: string; note?: string }[];
};

/**
 * Locations: the markets as a gazetteer, by time zone, east to west. Each
 * column is headed by the live time there; a place that keeps a different
 * clock from its column shows its own.
 */
export function LocationsHero({
  title,
  lead,
  zones,
  counts,
  primary,
  secondary,
}: {
  title: [string, string];
  lead: string;
  zones: GazetteerZone[];
  counts: { label: string; value: number }[];
  primary: Link2;
  secondary?: Link2;
}) {
  return (
    <section aria-labelledby="page-title" className={s.hero} style={SERIFS}>
      <div className="container">
        <div className={s.top}>
          <HeroCrumbs crumbs={[{ name: "Markets", path: "/locations" }]} className={s.crumbs} />
          <p className={s.mark}>
            Gazetteer
            {counts.map((c) => (
              <span key={c.label}>
                {" · "}
                <b>{String(c.value).padStart(2, "0")}</b> {c.label}
              </span>
            ))}
          </p>
        </div>

        <h1 id="page-title" className={s.title}>
          <span>{title[0]}</span> <span>{title[1]}</span>
        </h1>
        <div className={s.intro}>
          <p className={s.lead}>{lead}</p>
          <div className={s.ctas}>
            <Button href={primary.href} arrow>
              {primary.label}
            </Button>
            {secondary && (
              <Button href={secondary.href} variant="secondary" className={s.ghost}>
                {secondary.label}
              </Button>
            )}
          </div>
        </div>

        <div className={s.zones} style={{ "--n": zones.length } as CSSProperties}>
          {zones.map((z) => (
            <section key={z.label} className={s.zone} aria-label={`${z.label}: ${z.places.length} markets`}>
              <p className={s.zoneHead}>
                <span>{z.label}</span>
                <span>{String(z.places.length).padStart(2, "0")}</span>
              </p>
              <LocalTime tz={z.tz} withZone={false} className={s.clock} />
              <ul className={s.places} role="list">
                {z.places.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href}>
                      <span className={s.city}>{p.city}</span>
                      <span className={s.coord}>
                        {p.coord}
                        {p.tz && (
                          <>
                            {" · "}
                            <LocalTime tz={p.tz} withZone={false} />
                          </>
                        )}
                        {p.note && ` · ${p.note}`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
