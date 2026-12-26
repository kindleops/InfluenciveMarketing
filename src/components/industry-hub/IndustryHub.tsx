import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Close, Onward, Optic, Questions, Room } from "@/components/optic/Optic";
import { Still } from "@/components/optic/Opening";
import { Dock } from "@/components/optic/industry/Dock";
import o from "@/components/optic/optic.module.css";
import { INDUSTRY_STILL, photograph } from "@/components/optic/stills";
import { fullOffer, serviceLink } from "./links";
import { OfferCard, type OfferWhere } from "./OfferCard";
import { ServiceMap } from "./ServiceMap";
import type { IndustryHub } from "./types";
import s from "./hub.module.css";

/*
 * An industry hub page: the company's whole offer for one industry.
 *
 *  1. The industry's photograph with the title in its quiet part, and the
 *     service map laid over its foot: each service shown at work in a
 *     business of the industry.
 *  2. How the services connect, through the industry's own artefact at life
 *     size.
 *  3. The offer, headed by a picture from inside the industry: an index in
 *     large type, every published service under the stage of the customer's
 *     year it serves, each linking on and pointing back to the moment of the
 *     map that shows it (./OfferCard.tsx).
 *  4. Questions, the links the page owes, and the close.
 *
 * Everything industry-specific comes from the definition (./types.ts).
 */
type Props = {
  def: IndustryHub;
  path: string;
  faqs: { q: string; a: string }[];
  onward: { label: string; links: { label: string; href: string }[] }[];
};

const PARTS = [
  { id: "connect", label: "Guest record" },
  { id: "offer", label: "Services" },
  { id: "questions", label: "Questions" },
];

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
  const photo = photograph(INDUSTRY_STILL[def.industry]);
  const offer = fullOffer(def.offer.groups, def.industry);
  // Which moment of the map shows each service, for the way back to it from the offer.
  const where: OfferWhere = Object.fromEntries(def.moments.flatMap((mo) => mo.services.map((svc) => [svc, { id: mo.id, label: mo.label }])));

  return (
    <Optic className={def.className}>
      <section className={`${o.room} ${s.opening}`} data-ground="void" data-pictured={photo ? "" : undefined} aria-labelledby="page-title">
        <div className={s.first}>
          <div className={`${o.wrap} ${s.words}`}>
            <h1 id="page-title" className={o.headline}>
              {def.title.join(" ")}
            </h1>
            <p className={o.lede}>{def.lead}</p>
            <div className={`${o.actions} ${s.actions}`}>
              <Button href={start} size="lg" arrow>
                Start a project
              </Button>
              <a href="#offer" className={o.link}>
                Every service
              </a>
            </div>
          </div>
          {photo && (
            <div className={s.scene}>
              <Still still={photo.still} alt={photo.alt} soft={photo.soft} tall="(max-width: 43.6875em)" first className={s.object} />
            </div>
          )}
        </div>
        <div className={`${o.wrap} ${s.work}`}>
          <ServiceMap moments={moments} label={`Services for ${def.label.toLowerCase()}`} />
          <p className={`${o.fine} ${s.note}`}>{def.note}</p>
        </div>
      </section>

      <Room id="connect" ground="porcelain" tight aria-labelledby="connect-title">
        <div className={o.wrap}>
          <header className={s.head}>
            <h2 id="connect-title" className={o.headline}>
              {def.connect.title}
            </h2>
            <p className={o.lede}>{def.connect.lead}</p>
          </header>
          {def.connect.artefact}
        </div>
      </Room>

      <Room id="offer" tight className={def.offer.picture ? s.inside : undefined} aria-labelledby="offer-title">
        {def.offer.picture && (
          <picture className={s.view}>
            <source type="image/avif" srcSet={def.offer.picture.avif} sizes="100vw" />
            <img src={def.offer.picture.src} alt={def.offer.picture.alt} width={def.offer.picture.w} height={def.offer.picture.h} loading="lazy" decoding="async" />
          </picture>
        )}
        <div className={o.wrap}>
          <OfferCard where={where}>
            <header className={s.head}>
              <h2 id="offer-title" className={o.headline}>
                {def.offer.title}
              </h2>
              <p className={o.lede}>{def.offer.lead}</p>
            </header>
            {offer.map((g, i) => (
              <div key={g.title} className={s.group} style={{ "--i": i } as CSSProperties}>
                <h3 className={o.title}>{g.title}</h3>
                {g.line && <p className={o.body}>{g.line}</p>}
                <ul role="list">
                  {g.items.map((it) => (
                    <li key={it.service}>
                      <Link href={it.href} data-service={it.service} data-moment={where[it.service]?.id}>
                        {it.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </OfferCard>
        </div>
      </Room>

      <Room id="questions" ground="porcelain" tight aria-labelledby="faq-title">
        <Questions title={`What ${def.who} ask first`} faqs={faqs} />
      </Room>

      <Room id="related" tight aria-labelledby="more-title">
        <Onward groups={onward} />
      </Room>
      <Close title={def.close.title} lead={def.close.body} href={start} sun={34} />
      <Dock parts={PARTS} href={start} />
    </Optic>
  );
}
