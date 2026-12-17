import { Button } from "@/components/ui/Button";
import { Disclosure, Faq, OnwardGroups, Page } from "@/components/kit/Kit";
import { Booking } from "./Booking";
import { GuestRecord } from "./GuestRecord";
import { HeroDepth } from "./HeroDepth";
import { houseSerif } from "./fonts";
import { ThankYou } from "./ThankYou";
import c from "./close.module.css";
import s from "./page.module.css";

/*
 * /industries/hospitality-luxury, the benchmark page: the hotel's own booking
 * experience as the hero, then the same stay from the house's side (its
 * guest record and the note drafted from it), then the closing run composed
 * here from kit parts (the FAQ and the onward index) and the house's
 * thank-you letter (docs/creative/VISUAL-SYSTEM.md). Wrenmoor House and its guest are
 * fictional; the rooms, dates, rate and record are example data.
 */

type Props = {
  path: string;
  faqs: { q: string; a: string }[];
  onward: { label: string; links: { label: string; href: string }[] }[];
};

const BUILD = [
  {
    title: "The website and booking",
    body: "Editorial pages and a booking path in your own voice that show the full price and connect to the property system you already run, so more guests book direct.",
  },
  {
    title: "Guest messages",
    body: "The note before arrival, replies during the stay and the thank-you afterwards, drafted from the guest record for your team to approve and send.",
  },
  {
    title: "Search and campaigns",
    body: "Brand search, metasearch and paid social that bring guests to your own site, judged on revenue after commission.",
  },
];

export function HospitalityPage({ path, faqs, onward }: Props) {
  const start = `/start?need=website&from=${path}`;
  return (
    <Page className={houseSerif.variable}>
      <section className={s.hero} aria-labelledby="hosp-title">
        <HeroDepth />
        <div className={s.wrap}>
          <h1 id="hosp-title" className={s.h1}>
            The stay begins <span>long before arrival.</span>
          </h1>
          <p className={s.lead}>Websites, direct booking and guest messaging for hotels, clubs and luxury brands, built so a small team can look after every guest.</p>
          <div className={s.demo}>
            {/* The room's evening light, carried off the card onto the wall behind it: the sash window's panes, a spill from the window side and the lamp that takes over on the day. */}
            <div className={s.light} aria-hidden="true">
              <div className={s.sun} data-light="sun">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <div className={s.spill} />
              <div className={s.lamp} data-light="lamp" />
            </div>
            <div className={s.card} data-card="">
              <Booking />
            </div>
            <Disclosure>Example data. Wrenmoor House is a fictional hotel.</Disclosure>
          </div>
          <div className={s.ctas}>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
            <a href="#build" className={s.textLink}>
              What we build
            </a>
          </div>
        </div>
      </section>

      <section id="build" className={s.build} aria-labelledby="build-title">
        <div className={s.buildWrap}>
          <div className={s.buildHead}>
            <h2 id="build-title" className={s.h2}>
              What we build for a house
            </h2>
            <p className={s.buildLead}>One guest record behind the website, the booking and every message, so a preference noted once is there for every stay.</p>
          </div>
          <div className={s.record}>
            <GuestRecord />
          </div>
          <ul className={s.lines} role="list">
            {BUILD.map((b) => (
              <li key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/*
        The closing run, the house at night: the questions beside their
        heading, the onward index as one quiet band, then the close with the
        last letter the house sends lying under the lamp.
      */}
      <section id="questions" className={c.questions} aria-labelledby="questions-title">
        <div className={c.qWrap}>
          <h2 id="questions-title" className={c.h2}>
            Questions
          </h2>
          <div className={c.qList}>
            <Faq faqs={faqs} />
          </div>
        </div>
      </section>

      <section id="related" className={c.related} aria-labelledby="related-title">
        <div className={c.rWrap}>
          <h2 id="related-title" className={c.rTitle}>
            Related services and guides
          </h2>
          <OnwardGroups groups={onward} />
        </div>
      </section>

      <section className={c.close} aria-labelledby="close-title" data-page-close="">
        <div className={c.cWrap}>
          <div className={c.copy}>
            <h2 id="close-title" className={c.closeTitle}>
              Tell us about your property.
            </h2>
            <p className={c.closeLead}>A person reads every brief and replies with how we would approach it.</p>
          </div>
          <div className={c.object}>
            <ThankYou />
          </div>
          <div className={c.closeCta}>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </div>
      </section>
    </Page>
  );
}
