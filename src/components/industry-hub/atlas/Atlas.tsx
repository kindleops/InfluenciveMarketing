import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { published } from "@/seo/registry";
import { ServiceMap, type MapMoment } from "../ServiceMap";
import s from "../hub.module.css";
import * as P from "./Previews";

/*
 * The industries index, set as the industry hubs are: the same hero and
 * the same map, where each stop is an industry instead of a service, shown
 * through the one product moment that says most about how the work changes
 * there, and linking to that industry's page.
 */

const STOPS: { slug: string; setting: string; view: ReactNode; duration: number }[] = [
  { slug: "hospitality-luxury", setting: "One search across every property, booked direct.", view: <P.Hospitality />, duration: 4600 },
  { slug: "ecommerce", setting: "A product page and a cart that nudge the order up.", view: <P.Ecommerce />, duration: 4600 },
  { slug: "b2b-saas", setting: "A demo request matched, routed and on a calendar in seconds.", view: <P.Saas />, duration: 4600 },
  { slug: "fintech", setting: "Sign-up that shows every fee before it asks for ID.", view: <P.Fintech />, duration: 4400 },
  { slug: "healthcare", setting: "The nearest opening with the right insurance, booked online.", view: <P.Healthcare />, duration: 4400 },
  { slug: "dental-medical-practices", setting: "Consults by procedure, and where each one came from.", view: <P.Dental />, duration: 4400 },
  { slug: "professional-services", setting: "A proposal read, forwarded and signed.", view: <P.Professional />, duration: 4600 },
  { slug: "law-firms", setting: "A practice page that explains the fee and books a call tonight.", view: <P.Law />, duration: 4400 },
  { slug: "real-estate", setting: "A new listing to every saved search it matches.", view: <P.RealEstate />, duration: 4400 },
  { slug: "home-services", setting: "A job booked online and a tech on the way.", view: <P.HomeServices />, duration: 4400 },
  { slug: "multi-location", setting: "One record changed, every location updated.", view: <P.MultiLocation />, duration: 4400 },
];

export function Atlas({ lead }: { lead: string }) {
  const names = new Map(published.industries.map((p) => [p.slug, p.name]));
  const moments: MapMoment[] = STOPS.filter((x) => names.has(x.slug)).map((x) => {
    // Sentence case in the list, as the other stops are ("Professional Services" reads as a product name).
    const name = names.get(x.slug)!.replace(/ Services$/, " services");
    return { id: x.slug, label: name, setting: x.setting, duration: x.duration, view: x.view, links: [{ href: `/industries/${x.slug}`, name: `Marketing for ${name.toLowerCase()}` }] };
  });
  return (
    <section className={s.hero} aria-labelledby="industries-title">
      <div className={s.light} aria-hidden="true">
        <div className={s.panes}>
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
      <div className={s.wrap}>
        <div className={s.intro}>
          <div className={s.heading}>
            <p className={s.label}>Industries</p>
            <h1 id="industries-title" className={s.h1}>
              Eleven industries. <span>Every service, built for each.</span>
            </h1>
          </div>
          <div className={s.aside}>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href="/start?from=/industries" size="lg" arrow>
                Start a project
              </Button>
              <a href="#index" className={s.textLink}>
                Every industry
              </a>
            </div>
          </div>
        </div>
        <ServiceMap moments={moments} label="Industries" />
        <div className={s.phoneCtas}>
          <Button href="/start?from=/industries" size="lg" arrow>
            Start a project
          </Button>
        </div>
      </div>
    </section>
  );
}
