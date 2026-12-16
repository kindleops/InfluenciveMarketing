import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Close, Disclosure, Faq, Onward, Outcomes, Page, Section } from "@/components/kit/Kit";
import { Booking } from "./Booking";
import { houseSerif } from "./fonts";
import s from "./page.module.css";

/*
 * /industries/hospitality-luxury, the benchmark page: the hotel's own booking
 * experience as the hero, then the kit (docs/creative/VISUAL-SYSTEM.md).
 * Wrenmoor House is fictional; its rooms, dates and rate are example data.
 */

const P = "/stage3/hospitality/";

type Props = {
  path: string;
  trail: { name: string; path: string }[];
  faqs: { q: string; a: string }[];
  onward: { label: string; href: string }[];
};

const OUTCOMES = [
  {
    title: "More bookings made direct",
    body: "A site and booking path that feel like the house, show the full price and give guests a reason to book with you, not through an agency.",
  },
  {
    title: "Every guest message answered",
    body: "Enquiries and requests reach the right person with the guest's history beside them, so replies are quick and sound like your own team.",
  },
  {
    title: "A calmer front desk",
    body: "Bookings, preferences and consent sit in one guest record, so the room is ready before the car pulls up and a second stay starts where the first ended.",
  },
];

const BUILD = [
  {
    title: "The website and booking",
    body: "Editorial pages, photography direction and a booking flow in your own voice, connected to the property system you already run.",
  },
  {
    title: "Guest messages",
    body: "The note before arrival, requests during the stay and the thank-you afterwards, drafted for your team to approve and send.",
  },
  {
    title: "Search and campaigns",
    body: "Brand search, metasearch and paid social that bring guests to your own site, judged on revenue after commission.",
  },
];

export function HospitalityPage({ path, trail, faqs, onward }: Props) {
  const start = `/start?need=website&from=${path}`;
  return (
    <Page className={houseSerif.variable}>
      <section className={s.hero} aria-labelledby="hosp-title">
        <div className={s.wrap}>
          <div className={s.copy}>
            {/* The trail is kept for assistive technology and crawlers; it has no visual row. */}
            <nav aria-label="Breadcrumb" className={s.trail}>
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                {trail.map((c, i) => (
                  <li key={c.path}>{i === trail.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}</li>
                ))}
              </ol>
            </nav>
            <h1 id="hosp-title" className={s.h1}>
              The stay begins <span>long before arrival.</span>
            </h1>
            <p className={s.lead}>Websites, direct booking and guest messaging for hotels, clubs and luxury brands, built so a small team can look after every guest.</p>
            <div className={s.ctas}>
              <Button href={start} size="lg" arrow>
                Start a project
              </Button>
              <a href="#build" className={s.textLink}>
                What we build
              </a>
            </div>
          </div>
          <div className={s.demo}>
            <Booking />
            <Disclosure>Example data. Wrenmoor House is a fictional hotel.</Disclosure>
          </div>
        </div>
      </section>

      <Section id="outcomes" title="What you get">
        <Outcomes items={OUTCOMES} />
      </Section>

      <Section id="build" title="What we build for a house" paper>
        <div className={s.build}>
          <picture className={s.facade}>
            <source type="image/avif" srcSet={`${P}door-night-1200.avif 1200w, ${P}door-night-2400.avif 2400w`} sizes="(max-width: 860px) 100vw, 620px" />
            <img src={`${P}door-night.jpg`} alt="Wrenmoor House at night: a stone country house with a columned portico, its windows lit, seen across the drive." width={2400} height={1350} loading="lazy" decoding="async" />
          </picture>
          <ul className={s.lines} role="list">
            {BUILD.map((b) => (
              <li key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="questions" title="Questions">
        <Faq faqs={faqs} />
      </Section>

      <Section id="related" title="Related services and guides">
        <Onward links={onward} />
      </Section>

      <Close title="Tell us about your property." body="A person reads every brief and replies with how we would approach it." href={start} />
    </Page>
  );
}
