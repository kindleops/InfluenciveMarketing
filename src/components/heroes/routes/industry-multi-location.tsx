"use client";

import { useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-multi-location.module.css";

/*
 * Multi-location: "The wall of doors". Centered and architectural, no map.
 * Twelve identical shopfronts in fine line work are the brand's governed
 * core; each carries a small local layer in its own warm colour. Hovering,
 * focusing or tapping a door lifts it and opens its two layers side by side
 * in the drawer below: what the brand governs and what this site supplies.
 * One door is flagged, to show monitoring. Fictional sites, example data.
 */

type Site = { street: string; hours: string; manager: string; reviews: number; unique: string; parking: string; photos: number; color: string; flag?: string };
const SITES: Site[] = [
  { street: "Harbor St", hours: "7–19", manager: "R. Okafor", reviews: 212, unique: "Same-day collection", parking: "Rear lot, Mill Lane", photos: 14, color: "#e2824f" },
  { street: "Mill Lane", hours: "8–18", manager: "M. Lindqvist", reviews: 96, unique: "Step-free entrance", parking: "Street, pay and display", photos: 9, color: "#e8b04a" },
  { street: "Station Rd", hours: "6–20", manager: "A. Duarte", reviews: 341, unique: "Early commuter hours", parking: "Station car park", photos: 22, color: "#d9776f" },
  { street: "Elm Row", hours: "9–17", manager: "S. Haddad", reviews: 58, unique: "Appointments only", parking: "Two bays at the front", photos: 6, color: "#c98f5a" },
  { street: "Quay Side", hours: "8–21", manager: "J. Mensah", reviews: 177, unique: "Late Thursday", parking: "Quay multi-storey", photos: 11, color: "#e39a6d", flag: "Hours conflict with 2 directories" },
  { street: "Market Sq", hours: "8–18", manager: "L. Brandt", reviews: 264, unique: "Saturday market stall", parking: "None, bus stop opposite", photos: 17, color: "#d4a35f" },
  { street: "Bridge St", hours: "7–19", manager: "P. Nguyen", reviews: 133, unique: "Repairs on site", parking: "Customer bays, rear", photos: 12, color: "#cf6f52" },
  { street: "Orchard Way", hours: "9–18", manager: "K. Alvarez", reviews: 71, unique: "Children's corner", parking: "Retail park, free", photos: 8, color: "#e0b07a" },
  { street: "Canal Walk", hours: "8–19", manager: "T. Ferreira", reviews: 189, unique: "Bike parking and pump", parking: "Towpath, cycle only", photos: 15, color: "#c77b8a" },
  { street: "High St", hours: "8–20", manager: "D. Kowalski", reviews: 402, unique: "Sunday opening", parking: "High St car park", photos: 25, color: "#dd8c3c" },
  { street: "Park Gate", hours: "9–17", manager: "N. Hollis", reviews: 44, unique: "Home visits", parking: "Visitor spaces, gate B", photos: 5, color: "#b8865b" },
  { street: "Kings Parade", hours: "8–19", manager: "E. Osei", reviews: 158, unique: "Click and collect locker", parking: "Underground, 2 hours free", photos: 13, color: "#e6a07f" },
];
const BRAND = ["Name and category", "Page template, v4", "Tracking plan", "Review reply policy"];
const no = (i: number) => `No. ${String(i + 1).padStart(2, "0")}`;

export default function Hero({ data }: { data: HeroData }) {
  const [sel, setSel] = useState(4);
  const site = SITES[sel];

  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS}>
      {/* The premium backdrop (src/components/premium): the grid, and its light behind the demonstration. */}
      <Backdrop />
      <div className={`container ${s.inner}`}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
          <span>{data.title[0]}</span> <span className={s.second}>{data.title[1]}</span>
        </h1>

        <ul className={s.wall} aria-label="Twelve example locations">
          {SITES.map((x, i) => (
            <li key={x.street}>
              <button
                type="button"
                className={s.door}
                style={{ "--site": x.color, "--i": i } as CSSProperties}
                aria-pressed={sel === i}
                aria-controls="ml-drawer"
                aria-label={`${no(i)}, ${x.street}${x.flag ? ", flagged" : ""}`}
                onClick={() => setSel(i)}
                onMouseEnter={() => setSel(i)}
                onFocus={() => setSel(i)}
              >
                <span className={s.sign} aria-hidden="true">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{x.street}</span>
                </span>
                <span className={s.front} aria-hidden="true">
                  <span className={s.hours}>{x.hours}</span>
                </span>
                {x.flag && (
                  <span className={s.flag} aria-hidden="true">
                    !
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>

        <div id="ml-drawer" className={s.drawer} style={{ "--site": site.color } as CSSProperties} aria-live="polite">
          <div className={s.site}>
            <p className={s.siteName}>
              <i aria-hidden="true" />
              {no(sel)} · {site.street}
            </p>
            <p className={s.siteMeta}>
              Open {site.hours} · manager {site.manager} · {site.reviews} reviews
            </p>
            {site.flag && <p className={s.alert}>{site.flag} · example</p>}
          </div>
          <div className={s.layer} data-k="brand">
            <p className={s.layerHead}>Brand governs</p>
            <ul>
              {BRAND.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <div className={s.layer} data-k="local">
            <p className={s.layerHead}>This site supplies</p>
            <ul>
              <li>Team: {site.manager} and staff</li>
              <li>{site.photos} photos of this site</li>
              <li>Parking: {site.parking}</li>
              <li>{site.unique}</li>
            </ul>
          </div>
        </div>
        <p className={s.caption}>Fictional sites, example data. Hover, focus or tap a door.</p>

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
    </section>
  );
}
