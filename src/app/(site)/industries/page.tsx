import type { Metadata } from "next";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { IndustriesHero, WALL_ORDER } from "@/components/hubs/IndustriesHero";
import { hospitalityHeadline } from "@/components/industry-hub/hospitality/headline";
import { Chapter } from "@/components/landing/Landing";
import { JsonLd } from "@/components/seo/JsonLd";
import { Cards } from "@/components/seo/blocks";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { capitalized, inWords } from "@/lib/words";
import { allEntries, published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const lead =
  "Every market has its own economics, rules and buying behavior. These pages set out how the work changes in each: what matters, what goes wrong and where we’d start.";

export const metadata: Metadata = pageMetadata({
  title: `Industries: Marketing and Software for ${capitalized(inWords(published.industries.length))} Trades`,
  description: "How we approach marketing for high-ticket industries: law firms, real estate, dental and medical practices, multi-location brands, B2B SaaS, fintech and more.",
  path: "/industries",
});

/* The hub's index, set under its own specimen-wall hero. */
export default function IndustriesHub() {
  const entries = allEntries().filter((e) => e.kind === "industry");
  const rank = (slug: string) => {
    const k = WALL_ORDER.indexOf(slug);
    return k < 0 ? WALL_ORDER.length : k;
  };
  // Each swatch quotes the headline its page opens with; hospitality opens with its hub's own.
  const swatches = [...published.industries]
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map((p) => ({ slug: p.slug, name: p.name, thesis: (p.slug === "hospitality-luxury" ? hospitalityHeadline : p.hero.title).join(" ") }));

  return (
    <>
      <JsonLd data={collectionLd({ name: "Industries", description: lead, path: "/industries", items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }])} />
      <IndustriesHero crumbs={[{ name: "Industries", path: "/industries" }]} title={`How the work changes in ${inWords(published.industries.length)} industries`} lead={lead} swatches={swatches} indexHref="#index" />
      <Chapter id="index" title="Pick your industry" light tone="gold">
        <Cards entries={entries} label="Industries" />
      </Chapter>
      <ProjectCTA />
    </>
  );
}
