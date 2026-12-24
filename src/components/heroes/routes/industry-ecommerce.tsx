"use client";

import { useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-ecommerce.module.css";

/*
 * Ecommerce: a boutique at dusk, composed like a magazine cover. One piece,
 * lit from above, holds the centre; the headline takes two opposite corners.
 * Choose a glaze (discovery); hover, focus or tap a detail on the shelf and
 * the system behind it shows: payments, inventory, fulfillment, marketing,
 * retention. Fictional brand, example data.
 */

type Sys = "mkt" | "pay" | "inv" | "ful" | "ret";
type Glaze = "tide" | "ember" | "moss" | "chalk";
const GLAZES: { id: Glaze; name: string; c: string; left: number }[] = [
  { id: "tide", name: "Tide", c: "#3f8791", left: 6 },
  { id: "ember", name: "Ember", c: "#c9633a", left: 3 },
  { id: "moss", name: "Moss", c: "#7d8a52", left: 9 },
  { id: "chalk", name: "Chalk", c: "#e9e2d5", left: 12 },
];

const SPOTS: { id: Sys; side: "l" | "r"; x: number; y: number; label: (g: (typeof GLAZES)[number]) => string; sys: string; state: string; body: (g: (typeof GLAZES)[number]) => string }[] = [
  { id: "mkt", side: "l", x: -2, y: 14, label: (g) => `New glaze · ${g.name}`, sys: "Marketing", state: "Thu email · social set", body: () => "Featured in Thursday's email and a paid social set; the creative is tested in pairs, judged on margin, not clicks." },
  { id: "pay", side: "r", x: 100, y: 28, label: () => "$68.00 · Add to bag", sys: "Payments", state: "authorized · $68.00", body: () => "Card authorized and fraud-checked in the checkout; settles Friday. Refunds and disputes land in the same ledger." },
  { id: "inv", side: "l", x: -6, y: 50, label: (g) => `${g.left} left in ${g.name}`, sys: "Inventory", state: "North 1 · City 5", body: (g) => `${g.left} across two stockrooms, synced every five minutes. A reorder is drafted at 4 and waits for a buyer to approve.` },
  { id: "ful", side: "r", x: 104, y: 60, label: () => "Ships tomorrow", sys: "Fulfillment", state: "bin A-04-4 · wave 3", body: () => "Bin A-04-4, pick wave 3, ground service 3–5 days. The promise on the page is read from the warehouse, not typed in." },
  { id: "ret", side: "r", x: 97, y: 80, label: () => "Care guide after delivery", sys: "Retention", state: "day 2 · day 9 · day 60", body: () => "Care guide on day 2, a review request on day 9, a refill of the matching glaze on day 60, if they have not reordered." },
];

function Vase() {
  const body =
    "M120 20H180C178 40 172 60 172 110C172 150 250 180 252 250C254 330 244 410 222 470C214 492 200 500 180 502H120C100 500 86 492 78 470C56 410 46 330 48 250C50 180 128 150 128 110C128 60 122 40 120 20Z";
  return (
    <svg viewBox="0 0 300 540" className={s.vase} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="ec-body">
          <path d={body} />
        </clipPath>
        <linearGradient id="ec-glaze" className={s.glaze} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--g1)" }} />
          <stop offset="1" style={{ stopColor: "var(--g2)" }} />
        </linearGradient>
        <linearGradient id="ec-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id="ec-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="506" rx="150" ry="18" fill="url(#ec-shadow)" />
      <g clipPath="url(#ec-body)">
        <rect width="300" height="540" fill="#c9a98a" />
        <path d="M0 398C40 410 80 386 120 402S200 388 240 404S290 396 300 400V0H0Z" fill="url(#ec-glaze)" />
        {/* Clay speckle below the glaze line. */}
        {Array.from({ length: 26 }, (_, i) => (
          <circle key={i} cx={70 + ((i * 53) % 160)} cy={420 + ((i * 29) % 74)} r={1.1} fill="#8a6a4e" />
        ))}
        <rect width="300" height="540" fill="url(#ec-shade)" />
      </g>
      <ellipse cx="150" cy="21" rx="29" ry="5.5" fill="#1a1210" />
      <path d="M121 20Q150 30 179 20" fill="none" stroke="rgb(255 255 255 / 0.35)" />
    </svg>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const [glaze, setGlaze] = useState<Glaze>("tide");
  const [on, setOn] = useState<Sys | null>(null);
  const g = GLAZES.find((x) => x.id === glaze)!;
  const active = SPOTS.find((x) => x.id === on);
  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS} data-glaze={glaze}>
      <span className={s.beam} aria-hidden="true" />
      <div className={`container ${s.frame}`}>
        <div className={s.top}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <span className={s.store}>
            Hollowfield<small>Example storefront · fictional brand</small>
          </span>
        </div>

        <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
          <span className={s.l1}>{data.title[0]}</span> <span className={s.l2}>{data.title[1]}</span>
        </h1>

        <div className={s.stage}>
          <p className={s.sr}>
            An example product page: the {g.name} vase, $68.00. Each detail below opens the system behind it.
          </p>
          <Vase />
          {SPOTS.map((sp) => (
            <div key={sp.id}>
              <button
                type="button"
                className={s.spot}
                data-side={sp.side}
                data-k={sp.id}
                style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                aria-expanded={on === sp.id}
                aria-controls={`ec-${sp.id}`}
                onMouseEnter={() => setOn(sp.id)}
                onMouseLeave={() => setOn((v) => (v === sp.id ? null : v))}
                onFocus={() => setOn(sp.id)}
                onBlur={() => setOn((v) => (v === sp.id ? null : v))}
                onClick={() => setOn(sp.id)}
              >
                <i aria-hidden="true" />
                {sp.label(g)}
              </button>
              <div id={`ec-${sp.id}`} className={s.card} data-side={sp.side} data-on={on === sp.id ? "" : undefined} style={{ left: `${sp.x}%`, top: `calc(${sp.y}% + 44px)` }}>
                <b>{sp.sys}</b>
                <p>{sp.body(g)}</p>
              </div>
            </div>
          ))}
        </div>

        <ul className={s.ops} data-label="Behind the shelf" aria-label="The systems behind the storefront">
          {SPOTS.map((sp) => (
            <li key={sp.id} data-on={on === sp.id ? "" : undefined}>
              <span>{sp.sys}</span>
              <span>{sp.state}</span>
            </li>
          ))}
        </ul>

        <div className={s.swatches} role="group" aria-label="Choose a glaze">
          {GLAZES.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === glaze} onClick={() => setGlaze(x.id)}>
              <i style={{ background: x.c }} aria-hidden="true" />
              {x.name}
            </button>
          ))}
        </div>

        <div className={s.drawer} aria-live="polite">
          {active ? (
            <>
              <b>{active.sys}</b>
              <span>{active.body(g)}</span>
            </>
          ) : (
            <span>Tap a detail on the shelf to see the system behind it.</span>
          )}
        </div>

        <div className={s.foot}>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.ctas}>
            <Button href={data.primary.href} arrow size="lg">
              {data.primary.label}
            </Button>
            {data.secondary && (
              <Button href={data.secondary.href} variant="secondary" size="lg">
                {data.secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
