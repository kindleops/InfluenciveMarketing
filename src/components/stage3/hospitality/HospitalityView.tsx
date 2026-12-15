import Link from "next/link";
import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import type { Faq } from "@/content/commercial/types";
import { faqLd } from "@/seo/jsonld";
import { JsonLd } from "@/components/seo/blocks";
import { Hero, type Crumb } from "./Hero";
import { Reservations } from "./Reservations";
import { Concierge } from "./Concierge";
import { Journey } from "./Journey";
import { Backstage } from "./Backstage";
import s from "./view.module.css";

/*
 * Hospitality & luxury: the approved flagship (reviewed at /preview/hospitality),
 * live at /industries/hospitality-luxury. One view for both, so the review page
 * and the live page cannot drift. The live page passes its breadcrumb trail,
 * its FAQ (marked up as FAQPage, as before) and its onward links ("Keep
 * reading", services and markets for the industry); the site's shared close
 * follows the view there, so the view's own closing image carries no button.
 *
 * Claims: nothing here asserts a law, a regulation, a platform rule or a
 * statistic. Where the rules matter (price display, rate clauses in
 * distribution contracts, consent for guest data), the copy says what a
 * property should check with its own counsel. Wrenmoor House, its guests and
 * its staff are fictional, and every figure, time and name is example data.
 */

const P = "/stage3/hospitality/";

const CONTENTS = [
  { n: "I", id: "reservations", t: "Reservations" },
  { n: "II", id: "concierge", t: "The concierge" },
  { n: "III", id: "journey", t: "One stay, end to end" },
  { n: "IV", id: "behind", t: "Behind the door" },
  { n: "V", id: "build", t: "What we build" },
];

const BUILD = [
  { t: "An editorial website and booking engine", d: "The house in its own voice, fast on a phone and generous on a large screen, with total prices shown and a booking path that never feels handed to another company." },
  { t: "One guest record", d: "Booking, stay and preference data joined into a single consented record, with rules for sensitive notes and for who on the team may see them." },
  { t: "Reservations that hold, then confirm", d: "Availability and stay rules shown plainly, alternatives offered instead of a dead end, and holds that a reservations person confirms." },
  { t: "A concierge desk", d: "Requests read and drafted from what the house already knows, routed to the person who decides, and never sent to a guest unconfirmed." },
  { t: "Letters before arrival and after", d: "A few messages that prove the house listened, written from the guest record and sent only with consent." },
  { t: "Search for the house's own name", d: "Metasearch with a direct rate and brand search defended, so agencies do not collect demand the property created." },
  { t: "Reporting on net revenue", d: "Every channel judged after commission, media and fees, with direct share, return guests and profile completeness tracked by month." },
];

const MEASURE = [
  { t: "Direct booking share", d: "Room and experience revenue booked direct, by month and season: the clearest sign the relationship is coming home." },
  { t: "Net revenue per channel", d: "Revenue after commission, media and fees, so an agency booking and a direct one are compared fairly." },
  { t: "Return guests", d: "How many guests come back within a year, and how many of those book direct, counted from the guest record." },
  { t: "Profile completeness", d: "How many arriving guests have an arrival time, preferences and consent recorded before they reach the door." },
  { t: "Enquiry response", d: "Time to a first reply for weddings, private hire, itineraries and membership, and how many become bookings." },
];

const PLAN = [
  { t: "Map the journey and the data", w: [1, 3], d: "How guests find, book, arrive and return, and where their details live today." },
  { t: "One guest record", w: [2, 6], d: "Booking, stay and preference data joined, with rules for sensitive notes." },
  { t: "Make direct the better path", w: [4, 9], d: "Booking engine speed, price clarity, direct-only benefits, brand search." },
  { t: "Letters, concierge and the editorial site", w: [8, 13], d: "Pre-arrival and return messages, the concierge desk, the pages and imagery." },
];

/** The question only this page asks, shown with the industry's FAQ (third,
    after sensitive notes). It describes how the demos above behave, so it
    stays out of the FAQPage markup, which carries the industry's FAQ alone. */
