import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import type { ArticleBlock } from "@/content/library/types";
import { Queries } from "@/components/bench/seo/Lower";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { MarketPlate } from "@/components/reading/MarketPlate";
import { Onward } from "@/components/reading/Onward";
import { Band, Masthead, ReadingClose, ReadingPage, Sheet } from "@/components/reading/Parts";
import { Prose, fmtDate, headingId } from "@/components/reading/Prose";
import { Toc } from "@/components/reading/Toc";
import { curly, heading, setFaqs } from "@/components/reading/typeset";
import r from "@/components/reading/reading.module.css";
import m from "@/components/reading/market.module.css";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { industryBySlug, published, resolveRelated, serviceBySlug } from "@/seo/registry";
import { abs, pageMetadata, SITE } from "@/seo/site";

type Props = { params: Promise<{ slug: string }> };
const get = (slug: string) => published.locations.find((p) => p.slug === slug);

/* A place whose name needs its article inside a sentence. */
const WITH_ARTICLE = ["District of Columbia", "San Francisco Bay Area"];
const inSentence = (place: string) => (WITH_ARTICLE.includes(place) ? `the ${place}` : place);

/* Market pages: written for each market, honest about how we're present. */
export function generateStaticParams() {
  return published.locations.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = get((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.metaTitle, description: p.metaDescription, path: `/locations/${p.slug}` });
}

export default async function MarketPage({ params }: Props) {
  const p = get((await params).slug);
  if (!p) notFound();
  const path = `/locations/${p.slug}`;
  const short = p.city.split(/[–,]/)[0];
  const trail = [
    { name: "Markets", path: "/locations" },
    { name: p.city, path },
  ];
  // A premises is marked up only where one exists.
  const business =
    p.presence === "office" && p.address
      ? {
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: `${brand.name} — ${p.city}`,
          url: abs(path),
          parentOrganization: { "@id": `${SITE}/#organization` },
          address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: p.city, addressRegion: p.regionCode, addressCountry: p.country },
        }
      : null;
  const services = p.services.map(serviceBySlug).filter((x): x is NonNullable<typeof x> => !!x);

  const h = {
    market: p.market.heading,
    landscape: "How growth works in this market",
    sectors: "The industries we focus on here",
    rules: `What changes the marketing in ${inSentence(p.region)}`,
    services: `Services for ${short} companies`,
  };
  const opening: ArticleBlock[] = [{ type: "h2", text: h.market }, ...p.market.body.map((text) => ({ type: "p" as const, text }))];
  const contents = [h.market, h.landscape, h.sectors, h.rules, ...(services.length ? [h.services] : [])].map((t) => ({ id: headingId(t), label: t }));
  contents[0] = { ...contents[0], label: "The market" };

  return (
    <ReadingPage>
      <JsonLd data={serviceLd({ name: `Growth marketing for ${p.city} companies`, description: p.metaDescription, path, serviceType: "Marketing services", areaServed: { city: p.city, region: p.region, country: p.country } })} />
      {business && <JsonLd data={business} />}
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, ...trail])} />
      {p.faqs.length > 0 && <JsonLd data={faqLd(p.faqs)} />}

      <article aria-labelledby="page-title">
        <Masthead
          trail={[{ name: "Home", path: "/" }, { name: "Markets", path: "/locations" }, { name: p.city }]}
          kicker={[<b key="k">Market</b>, `${p.region} · ${p.area}`]}
          title={
            <>
              {heading(p.hero.title[0])} <span>{heading(p.hero.title[1])}</span>
            </>
          }
          titleSize={p.hero.title.join(" ").length > 56 ? "long" : undefined}
          dek={p.hero.lead}
          meta={[<time key="t" dateTime={p.updated}>Updated {fmtDate(p.updated)}</time>]}
          actions={
            <Button href="/start" arrow>
              Start a project
            </Button>
          }
          figure={<MarketPlate slug={p.slug} city={p.city} code={p.regionCode} timeZone={p.timeZone} covers={p.serviceArea} />}
        />
        <Sheet side={<Toc label={`In ${inSentence(short)}`} items={contents} />} label={`The ${short} market`}>
          <Prose blocks={opening} />
          <div className={`${r.prose} ${m.next}`}>
            <h2 id={headingId(h.landscape)}>{h.landscape}</h2>
            <div className={m.field}>
              {p.landscape.map((x) => (
                <section key={x.title} className={m.note}>
                  <h3>{heading(x.title)}</h3>
                  <p>{curly(x.detail)}</p>
                </section>
              ))}
            </div>
          </div>
          <div className={`${r.prose} ${m.next}`}>
            <h2 id={headingId(h.sectors)}>{h.sectors}</h2>
            <div className={m.sectors}>
              {p.sectors.map((x) => (
                <div key={x.industry} className={m.sector}>
                  <h3>
                    <Link href={`/industries/${x.industry}`}>{industryBySlug(x.industry)?.name ?? x.industry}</Link>
                  </h3>
                  <p>{curly(x.note)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className={`${r.prose} ${m.next}`}>
            <h2 id={headingId(h.rules)}>{h.rules}</h2>
            <div className={m.rules}>
              <p className={m.rulesBar} aria-hidden="true">
                {p.region}
              </p>
              {p.rules.map((x) => (
                <section key={x.title} className={m.rule}>
                  <h3>{heading(x.title)}</h3>
                  <p>{curly(x.detail)}</p>
                </section>
              ))}
            </div>
          </div>
          {services.length > 0 && (
            <div className={`${r.prose} ${m.next}`}>
              <h2 id={headingId(h.services)}>{h.services}</h2>
              <ul className={m.svc} role="list">
                {services.map((x) => (
                  <li key={x.slug}>
                    <Link href={`/services/${x.slug}`} className={m.svcLink}>
                      {x.name} <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Sheet>
      </article>

      {p.faqs.length > 0 && (
        <Band id="faq" title={`Questions about ${inSentence(short)}`}>
          <Queries faqs={setFaqs(p.faqs)} ask="/start" />
        </Band>
      )}
      <Onward entries={resolveRelated({ ...p.related, services: p.services }, path).slice(0, 8)} />
      <ReadingClose title={`Growing in ${inSentence(short)}?`} lead="Tell us where things stand and what needs to change. We reply with what we would do first, and why." />
    </ReadingPage>
  );
}
