import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MARKET_GEO, US_DOTS, US_VIEWBOX } from "@/content/geo";
import { JsonLd } from "@/components/seo/blocks";
import { Atlas } from "@/components/reading/Atlas";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Zones } from "@/components/reading/Zones";
import h from "@/components/reading/hub.module.css";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { industryBySlug, published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const description =
  "The US markets we work in — each page covers that market's economy, search landscape, key industries and the state rules that shape the marketing.";

export const metadata: Metadata = pageMetadata({ title: "Markets", description, path: "/locations" });

const AREAS = ["Northeast", "South", "Midwest", "West"];

/** 404 until a market page is published. */
export default function MarketsHub() {
  const markets = published.locations;
  if (!markets.length) notFound();
  const zones = new Set(markets.map((x) => x.timeZone.split(" (")[0]));
  const industries = new Set(markets.flatMap((x) => x.sectors.map((y) => y.industry)));
  // Zones east to west, each with its markets, the way the old gazetteer ran.
  const byEast = [...markets].sort((a, b) => (MARKET_GEO[b.slug]?.lon ?? 0) - (MARKET_GEO[a.slug]?.lon ?? 0));
  const zoneList = [...new Set(byEast.map((x) => x.timeZone))].map((label) => {
    const list = byEast.filter((x) => x.timeZone === label);
    return { label: label.replace(" (no daylight saving)", ", Arizona"), tz: MARKET_GEO[list[0].slug]?.tz ?? "America/New_York", cities: list.map((x) => x.city) };
  });
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Markets", description, path: "/locations", items: markets.map((x) => ({ name: x.city, path: `/locations/${x.slug}` })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Markets", path: "/locations" }])} />
      <Masthead
        trail={[{ name: "Home", path: "/" }, { name: "Markets" }]}
        kicker={[<b key="k">Markets</b>]}
        title="One team. Every major market."
        dek="Each market page covers how growth works there — the economy, the search landscape, the industries and the state rules that shape the marketing."
        meta={[`${markets.length} markets`, `${zones.size} time zones`, `${industries.size} industries`]}
        figure={<Zones zones={zoneList} />}
      />
      <section className={h.paper} aria-label="Every market, by region" data-sheet="" id="index">
        <div className={h.paperWrap}>
          <Atlas
            dots={US_DOTS}
            view={US_VIEWBOX}
            areas={AREAS}
            markets={markets
              .filter((x) => MARKET_GEO[x.slug])
              .map((x) => {
                const g = MARKET_GEO[x.slug];
                return {
                  slug: x.slug,
                  city: x.city,
                  code: x.regionCode,
                  area: x.area,
                  tz: g.tz,
                  x: g.x,
                  y: g.y,
                  sectors: x.sectors.slice(0, 3).map((y) => industryBySlug(y.industry)?.name ?? y.industry),
                  href: `/locations/${x.slug}`,
                };
              })}
          />
        </div>
      </section>
      <ReadingClose title="Growing in one of these markets?" lead="Tell us where things stand and what needs to change. We reply with what we would do first, and why." />
    </ReadingPage>
  );
}
