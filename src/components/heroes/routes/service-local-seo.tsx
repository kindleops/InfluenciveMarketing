"use client";

import { useState, type CSSProperties } from "react";
import localFont from "next/font/local";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-local-seo.module.css";

/*
 * Local SEO: a printed town map fills the screen. A grid of search points
 * sits around one fictional shop; pick a search term in the cartouche and
 * the grid re-inks outward from the shop, the way map results change with
 * where the searcher stands.
 */

/* Serif faces, not preloaded (see pages/fonts.ts). */
const display = localFont({
  src: [
    { path: "../../../fonts/instrument-serif-latin-400-normal.woff2", style: "normal", weight: "400" },
    { path: "../../../fonts/instrument-serif-latin-400-italic.woff2", style: "italic", weight: "400" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
const reading = localFont({
  src: [
    { path: "../../../fonts/newsreader-latin-var.woff2", style: "normal", weight: "200 800" },
    { path: "../../../fonts/newsreader-latin-var-italic.woff2", style: "italic", weight: "200 800" },
  ],
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
const FONTS = { "--ls-display": display.style.fontFamily, "--ls-text": reading.style.fontFamily } as CSSProperties;

const PIN = { x: 930, y: 430 };
const COLS = 7;
const ROWS = 5;
const TERMS = [
  { id: "florist", label: "florist", base: 1, slope: 2.1, west: 2.4 },
  { id: "wedding", label: "wedding flowers", base: 1, slope: 1.3, west: 0.6 },
  { id: "sameday", label: "same-day delivery", base: 2, slope: 3.6, west: 3.2 },
] as const;
type TermId = (typeof TERMS)[number]["id"];

/* Deterministic example rank at grid point (c, r) for a term. */
function rank(c: number, r: number, t: (typeof TERMS)[number]) {
  const dc = c - 3;
  const dr = r - 2;
  const dist = Math.hypot(dc, dr);
  const jitter = (((c * 7 + r * 13 + t.base * 5) % 5) - 2) * 0.6;
  const rival = dc < 0 ? -dc * t.west * 0.6 : 0; // a competitor holds the west side
  return Math.max(1, Math.min(21, Math.round(t.base + dist * t.slope + rival + jitter)));
}
function band(n: number) {
  return n <= 3 ? "a" : n <= 10 ? "b" : n <= 20 ? "c" : "d";
}

/* Building blocks: a seeded lattice, painted under the river and roads. */
const BLOCKS: [number, number, number, number][] = [];
for (let i = 0; i < 26; i++)
  for (let j = 0; j < 14; j++) {
    const h = (i * 73 + j * 151) % 97;
    if (h % 5 === 0) continue;
    BLOCKS.push([i * 58 + (h % 9), j * 62 + ((h * 3) % 11), 30 + (h % 18), 24 + ((h * 7) % 20)]);
  }

export default function Hero({ data }: { data: HeroData }) {
  const [term, setTerm] = useState<TermId>("florist");
  const t = TERMS.find((x) => x.id === term)!;
  const cells = Array.from({ length: COLS * ROWS }, (_, k) => {
    const c = k % COLS;
    const r = Math.floor(k / COLS);
    return { c, r, x: PIN.x + (c - 3) * 96, y: PIN.y + (r - 2) * 92, n: rank(c, r, t), d: Math.hypot(c - 3, r - 2) };
  });
  const top3 = cells.filter((x) => x.n <= 3).length;
  const top10 = cells.filter((x) => x.n <= 10).length;

  return (
    <section aria-labelledby="page-title" className={s.hero} style={FONTS}>
      <div className={s.map}>
        <svg viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Example map of a fictional town, Hollin Bridge, with a grid of ${COLS * ROWS} search points around a flower shop. For “${t.label}” the shop ranks in the top 3 at ${top3} points.`}>
          <rect width="1440" height="820" className={s.land} />
          <g className={s.contours}>
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M${1440 - i * 40} ${20 + i * 34}C${1240 - i * 30} ${60 + i * 50} ${1180 - i * 20} ${200 + i * 30} ${1440 - i * 10} ${280 + i * 46}`} />
            ))}
          </g>
          <g className={s.blocks}>
            {BLOCKS.map(([x, y, w, h], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} />
            ))}
          </g>
          <path className={s.park} d="M1150 560h250v200h-250zM560 640l110-30 40 90-120 50z" />
          <path id="sd-river-label" fill="none" d="M300 860C380 760 480 650 560 560S760 380 900 320 1120 140 1180 -20" />
          <path className={s.river} d="M1180 -20C1120 140 1040 260 900 320S640 470 560 560 380 760 300 860" />
          <path className={s.riverEdge} d="M1180 -20C1120 140 1040 260 900 320S640 470 560 560 380 760 300 860" />
          <g className={s.roadCase}>
            <path d="M0 430H1440M1060 0V820M200 0L700 820M600 140C800 200 1100 160 1440 220M760 820C820 640 980 600 1440 640" />
          </g>
          <g className={s.road}>
            <path d="M0 430H1440M1060 0V820M200 0L700 820M600 140C800 200 1100 160 1440 220M760 820C820 640 980 600 1440 640" />
          </g>
          <g className={s.lane}>
            <path d="M840 0V820M1260 0V820M600 300H1440M700 560H1440M960 220L1240 760" />
          </g>
          <path className={s.rail} d="M0 92C400 120 900 60 1440 110" />
          <path className={s.railTies} d="M0 92C400 120 900 60 1440 110" />
          <text className={s.town} x="1250" y="64" textAnchor="middle">
            HOLLIN BRIDGE
          </text>
          <text className={s.water}>
            <textPath href="#sd-river-label" startOffset="30%">
              River Lessel
            </textPath>
          </text>
          <text className={s.street} x="1350" y="422" textAnchor="end">
            HIGH STREET
          </text>
          <text className={s.street} x="1072" y="740">
            STATION ROAD
          </text>
          <text className={s.parkLabel} x="1275" y="740" textAnchor="middle">
            Hollin Park
          </text>

          <g className={s.grid} data-term={term}>
            {cells.map((x) => (
              <g key={`${x.c}-${x.r}`} className={s.cell} data-band={band(x.n)} transform={`translate(${x.x} ${x.y})`} style={{ transitionDelay: `${Math.round(x.d * 70)}ms` }}>
                <rect x="-17" y="-17" width="34" height="34" rx="2" />
                <text y="4" textAnchor="middle">
                  {x.n > 20 ? "20+" : x.n}
                </text>
              </g>
            ))}
          </g>
          <g className={s.rival} transform="translate(690 476)">
            <path d="M0 -9L9 0L0 9L-9 0Z" />
            <text y="28" textAnchor="middle">
              Rival florist
            </text>
          </g>
          <g className={s.pin} transform={`translate(${PIN.x} ${PIN.y})`}>
            <circle key={term} r="30" className={s.ring} />
            <circle r="11" />
            <text y="-26" textAnchor="middle">
              Fernhill Flowers
            </text>
          </g>
        </svg>
        <p className={s.mapNote}>Example data · illustrative model, not search data</p>
      </div>

      <div className={s.cartouche}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <p className={s.sheet}>Sheet 01 · Hollin Bridge · a fictional town</p>
        <h1 id="page-title" className={s.title}>
          <span>{data.title[0]}</span> <em>{data.title[1]}</em>
        </h1>

        <div className={s.key}>
          <p className={s.keyHead} id="sd-term-label">
            Search term
          </p>
          <div className={s.terms} role="group" aria-labelledby="sd-term-label">
            {TERMS.map((x) => (
              <button key={x.id} type="button" aria-pressed={term === x.id} onClick={() => setTerm(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
          <ul className={s.scale} aria-label="Map position at each search point">
            <li data-band="a">1–3</li>
            <li data-band="b">4–10</li>
            <li data-band="c">11–20</li>
            <li data-band="d">20+</li>
          </ul>
          <p className={s.readout} aria-live="polite">
            “{t.label}”: top 3 at <strong>{top3}</strong> of 35 points, top 10 at <strong>{top10}</strong>.
          </p>
        </div>

        <p className={s.lead}>{data.lead}</p>
        <div className={s.ctas}>
          <Button href={data.primary.href} arrow className={s.primary}>
            {data.primary.label}
          </Button>
          {data.secondary && (
            <Button href={data.secondary.href} variant="ghost" arrow className={s.ghost}>
              {data.secondary.label}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
