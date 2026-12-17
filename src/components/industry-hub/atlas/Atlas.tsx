import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { published } from "@/seo/registry";
import { ServiceMap, type MapMoment } from "../ServiceMap";
import s from "../hub.module.css";
import a from "./atlas.module.css";
import * as P from "./Previews";
import { HUBS } from "./registry";

/*
 * The industries index, set as the industry hubs are: the same hero and
 * the same map, where each stop is an industry instead of a service, shown
 * through that industry hub's own opening window (./registry.ts), or the
 * index's own preview where the hub is not registered, and linking to that
 * industry's page.
 */

/** The eleven stops, in the order of the list: each with the index's own preview, used when its hub is not registered. */
export const STOPS: { slug: string; line: string; setting: string; view: ReactNode; duration: number }[] = [
  { slug: "hospitality-luxury", line: "Direct bookings, private events and the whole stay.", setting: "", view: null, duration: 4600 },
  { slug: "ecommerce", line: "Product pages, carts and repeat orders that keep their margin.", setting: "A product page and a bag that nudge the order up.", view: <P.Ecommerce />, duration: 4800 },
  { slug: "b2b-saas", line: "Pipeline from the first search to the signed contract, by account.", setting: "A demo request matched, routed and on a calendar in seconds.", view: <P.Saas />, duration: 4600 },
  { slug: "fintech", line: "Sign-up, onboarding and every claim written for compliance review.", setting: "", view: null, duration: 4400 },
  { slug: "healthcare", line: "Appointments booked in network, with privacy built in.", setting: "The nearest opening with the right insurance, booked online.", view: <P.Healthcare />, duration: 4400 },
  { slug: "dental-medical-practices", line: "Consults that show up, and treatment plans accepted.", setting: "", view: null, duration: 4400 },
  { slug: "professional-services", line: "Proposals read, forwarded and signed, from referral to engagement.", setting: "A proposal read, forwarded and signed.", view: <P.Professional />, duration: 4600 },
  { slug: "law-firms", line: "Intake that answers at night, judged on signed cases.", setting: "", view: null, duration: 4400 },
  { slug: "real-estate", line: "Buyers and sellers followed from the first search to closing.", setting: "", view: null, duration: 4400 },
  { slug: "home-services", line: "Jobs booked online, crews routed and reviews earned.", setting: "A job booked online and a van on the way.", view: <P.HomeServices />, duration: 4600 },
  { slug: "multi-location", line: "Every location found on its own street, run from one record.", setting: "", view: null, duration: 4400 },
];

/** An industry's name as the list shows it: sentence case ("Professional Services" reads as a product name). */
export const stopName = (name: string) => name.replace(/ Services$/, " services");

export function Atlas({ lead }: { lead: string }) {
  const names = new Map(published.industries.map((p) => [p.slug, p.name]));
  const moments: MapMoment[] = STOPS.filter((x) => names.has(x.slug)).map((x) => {
    const name = stopName(names.get(x.slug)!);
    // A registered hub shows its own opening window, in its own colors and type.
    const hub = HUBS[x.slug];
    const first = hub?.moments[0];
    const view = first ? <div className={`${hub.className ?? ""} ${a.hubView}`}>{first.view}</div> : x.view;
    return { id: x.slug, label: name, setting: first?.setting ?? x.setting, duration: first?.duration ?? x.duration, view, links: [{ href: `/industries/${x.slug}`, name: `Marketing for ${name.toLowerCase()}` }] };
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
