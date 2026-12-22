import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-professional-services.module.css";

/*
 * Professional services: a sheet of good paper on a dark desk. The type is
 * set centred, like a letterhead; the enquiry card, its conflict-check seal
 * and the client's private workspace lie at the edges with plenty of air.
 * The only motion is the seal pressed once. Fictional practice, example data.
 */

function Seal() {
  const ring = "CONFLICT CHECK · SCOPE CONFIRMED · ";
  return (
    <svg viewBox="0 0 120 120" className={s.seal} aria-hidden="true" focusable="false">
      <defs>
        <path id="ps-ring" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" />
        <filter id="ps-ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter="url(#ps-ink)">
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" strokeWidth="1" />
        <text fontSize="9.4" letterSpacing="1.6">
          <textPath href="#ps-ring">{ring + ring.slice(0, 3)}</textPath>
        </text>
        <text x="60" y="58" textAnchor="middle" fontSize="13" letterSpacing="1.5" style={{ fontFamily: "var(--font-newsreader)" }}>
          CLEARED
        </text>
        <text x="60" y="72" textAnchor="middle" fontSize="7" letterSpacing="1.2">
          11 · XII · 26
        </text>
      </g>
    </svg>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS}>
      <div className={s.paper}>
        <div className={s.column}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <p className={s.kicker}>{data.eyebrow}</p>
          <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
            <span>{data.title[0]}</span> <em>{data.title[1]}</em>
          </h1>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.ctas}>
            <Button href={data.primary.href} arrow size="lg" className={s.cta}>
              {data.primary.label}
            </Button>
            {data.secondary && (
              <Button href={data.secondary.href} variant="secondary" size="lg" className={s.ghost}>
                {data.secondary.label}
              </Button>
            )}
          </div>
        </div>

        <div className={s.desk}>
          <p className={s.sr}>
            Illustration with example data: an enquiry from a fictional client is fit-scored, cleared by a conflict check and opened as a matter with its own private
            client workspace.
          </p>
          <div className={s.card} aria-hidden="true">
            <div className={s.cardHead}>
              <span>Enquiry · No. 0417</span>
              <span>09:14</span>
            </div>
            <p className={s.cardTitle}>Minority stake sale — valuation and process</p>
            <ul className={s.rows}>
              <li>
                <span>From</span>Mara Ellison, Finch Row Bakeries
              </li>
              <li>
                <span>Fit</span>
                <span style={{ all: "unset" }}>
                  88 / 100 <i className={s.fit} />
                </span>
              </li>
              <li>
                <span>Route</span>Partner · Imogen Hart
              </li>
            </ul>
            <Seal />
          </div>
          <div className={s.folio} aria-hidden="true">
            <div className={s.folioHead}>
              <span>Private workspace</span>
              <span>Matter 2026-031</span>
            </div>
            <p className={s.folioName}>Finch Row Bakeries</p>
            <ul className={s.rows}>
              <li>
                Documents <em>3 files</em>
              </li>
              <li>
                Approvals <em data-you="">Letter · awaiting you</em>
              </li>
              <li>
                Invoices <em>INV-0912 · draft</em>
              </li>
              <li>
                Messages <em>2 from Imogen Hart</em>
              </li>
            </ul>
            <p className={s.folioFoot}>Visible to Mara Ellison · this client only</p>
          </div>
          <p className={s.caption}>An example enquiry becoming a matter: a fictional practice, example data.</p>
        </div>
      </div>
    </section>
  );
}
