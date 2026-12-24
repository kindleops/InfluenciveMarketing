import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Faq, OnwardGroups, Page } from "@/components/kit/Kit";
import { Backdrop, PointerLight } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { fullOffer, serviceLink } from "./links";
import { OfferCard, type OfferWhere } from "./OfferCard";
import { ServiceMap } from "./ServiceMap";
import type { IndustryHub } from "./types";
import s from "./hub.module.css";
import hp from "./premium.module.css";

/*
 * An industry hub page: the company's whole offer for one industry.
 *
 *  1. The hero: what we do for the industry, then the service map, where
 *     each service is shown applied to a business in the industry.
 *  2. How the services connect, through the industry's own artefact.
 *  3. The offer: every published service, grouped by the stage of the
 *     customer's year it serves, each linking on (to the
 *     service-for-industry page where one exists), and each pointing back
 *     to the moment of the map that shows it (./OfferCard.tsx).
 *  4. Questions and the onward index, then the close.
 *
 * Everything industry-specific comes from the definition (./types.ts);
 * this file is shared by every industry that uses the hub.
 */

type Props = {
  def: IndustryHub;
  path: string;
  faqs: { q: string; a: string }[];
  onward: { label: string; links: { label: string; href: string }[] }[];
};

export function IndustryHubPage({ def, path, faqs, onward }: Props) {
  const start = `/start?from=${path}`;
  const moments = def.moments.map((mo) => ({
    id: mo.id,
    label: mo.label,
    setting: mo.setting,
    duration: mo.duration,
    view: mo.view,
    links: mo.services.map((svc) => serviceLink(svc, def.industry)).map((l) => ({ href: l.href, name: l.name })),
  }));
  const offer = fullOffer(def.offer.groups, def.industry);
  // Which moment of the map shows each service, for the offer card's link back to it.
  const where: OfferWhere = Object.fromEntries(def.moments.flatMap((mo) => mo.services.map((svc) => [svc, { id: mo.id, label: mo.label }])));

  return (
    <Page className={def.className}>
      <section className={s.hero} aria-labelledby="hub-title">
        {/* Late light from a tall window, falling across the room behind the stage. */}
        <div className={s.light} aria-hidden="true">
          {def.backdrop ? (
            <div className={s.room} style={{ backgroundImage: `url(${def.backdrop})` }} />
          ) : (
            <div className={s.panes}>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          )}
        </div>
        {/* The premium backdrop (src/components/premium): the fine grid, and its light behind the map. */}
        <Backdrop lightTop="64%" lightLeft="58%" />
        <div className={s.wrap}>
          <div className={s.intro}>
            <div className={`${s.heading} ${hp.heading}`}>
              <p className={s.label}>{def.label}</p>
              <h1 id="hub-title" className={`${s.h1} ${pm.ink} ${pm.rise}`}>
                {def.title[0]} <span className={hp.tone}>{def.title[1]}</span>
              </h1>
            </div>
            <div className={`${s.aside} ${pm.rise}`} style={{ "--d": 1 } as CSSProperties}>
              <p className={s.lead}>{def.lead}</p>
              <div className={s.ctas}>
                <Button href={start} size="lg" arrow>
                  Start a project
                </Button>
                <a href="#offer" className={s.textLink}>
                  Every service
                </a>
              </div>
            </div>
          </div>
          <ServiceMap moments={moments} label={`Services for ${def.label.toLowerCase()}`} />
          <p className={s.note}>{def.note}</p>
          {/* On a phone the way in follows the map, so the map is in the first screen. */}
          <div className={s.phoneCtas}>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </div>
      </section>

      <section id="connect" className={s.connect} aria-labelledby="connect-title">
        <div className={s.connectWrap}>
          <header className={s.connectHead}>
            <h2 id="connect-title" className={s.h2}>
              {def.connect.title}
            </h2>
            <p className={s.sectionLead}>{def.connect.lead}</p>
          </header>
          {def.connect.artefact}
        </div>
      </section>

      <section id="offer" className={s.offer} aria-labelledby="offer-title">
        <PointerLight className={s.wrap}>
          {/* The offer set like a menu card under a lamp: each course a stage of the customer's year. */}
          <OfferCard where={where}>
            <header className={s.offerHead}>
              <h2 id="offer-title" className={s.offerTitle}>
                {def.offer.title}
              </h2>
              <p className={s.offerLead}>{def.offer.lead}</p>
            </header>
            <div className={s.groups}>
              {offer.map((g, i) => (
                <div key={g.title} className={s.group} style={{ "--i": i } as CSSProperties}>
                  <h3 className={s.groupTitle}>{g.title}</h3>
                  {g.line && <p className={s.groupLine}>{g.line}</p>}
                  <ul role="list" className={s.items}>
                    {g.items.map((it) => (
                      <li key={it.service}>
                        <Link href={it.href} className={s.item} data-service={it.service} data-moment={where[it.service]?.id}>
                          {it.name}
                          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                            <path d="M1 6h9.2M6.4 1.8 10.6 6l-4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </OfferCard>
        </PointerLight>
      </section>

      <section id="questions" className={s.questions} aria-labelledby="questions-title">
        <div className={s.qWrap}>
          <h2 id="questions-title" className={s.h2}>
            Questions
          </h2>
          <div className={s.qList}>
            <Faq faqs={faqs} />
          </div>
        </div>
        <div className={`${s.qWrap} ${s.related}`}>
          <h2 className={s.rTitle}>Related</h2>
          <OnwardGroups groups={onward} />
        </div>
      </section>

      <section className={s.close} aria-labelledby="close-title" data-page-close="">
        <div className={s.closeWrap}>
          <h2 id="close-title" className={`${s.closeTitle} ${pm.ink}`}>
            {def.close.title}
          </h2>
          <p className={s.closeBody}>{def.close.body}</p>
          <div className={s.ctas}>
            <Button href={start} size="lg" arrow>
              Start a project
            </Button>
          </div>
        </div>
      </section>
    </Page>
  );
}