const SYSTEM_FAQ: Faq = { q: "Does the system answer guests on its own?", a: "Not in what we build for hospitality. It reads, checks and drafts; a person confirms before anything reaches a guest. Requests it does not recognise go to a person with no draft at all." };

function Still({ name, alt, className, sizes = "100vw" }: { name: string; alt: string; className?: string; sizes?: string }) {
  return (
    <picture className={className}>
      <source srcSet={`${P}${name}-1200.avif 1200w, ${P}${name}-2400.avif 2400w`} sizes={sizes} type="image/avif" />
      <img src={`${P}${name}.jpg`} alt={alt} width={2400} height={1350} loading="lazy" decoding="async" />
    </picture>
  );
}


type Link2 = { href: string; label: string };
export type Onward = {
  /** "Keep reading": the industry's related pages, one ruled line each. */
  related: { path: string; kind: string; title: string; summary: string }[];
  /** Services published for this industry, and the markets that serve it. */
  services: Link2[];
  markets: Link2[];
  /** Questions about the industry, each answered on its own page. */
  answers: { href: string; label: string; text: string }[];
  industry: string;
};

type Props = {
  /** The live page's breadcrumb trail (shown in place of the hero's kicker). */
  crumbs?: Crumb[];
  /** The industry's FAQ. With `faqSchema` it is marked up as FAQPage. */
  faqs: Faq[];
  faqSchema?: boolean;
  /** The live page's onward links, set in the house's paper after the FAQ. */
  onward?: Onward;
  /** The closing image's own "Start a project" link: on where the page has
      no other close (the review page), off where the site's close follows. */
  closeAction?: boolean;
};

function OnwardGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.onGroup}>
      <p className={s.onLabel}>{label}</p>
      {children}
    </div>
  );
}

