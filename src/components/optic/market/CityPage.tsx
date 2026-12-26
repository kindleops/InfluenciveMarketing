import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import type { LocationPage } from "@/content/commercial/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { resolveRelated } from "@/seo/registry";
import { abs, SITE } from "@/seo/site";
import { Close, Onward, Optic, Questions, Room } from "../Optic";
import o from "../optic.module.css";
import { Arrival } from "./Arrival";
import s from "./arrival.module.css";
import { CITIES } from "./cities";
import { CLOSING } from "./closing";
import { credits } from "./credits";
import d from "./dusk.module.css";
import { Essay } from "./Essay";
import { Rules, Work } from "./Market";
import { Shot } from "./Shot";
import { heading, sentences, set } from "./words";

/*
 * A market's page: the city from the air, the market beside its land by day,
 * the state's rules, the work, the questions, and the same city once more at
 * the close. Every page of the family has the same rooms and its own light.
 * The words come from content/commercial/markets, the pictures' positions
 * from cities.ts, the last line from closing.ts.
 */

/* A place whose name needs its article inside a sentence. */
const WITH_ARTICLE = ["District of Columbia", "San Francisco Bay Area"];
const article = (place: string, as = place) => (WITH_ARTICLE.includes(place) ? `the ${as}` : as);

/* A market named on its pictures by its middle. */
const CENTERS = ["Manhattan", "The Loop", "Center City"];

export function CityPage({ market: p }: { market: LocationPage }) {
  const path = `/locations/${p.slug}`;
  const short = p.city.split(/[–,]/)[0];
  /* In a heading a name is not broken after its first word. One of four words is wider than a small phone and breaks in its middle. */
  const name = short.split(" ").reduce((line, word, i, all) => line + (i === 0 ? "" : i === 2 && all.length > 3 ? " " : "\u00a0") + word, "");
  const city = CITIES[p.slug];
  const names = city ? Object.keys({ ...city.day.towns, ...city.wide.towns, ...city.tall.towns }) : [];
  const heart = names.find((t) => t === short || p.city.startsWith(t)) ?? names.find((t) => CENTERS.includes(t)) ?? short;
  const trail = [
    { name: "Home", path: "/" },
    { name: "Markets", path: "/locations" },
    { name: p.city, path },
  ];
  // A premises is marked up only where one exists.
  const business =
    p.presence === "office" && p.address
      ? {
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: `${brand.name}, ${p.city}`,
          url: abs(path),
          parentOrganization: { "@id": `${SITE}/#organization` },
          address: { "@type": "PostalAddress", streetAddress: p.address, addressLocality: p.city, addressRegion: p.regionCode, addressCountry: p.country },
        }
      : null;

  const [first, ...rest] = sentences(p.hero.lead);
  const listed = new Set([...p.sectors.map((x) => `/industries/${x.industry}`), ...p.services.map((x) => `/services/${x}`)]);
  const related = resolveRelated(p.related, path)
    .filter((e) => !listed.has(e.path))
    .map((e) => ({ label: e.title, href: e.path }));
  const at = (...roots: string[]) => related.filter((r) => roots.some((root) => r.href.startsWith(`/${root}/`)));
  const close = CLOSING[p.slug] ?? { title: `Tell us what has to change in ${article(short)}`, lead: "We begin with where things stand today." };

  return (
    <>
      <JsonLd data={serviceLd({ name: `Growth marketing for ${p.city} companies`, description: p.metaDescription, path, serviceType: "Marketing services", areaServed: { city: p.city, region: p.region, country: p.country } })} />
      {business && <JsonLd data={business} />}
      <JsonLd data={breadcrumbLd(trail)} />
      {p.faqs.length > 0 && <JsonLd data={faqLd(p.faqs)} />}
      <Optic>
        <Arrival slug={p.slug} city={city} heart={heart} title={heading(p.hero.title.join(" "))} lead={first} trail={trail} more={{ label: "Read about the market", href: "#market" }} />
        <Essay slug={p.slug} city={city} heart={heart} title={p.market.heading} standfirst={rest.join(" ")} paragraphs={p.market.body} notesTitle={`How business works in ${article(short, name)}`} notes={p.landscape} />
        <Rules title={`What changes the marketing in ${article(p.region)}`} rules={p.rules} updated={p.updated} />
        <Work title={`Industries and services for ${name} companies`} sectors={p.sectors} services={p.services} area={p.serviceArea.map((a) => a.replace(/^The (?=Loop|Bronx)/, "the "))} />
        {p.faqs.length > 0 && (
          <Room id="faq" aria-labelledby="faq-title">
            <Questions title={`Questions about ${article(short, name)}`} faqs={p.faqs.map((f) => ({ q: set(f.q), a: set(f.a) }))} />
          </Room>
        )}
        <Room id="more" tight aria-labelledby="more-title" style={{ paddingTop: 0 }}>
          <Onward
            groups={[
              { label: "When this comes up", links: at("use-cases", "compare") },
              { label: "Solutions", links: at("solutions") },
              { label: "Guides and research", links: at("guides", "playbooks", "research", "answers", "insights") },
              { label: "Services and industries", links: at("services", "industries") },
              { label: "Elsewhere", links: [{ label: "All markets", href: "/locations" }] },
            ]}
          />
          <div className={o.wrap}>
            <p className={`${o.fine} ${s.maps}`}>{credits(p.slug)}</p>
          </div>
        </Room>
        <Close
          title={close.title}
          lead={close.lead}
          href="/start"
          sun={70}
          className={city ? `${d.close} ${s.close}` : s.close}
          object={
            city && (
              /* The opening's own photograph under a brighter sky: nothing more is loaded for it. */
              <div className={d.dusk} style={{ "--wide-sky": city.wide.horizon / 100, "--tall-sky": city.tall.horizon / 100 } as CSSProperties} aria-hidden="true">
                <Shot dir={`/optic/cities/${p.slug}`} name="dusk" lazy />
              </div>
            )
          }
        />
      </Optic>
    </>
  );
}
