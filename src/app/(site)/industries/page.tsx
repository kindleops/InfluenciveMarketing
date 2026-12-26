import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/optic/industry/Gallery";
import g from "@/components/optic/industry/gallery.module.css";
import { begin } from "@/components/optic/industry/read";
import { Close, Crumbs, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { INDUSTRY_STILL, photograph } from "@/components/optic/stills";
import { JsonLd } from "@/components/seo/JsonLd";
import { capitalized, inWords } from "@/lib/words";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const description =
  "Every market has its own economics, rules and buying behavior. These pages set out how the work changes in each: what matters, what goes wrong and where we’d start.";

export const metadata: Metadata = pageMetadata({
  title: `Industries: Marketing and Software for ${capitalized(inWords(published.industries.length))} Trades`,
  description: "How we approach marketing for high-ticket industries: law firms, real estate, dental and medical practices, multi-location brands, B2B SaaS, fintech and more.",
  path: "/industries",
});

/* What it says on the first screen, in one sentence. */
const lead = "What matters in each market, what goes wrong and where we’d start.";

const trail = [
  { name: "Home", path: "/" },
  { name: "Industries", path: "/industries" },
];
/* How the prints hang: dark and light by turns, no two of a kind side by side. */
const HANG = ["law-firms", "ecommerce", "multi-location", "dental-medical-practices", "b2b-saas", "real-estate", "hospitality-luxury", "healthcare", "home-services", "fintech", "professional-services"];

/* The hub: the eleven industries by name and as photographs, then what matters in each. */
export default function IndustriesHub() {
  const entries = allEntries().filter((e) => e.kind === "industry");
  const place = (slug: string) => (HANG.indexOf(slug) + HANG.length + 1) % (HANG.length + 1);
  const hung = [...published.industries]
    .sort((a, b) => place(a.slug) - place(b.slug))
    .flatMap((p) => {
      const still = photograph(INDUSTRY_STILL[p.slug]);
      return still ? [{ slug: p.slug, name: p.name, still: still.still, light: still.light }] : [];
    });
  // Fewer than a wall's width of pictures would look like a mistake.
  const prints = hung.length > 3 ? hung : [];

  return (
    <>
      <JsonLd data={collectionLd({ name: "Industries", description, path: "/industries", items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <Optic>
        <Room ground="porcelain" className={g.opening} data-daylight="" data-bare={prints.length ? undefined : ""} aria-labelledby="page-title">
          <div className={`${o.wrap} ${g.say}`}>
            <Crumbs trail={trail} />
            <h1 id="page-title" className={o.display}>
              How the work changes in {inWords(published.industries.length)} industries
            </h1>
            <p className={o.lede}>{lead}</p>
          </div>
          {prints.length > 0 && <Gallery prints={prints} />}
        </Room>
        <Room id="index" className={g.index} aria-labelledby="index-title">
          <div className={o.wrap}>
            <h2 id="index-title" className={o.headline}>
              Pick your industry
            </h2>
            <p className={o.lede}>{begin(description).first}</p>
            <ul role="list">
              {entries.map((e) => (
                <li key={e.path}>
                  <Link href={e.path}>
                    <b>{e.title}</b>
                    <span>{begin(e.summary).first}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Room>
        <Close title="Tell us how your trade works" href="/start?from=/industries" sun={28}>
          <Link href="/architect" className={o.link}>
            Plan it with Project Architect
          </Link>
          <Link href="/intelligence" className={o.link}>
            Ask Intelligence
          </Link>
        </Close>
      </Optic>
    </>
  );
}