export function HospitalityView({ crumbs, faqs, faqSchema = false, onward, closeAction = true }: Props) {
  const shownFaqs = [...faqs.slice(0, 2), SYSTEM_FAQ, ...faqs.slice(2)];
  return (
    <div className={s.page}>
      <Hero crumbs={crumbs} />

      {/* ---- Prologue ---- */}
      <section className={s.prologue} aria-labelledby="prologue-title">
        <div className={s.wrap}>
          <div className={s.proMain}>
            <p className={s.eyebrow}>Hotels, members&apos; clubs, travel and premium brands</p>
            <h2 id="prologue-title" className={s.proTitle}>
              A guest who books through an agency arrives as a stranger.
            </h2>
            <div className={s.proBody}>
              <p>
                Agencies bring guests a property could not reach alone, and they keep the relationship. The house often has no consented email, no record of what the guest liked and no easy way to ask them back. The arrival time sits in an inbox, the allergy note in the restaurant system and the room preference in someone&apos;s memory, so the second stay starts from nothing.
              </p>
              <p>
                Growing direct share is less about fighting the agencies than making the direct path the better one: a fast booking engine with total prices, something only direct guests receive, replies the same evening, and a team that remembers. The rules around it differ by country and change: how a total price and mandatory fees must be shown, what a distribution contract may say about the rates a house offers on its own site, and what consent a guest&apos;s email and preference notes need. A property settles those with its own counsel, for the places it sells to, before a booking flow or a campaign is built. Dietary, medical and accessibility notes deserve stricter care than a mailing list in any case. We plan around those answers from the first week.
              </p>
            </div>
          </div>
          <nav className={s.contents} aria-label="On this page">
            <p className={s.contentsHead}>Contents</p>
            <ol>
              {CONTENTS.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`}>
                    <span className={s.cn}>{c.n}</span>
                    <span className={s.ct}>{c.t}</span>
                    <span className={s.cl} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
            <p className={s.contentsNote}>Each chapter is a working example with synthetic data, built around one fictional house and one fictional guest.</p>
          </nav>
        </div>
      </section>

      {/* ---- I. Reservations ---- */}
      <section id="reservations" className={s.chapterKey} aria-labelledby="res-title">
        <div className={s.keyArt}>
          <Still name="key-304" alt="A brass room key with an engraved fob for Room 304 on a green leather desk, beside a welcome card from Wrenmoor House, a fictional hotel." />
        </div>
        <div className={s.keyCopy}>
          <p className={s.chapNum}>Chapter I</p>
          <h2 id="res-title" className={s.chapTitle}>
            Booking direct should be the better way to book.
          </h2>
          <p className={s.chapLede}>
            Clear availability, the house&apos;s own rules said plainly, a better date offered instead of a dead end, and a hold that a person confirms. Try a Saturday, or the weekend of the wedding.
          </p>
        </div>
      </section>
      <section className={s.resStage} aria-label="Reservations example">
        <div className={s.wrapWide}>
          <Reservations />
        </div>
      </section>

      {/* ---- II. Concierge ---- */}
      <section id="concierge" className={s.concierge} aria-labelledby="con-title">
        <div className={s.wrapWide}>
          <header className={s.conHead}>
            <p className={s.chapNum}>Chapter II</p>
            <h2 id="con-title" className={s.chapTitle}>
              Every request becomes an arrangement a person confirms.
            </h2>
            <p className={s.chapLede}>
              The system reads what the guest asks for, checks it against her card, the room plan and the kitchen, and drafts the arrangement. The concierge, the porter or the chef decides. Write anything as the guest; what it cannot read goes to a person untouched.
            </p>
          </header>
          <Concierge />
        </div>
      </section>

      {/* ---- III. Journey ---- */}
      <section id="journey" className={s.roomBand} aria-labelledby="jour-title">
        <Still name="room-304" className={s.roomArt} alt="Room 304 at Wrenmoor House, a fictional hotel: late afternoon sun through a tall sash window lays the glazing bars across the rug and the foot of the bed; garden flowers stand by the window and a fire is laid, unlit, in the marble fireplace." />
        <div className={s.roomCopy}>
          <p className={s.chapNum}>Chapter III</p>
          <h2 id="jour-title" className={s.chapTitle}>
            One stay, end to end.
          </h2>
          <p className={s.chapLede}>Room 304, late afternoon. How it came to be hers: seven moments from her first letter to her return a year later, and the card that remembers each one.</p>
        </div>
      </section>
      <section className={s.journey} aria-label="The guest journey example">
        <div className={s.wrapWide}>
          <Journey />
        </div>
      </section>

      {/* ---- IV. Behind the door ---- */}
      <section id="behind" className={s.behind} aria-labelledby="beh-title">
        <div className={s.wrapWide}>
          <header className={s.behHead}>
            <p className={s.chapNum}>Chapter IV</p>
            <h2 id="beh-title" className={s.chapTitle}>
              Behind the door, the evening runs on handoffs.
            </h2>
            <p className={s.chapLede}>
              The system prepares, routes and watches the clock; people accept, decide and do. Move through Friday evening, then delay her flight and watch the evening rewrite itself, every change landing with a named role.
            </p>
          </header>
          <Backstage />
        </div>
      </section>

      {/* ---- V. What we build ---- */}
      <section id="build" className={s.build} aria-labelledby="build-title">
        <div className={s.wrap}>
          <div className={s.buildHead}>
            <p className={s.chapNumDark}>Chapter V</p>
            <h2 id="build-title" className={s.buildTitle}>
              What we build for a house.
            </h2>
            <p className={s.buildLede}>Seven pieces, planned together so the guest meets one house at every step. Most engagements begin with two or three of them.</p>
          </div>
          <ol className={s.buildList}>
            {BUILD.map((b, i) => (
              <li key={b.t}>
                <span className={s.bn}>{["I", "II", "III", "IV", "V", "VI", "VII"][i]}</span>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="plan" className={s.measures} aria-label="Measures and the first thirteen weeks">
        <div className={s.wrap}>
          <div className={s.twoCol}>
            <div>
              <h3 className={s.subTitle}>How a house knows it is working</h3>
              <dl className={s.measure}>
                {MEASURE.map((m) => (
                  <div key={m.t}>
                    <dt>{m.t}</dt>
                    <dd>{m.d}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className={s.subTitle}>The first thirteen weeks</h3>
              <div className={s.plan}>
                <div className={s.planWeeks} aria-hidden="true">
                  {Array.from({ length: 13 }, (_, i) => (
                    <span key={i}>{i + 1}</span>
                  ))}
                </div>
                <ol className={s.planList}>
                  {PLAN.map((p) => (
                    <li key={p.t} className={s.planRow}>
                      <span className={s.planBar} style={{ gridColumn: `${p.w[0]} / ${p.w[1] + 1}` }} aria-hidden="true" />
                      <p className={s.planText}>
                        <b>{p.t}</b> <span>Weeks {p.w[0]} to {p.w[1]}.</span> {p.d}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className={s.faqBand} aria-labelledby="faq-title">
        {faqSchema && <JsonLd data={faqLd(faqs)} />}
        <div className={s.wrap}>
          <div className={s.faq}>
            <h2 id="faq-title" className={s.subTitle}>Questions houses ask</h2>
            {shownFaqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {onward && (onward.related.length > 0 || onward.services.length > 0 || onward.markets.length > 0 || onward.answers.length > 0) && (
        <section id="related" className={s.onward} aria-labelledby="related-title">
          <div className={s.wrap}>
            <h2 id="related-title" className={s.subTitle}>
              Keep reading
            </h2>
            {onward.answers.length > 0 && (
              <OnwardGroup label="Answers">
                <ul className={s.onRows} role="list">
                  {onward.answers.map((q) => (
                    <li key={q.href}>
                      <Link href={q.href} className={s.onRow}>
                        <span className={s.onTitle}>{q.label}</span>
                        <span className={s.onText}>{q.text}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className={s.onMore}>
                  <Link href="/answers">All answers</Link>
                </p>
              </OnwardGroup>
            )}
            {onward.services.length > 0 && (
              <OnwardGroup label={`Services for ${onward.industry}`}>
                <ul className={s.onInline} role="list">
                  {onward.services.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </OnwardGroup>
            )}
            {onward.markets.length > 0 && (
              <OnwardGroup label={`Key markets for ${onward.industry}`}>
                <ul className={s.onInline} role="list">
                  {onward.markets.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </OnwardGroup>
            )}
            {onward.related.length > 0 && (
              <ul className={s.onRows} role="list" aria-label="Related pages">
                {onward.related.map((e) => (
                  <li key={e.path}>
                    <Link href={e.path} className={s.onRow}>
                      <span className={s.onKind}>{e.kind}</span>
                      <span className={s.onTitle}>{e.title}</span>
                      <span className={s.onText}>{e.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* ---- Closing ---- */}
      <section className={s.closing} aria-labelledby="close-title">
        <picture className={s.closeArt}>
          <source srcSet={`${P}door-night-1200.avif 1200w, ${P}door-night-2400.avif 2400w`} sizes="(max-aspect-ratio: 4/5) 220vh, 100vw" type="image/avif" />
          <img src={`${P}door-night.jpg`} alt="" width={2400} height={1350} loading="lazy" decoding="async" />
        </picture>
        <div className={s.closeShade} aria-hidden="true" />
        <div className={s.closeCopy}>
          <h2 id="close-title" className={s.closeTitle}>
            Tell us about your house.
          </h2>
          <p className={s.closeLede}>
            A hotel, a club, a collection of villas or a brand with private clients. {brand.name} plans and builds the reservations, the guest record, the concierge desk and the site around them, and starts wherever the guest is being lost today.
          </p>
          {closeAction && (
            <Link href="/start" className={s.closeCta}>
              Start a project
            </Link>
          )}
          <p className={s.closeFine}>Wrenmoor House, its guests and its staff are fictional. Every figure, time and name on this page is example data.</p>
        </div>
      </section>
    </div>
  );
}
