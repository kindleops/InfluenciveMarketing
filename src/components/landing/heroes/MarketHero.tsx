import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { LocalTime } from "@/components/markets/LocalTime";
import { MARKET_GEO } from "@/content/geo";
import { SERIFS } from "@/components/pages/fonts";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./market.module.css";

/*
 * Locations: a market report, set in type. The market's name is the
 * nameplate, as wide as the page allows; the facts a buyer checks first
 * (local time, where it is, what it covers, where the demand is, how we work
 * with it) run under it as the report's masthead. No map: the type carries it.
 */

const fmt = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;
const month = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export function MarketHero({
  crumbs,
  primary,
  secondary,
  title,
  lead,
  market,
}: HeroLinks & {
  title: [string, string];
  lead: string;
  market: {
    slug: string;
    city: string;
    region: string;
    regionCode: string;
    area: string;
    tone: "blue" | "gold" | "violet" | "teal";
    timeZone: string;
    presence: "office" | "team" | "remote";
    updated: string;
    serviceArea: string[];
    sectors: string[];
    no: number;
    of: number;
  };
}) {
  const m = market;
  const g = MARKET_GEO[m.slug];
  const short = m.city.split(/[–,]/)[0];
  const longest = Math.max(...m.city.split(/\s+|(?<=–)/).map((w) => w.length));
  const presence = m.presence === "office" ? "From our office here" : m.presence === "team" ? "With our team here" : `Remote, on ${m.timeZone.split(" (")[0]} hours`;
  return (
    <section className={s.hero} data-tone={m.tone} aria-labelledby="page-title" style={SERIFS}>
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />

        <header className={s.masthead}>
          <p className={s.flag}>
            <span>Market report</span>
            <span>
              {m.area} · {m.regionCode}
            </span>
            <span>
              No. {String(m.no).padStart(2, "0")} of {m.of}
            </span>
            <span>{month(m.updated)}</span>
          </p>
          <p className={s.nameplate} aria-hidden="true" style={{ "--len": m.city.length, "--word": longest } as CSSProperties}>
            {m.city}
          </p>
          <dl className={s.facts}>
            <div>
              <dt>Local time</dt>
              <dd>{g ? <LocalTime tz={g.tz} className={s.clock} /> : m.timeZone}</dd>
              <dd className={s.sub}>{m.timeZone}</dd>
            </div>
            {g && (
              <div>
                <dt>Position</dt>
                <dd>{fmt(g.lat, "N", "S")}</dd>
                <dd className={s.sub}>{fmt(g.lon, "E", "W")}</dd>
              </div>
            )}
            <div>
              <dt>Coverage</dt>
              <dd>
                {short} + {m.serviceArea.length} areas
              </dd>
              <dd className={s.sub}>{m.serviceArea.slice(0, 3).join(", ")}…</dd>
            </div>
            <div>
              <dt>Where the demand is</dt>
              <dd className={s.sectors}>{m.sectors.join(" · ")}</dd>
            </div>
            <div>
              <dt>How we work here</dt>
              <dd>{presence}</dd>
            </div>
          </dl>
        </header>

        <div className={s.story}>
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h1>
          <div className={s.side}>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href={primary.href} arrow size="lg">
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="secondary" size="lg">
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
