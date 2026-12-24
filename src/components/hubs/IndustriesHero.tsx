import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop, PointerLight } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import s from "./IndustriesHero.module.css";

/*
 * /industries: a specimen wall. The index is the story: eleven industries,
 * each cut as a swatch of the material its own page is drawn in (survey
 * plat, letterhead, dispatch board, release line, commerce cover, engraved
 * plate, redaction line, footnote, call band, appointment book, wall of
 * doors). Each swatch is a real link; hover or focus slides its thesis up
 * in its own ink. The twelfth cell is the key down to the full index.
 * Server-rendered, CSS-only motion: swatches are laid down once in order.
 */

export type IndustrySwatch = { slug: string; name: string; thesis: string };

/* The order of the wall: material by material, light and dark alternating. */
export const WALL_ORDER = [
  "real-estate",
  "professional-services",
  "home-services",
  "b2b-saas",
  "ecommerce",
  "hospitality-luxury",
  "healthcare",
  "fintech",
  "law-firms",
  "dental-medical-practices",
  "multi-location",
];

const MOTIF: Record<string, ReactNode> = {
  "real-estate": (
    <svg viewBox="0 0 200 200" preserveAspectRatio="none" focusable="false">
      <path d="M-10 150 C40 120 70 150 120 118 S190 96 220 110" />
      <path d="M-10 176 C50 146 80 176 130 142 S195 126 220 138" />
      <path data-k="lot" d="M96 40 L168 52 L160 104 L88 92 Z" />
      <path data-k="lot" d="M128 46 L120 98" />
      <circle cx="126" cy="72" r="4" />
    </svg>
  ),
  "professional-services": (
    <>
      <i />
      <i />
      <i />
    </>
  ),
  "home-services": (
    <>
      <i />
      <i />
      <i />
      <i />
      <b />
    </>
  ),
  "b2b-saas": (
    <svg viewBox="0 0 200 100" preserveAspectRatio="none" focusable="false">
      <path data-k="area" d="M0 92 L30 92 L30 80 L62 80 L62 70 L96 70 L96 48 L132 48 L132 34 L168 34 L168 14 L200 14 L200 100 L0 100 Z" />
      <path d="M0 92 L30 92 L30 80 L62 80 L62 70 L96 70 L96 48 L132 48 L132 34 L168 34 L168 14 L200 14" />
    </svg>
  ),
  ecommerce: (
    <>
      <i />
      <i />
      <i />
    </>
  ),
  "hospitality-luxury": (
    <svg viewBox="0 0 160 80" preserveAspectRatio="none" focusable="false">
      <path data-k="gold" d="M0 6 H160 M0 10 H160" />
      {[0, 1, 2, 3, 4].map((k) => (
        <path key={k} d={`M${8 + k * 30} 78 V40 A12 12 0 0 1 ${32 + k * 30} 40 V78`} />
      ))}
      <path d="M0 78 H160" />
    </svg>
  ),
  healthcare: (
    <>
      <i />
      <i />
      <i />
    </>
  ),
  fintech: (
    <>
      <i>
        Growth<sup>1</sup>
      </i>
      <i />
      <i />
    </>
  ),
  "law-firms": (
    <>
      <i />
      <i />
      <i />
    </>
  ),
  "dental-medical-practices": (
    <>
      <i />
      <i />
      <i />
    </>
  ),
  "multi-location": (
    <span className={s.doors}>
      {Array.from({ length: 12 }, (_, k) => (
        <b key={k} data-lit={k === 8 ? "" : undefined} />
      ))}
    </span>
  ),
};

export function IndustriesHero({
  crumbs,
  title,
  lead,
  swatches,
  indexHref,
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  swatches: IndustrySwatch[];
  indexHref: string;
}) {
  const n = swatches.length;
  return (
    <section aria-labelledby="page-title" className={s.root}>
      {/* The premium backdrop (src/components/premium): the grid, and its light behind the wall. */}
      <Backdrop lightTop="72%" />
      <div className={`container ${s.inner}`}>
        <div className={s.top}>
          <HeroCrumbs crumbs={crumbs} />
          <p className={s.mark}>Specimen index · {n} industries · one system</p>
        </div>

        <div className={s.band}>
          <h1 id="page-title" className={`${s.title} ${pm.ink} ${pm.rise}`}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h1>
          <div className={s.side}>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href="/start" arrow size="lg">
                Start a project
              </Button>
            </div>
          </div>
        </div>

        <PointerLight className={s.wallWrap}>
          <ul className={s.wall} aria-label="Industries">
            {swatches.map((w, i) => (
              <li key={w.slug}>
                <Link href={`/industries/${w.slug}`} className={s.tile} data-m={w.slug} data-spot="" style={{ "--i": i } as CSSProperties}>
                  <span className={s.motif} aria-hidden="true">
                    {MOTIF[w.slug]}
                  </span>
                  <span className={s.no} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={s.name}>{w.name}</span>
                  <span className={s.thesis}>{w.thesis}</span>
                </Link>
              </li>
            ))}
            <li>
              <a href={indexHref} className={s.key}>
                <span className={s.keyHead}>Key</span>
                <span className={s.keyBody}>
                  <strong>Every page, one line each.</strong>
                  <span>
                    Browse all {n}
                    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true" focusable="false">
                      <path d="M7 1v11.2M2.2 7.6 7 12.4l4.8-4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </span>
              </a>
            </li>
          </ul>
        </PointerLight>
      </div>
    </section>
  );
}
