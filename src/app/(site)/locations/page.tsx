import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { Opening } from "@/components/optic/Opening";
import { Close, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Album } from "@/components/optic/market/Album";
import { CITIES } from "@/components/optic/market/cities";
import { MAPS } from "@/components/optic/market/credits";
import { listed } from "@/components/optic/market/words";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { industryBySlug, published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const description =
  "The US markets we work in. Each page covers that market's economy, search landscape, key industries and the state rules that shape the marketing.";

export const metadata: Metadata = pageMetadata({ title: `US Markets: Marketing in ${published.locations.length} Cities`, description, path: "/locations" });

const AREAS = ["Northeast", "South", "Midwest", "West"];
const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Markets", path: "/locations" },
];

/* Where a city's pictures are, and their horizons. Austin's page has its own set. */
const picture = (slug: string) => {
  if (slug === "austin") return { shot: "/optic/austin/metro", wide: 0.207, tall: 0.428 };
  const c = CITIES[slug];
  return c && { shot: `/optic/cities/${slug}/dusk`, wide: c.wide.horizon / 100, tall: c.tall.horizon / 100 };
};
/* "Fintech, ecommerce and law firms": names inside a sentence, except the ones that are capitals. */
const inLine = (name: string, i: number) => (i === 0 || /^[A-Z0-9]{2}/.test(name) ? name : name[0].toLowerCase() + name.slice(1));

/** 404 until a market page is published. */
export default function MarketsHub() {
  const markets = published.locations;
  if (!markets.length) notFound();
  const zones = new Set(markets.map((x) => x.timeZone.split(" (")[0]));
  const industries = new Set(markets.flatMap((x) => x.sectors.map((y) => y.industry)));
  const regions = AREAS.map((name) => ({
    name,
    cities: markets
      .filter((x) => x.area === name)
      .map((x) => ({
        slug: x.slug,
        city: x.city,
        where: x.region === x.city ? x.timeZone : `${x.region}, ${x.timeZone.split(" (")[0]}`,
        industries: listed(x.sectors.slice(0, 3).map((y, i) => inLine(industryBySlug(y.industry)?.name ?? y.industry, i))),
        href: `/locations/${x.slug}`,
        ...picture(x.slug),
      })),
  })).filter((r) => r.cities.length);
  return (
    <>
      <JsonLd data={collectionLd({ name: "Markets", description, path: "/locations", items: markets.map((x) => ({ name: x.city, path: `/locations/${x.slug}` })) })} />
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <Optic>
        <Opening
          still="locations-relief"
          alt={`The United States as a plaster relief on a table, seen low from the south in morning light, with ${markets.length} brass pins standing where our markets are and throwing long shadows.`}
          light="morning"
          trail={TRAIL}
          title={`Marketing in ${markets.length} US markets, city by city`}
          measure={10}
          lead="Each page covers the city’s economy, how people search there, its main industries and the state rules that shape the marketing."
          href="/start"
          aside={{ label: "See the cities", href: "#index" }}
          note={`One pin for each market, in ${zones.size} time zones and ${industries.size} industries.`}
        />
        <Room bleed id="index" aria-labelledby="index-title">
          <h2 id="index-title" className="sr-only">
            Every market, by region
          </h2>
          <Album regions={regions} />
        </Room>
        <Room tight>
          <div className={o.wrap}>
            <p className={o.fine} style={{ maxWidth: "46rem" }}>
              {MAPS}
            </p>
          </div>
        </Room>
        <Close title="Which city are you growing in?" lead="Tell us where things stand and what needs to change. We reply with what we would do first, and why." href="/start" sun={66} />
      </Optic>
    </>
  );
}
