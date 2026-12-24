import Link from "next/link";
import { JsonLd } from "@/components/seo/blocks";
import { Button } from "@/components/ui/Button";
import { austin as p } from "@/content/commercial/markets/austin";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { resolveRelated } from "@/seo/registry";
import { Close, Crumbs, Onward, Optic, Questions, Room } from "../Optic";
import o from "../optic.module.css";
import s from "./flight.module.css";
import { Flight } from "./Flight";
import { Reading, Rules, Work } from "./Market";
import { SPOTS } from "./places";
import { heading, sentences, set, whole } from "./words";

const PATH = `/locations/${p.slug}`;
const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Markets", path: "/locations" },
  { name: p.city, path: PATH },
];

/* Counted from the Census Bureau's 2025 list of places, which the picture is drawn from. */
const LEGEND = "Each light is one of the 31,540 places the Census Bureau lists in the lower 48 states and D.C., brighter the more land it covers.";

/* The credits the makers of the data ask for. */
const MAPS =
  "The maps: roads, water and places from the U.S. Census Bureau, 2025. Elevation and aerial imagery courtesy of the U.S. Geological Survey. Sea floor from NOAA, ETOPO1. Terrain in Mexico from INEGI, Continental relief, 2016. Terrain in Canada contains information licensed under the Open Government Licence – Canada.";

export function AustinPage() {
  const [game, software, local] = sentences(p.market.body[2]);
  const note = (i: number) => ({ title: heading(p.landscape[i].title), detail: whole(p.landscape[i].detail) });
  const related = resolveRelated(p.related, PATH).map((e) => ({ label: e.title, href: e.path }));
  const at = (root: string) => related.filter((r) => r.href.startsWith(`/${root}/`));
  const groups = [
    { label: "When this comes up", links: at("use-cases") },
    { label: "Solutions", links: at("solutions") },
    { label: "Research", links: at("research") },
    { label: "Elsewhere", links: [{ label: "All markets", href: "/locations" }] },
  ];
  return (
    <>
      <JsonLd data={serviceLd({ name: `Growth marketing for ${p.city} companies`, description: p.metaDescription, path: PATH, serviceType: "Marketing services", areaServed: { city: p.city, region: p.region, country: p.country } })} />
      <JsonLd data={breadcrumbLd(TRAIL)} />
      <JsonLd data={faqLd(p.faqs)} />
      <Optic>
        <Flight
          question={heading(game)}
          country={{ answer: "Across the country", says: software, note: note(0), legend: LEGEND }}
          metro={{ answer: `Across ${p.city}`, says: local, note: note(2) }}
          towns={p.serviceArea.filter((t) => t in SPOTS)}
          place={p.city}
        >
          <Crumbs trail={TRAIL} />
          <h1 className={o.display}>
            <span>{set(p.hero.title[0])}</span> <span>{set(p.hero.title[1])}</span>
          </h1>
          <p className={`${o.body} ${s.lead}`}>{set(p.hero.lead)}</p>
          <div className={`${o.actions} ${s.actions}`}>
            <Button href="/start" size="lg" arrow>
              Start a project
            </Button>
            <Link className={o.link} href="#game">
              Where are your buyers?
            </Link>
          </div>
          <p className={`${o.fine} ${s.source}`}>Drawn from public data: U.S. Census roads and water, elevation surveys and aerial photography.</p>
        </Flight>
        <Reading
          title={p.market.heading}
          paragraphs={[
            { text: p.market.body[0], note: p.landscape[3] },
            { text: p.market.body[1], note: p.landscape[1] },
          ]}
        />
        <Rules title={`What changes the marketing in ${p.region}`} rules={p.rules} updated={p.updated} />
        <Work title={`Industries and services for ${p.city} companies`} sectors={p.sectors} services={p.services} area={p.serviceArea} />
        <Room id="faq" aria-labelledby="faq-title">
          <Questions title={`Questions about ${p.city}`} faqs={p.faqs.map((f) => ({ q: set(f.q), a: set(f.a) }))} />
        </Room>
        <Room id="more" tight aria-labelledby="more-title" style={{ paddingTop: 0 }}>
          <Onward groups={groups} />
          <div className={o.wrap}>
            <p className={`${o.fine} ${s.maps}`}>{MAPS}</p>
          </div>
        </Room>
        <Close title="Tell us where your buyers are" lead="Across the country, across town or both. It decides most of what we would do first." href="/start" sun={70} />
      </Optic>
    </>
  );
}
