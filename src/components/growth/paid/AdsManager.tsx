"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { AdArt } from "./AdArt";
import { ADS, NEW_AD, type Ad } from "./model";
import s from "./adsmanager.module.css";

/*
 * Act two: Meta Ads Manager, on the prospecting ad set's ads. A day of
 * delivery lands; the oldest image has been seen four times by the same
 * people and its cost per purchase has climbed, so it is switched off and
 * a new cut on a different hook goes in, through review into learning.
 * The preview beside the table shows the ad in the feed.
 */

export const META_BEATS = [900, 800, 900, 900];
export const META_CUES = [null, null, "am-toggle-pour", "am-create", "am-row-fireside"];

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const whole = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const one = (n: number) => n.toFixed(2);

function Row({ ad, beat, off, delivery, fresh, selected }: { ad: Ad; beat: number; off: boolean; delivery: string; fresh?: boolean; selected: boolean }) {
  const k = fresh ? (beat >= 4 ? 1 : 0) : beat >= 1 ? 1 : 0;
  const cpr = ad.results[k] ? ad.spent[k] / ad.results[k] : 0;
  const tired = !fresh && !off && ad.freq[k] >= 4;
  return (
    <div className={s.tr} role="row" data-off={off ? "" : undefined} data-selected={selected ? "" : undefined} data-fresh={fresh ? "" : undefined} data-cue={`am-row-${ad.id}`}>
      <span role="cell" className={s.toggleCell}>
        <span className={s.toggle} data-on={off ? undefined : ""} data-cue={`am-toggle-${ad.id}`} aria-hidden="true" />
      </span>
      <span role="cell" className={s.ad}>
        <span className={s.thumb}>
          <AdArt art={ad.art} bare />
        </span>
        <span className={s.adText}>
          <b>{ad.name}</b>
          <small>
            {ad.format}
            <span className={s.phoneDelivery}> · {delivery}</span>
          </small>
        </span>
      </span>
      <span role="cell" className={s.delivery} data-state={delivery}>
        <i aria-hidden="true" />
        <span>
          {delivery}
          {delivery === "Learning" && <small>{ad.results[1]} of 50 results</small>}
          {tired && <small className={s.warnText}>Frequency rising</small>}
        </span>
      </span>
      <span role="cell" className={s.num}>
        {ad.results[k] ? <Count value={ad.results[k]} /> : "—"}
        <small>Purchases</small>
      </span>
      <span role="cell" className={s.num} data-warn={tired ? "" : undefined}>
        {cpr ? <Count value={cpr} format={money} /> : "—"}
        <small>Per purchase</small>
      </span>
      <span role="cell" className={s.num}>
        {ad.spent[k] ? <Count value={ad.spent[k]} format={whole} /> : "$0"}
      </span>
      <span role="cell" className={s.num} data-warn={tired ? "" : undefined}>
        {ad.freq[k] ? <Count value={ad.freq[k]} format={one} /> : "—"}
      </span>
    </div>
  );
}

export function AdsManagerAct({ beat }: Stage) {
  const off = beat >= 2;
  const added = beat >= 3;
  const shown = beat >= 4 ? NEW_AD : ADS[0];
  return (
    <div className={s.app}>
      <aside className={s.rail} aria-hidden="true">
        <Mark name="meta" size={22} />
        {["M4 6h16M4 12h16M4 18h10", "M5 19V9m7 10V5m7 14v-6", "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 4v4l3 2", "M4 7h16v12H4zM8 7V4h8v3"].map((d) => (
          <svg key={d} width="20" height="20" viewBox="0 0 24 24">
            <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
      </aside>
      <div className={s.main}>
        <header className={s.top}>
          <span className={s.crumbs}>
            <b>Ads Manager</b>
            <span>Kestova Outfitters</span>
            <span>Prospecting · Advantage+ audience</span>
          </span>
          <span className={s.publish}>Review and publish</span>
        </header>
        <div className={s.levels} aria-hidden="true">
          <span>Campaigns</span>
          <span>Ad sets</span>
          <span data-on="">Ads</span>
        </div>
        <div className={s.tools}>
          <span className={s.create} data-cue="am-create">
            + Create
          </span>
          <span className={s.tool}>Duplicate</span>
          <span className={s.tool}>Edit</span>
          <span className={s.tool}>A/B test</span>
          <span className={s.today}>Last 7 days</span>
        </div>
        <div className={s.table} role="table" aria-label="Ads">
          <div className={s.tr} role="row" data-head="">
            <span role="columnheader" className={s.toggleCell}>
              <span className="sr-only">On or off</span>
            </span>
            <span role="columnheader">Ad</span>
            <span role="columnheader">Delivery</span>
            <span role="columnheader" className={s.num}>
              Results
            </span>
            <span role="columnheader" className={s.num}>
              Cost per result
            </span>
            <span role="columnheader" className={s.num}>
              Amount spent
            </span>
            <span role="columnheader" className={s.num}>
              Frequency
            </span>
          </div>
          {added && <Row ad={NEW_AD} beat={beat} off={false} delivery={beat >= 4 ? "Learning" : "In review"} fresh selected={beat >= 4} />}
          {ADS.map((ad) => (
            <Row key={ad.id} ad={ad} beat={beat} off={ad.id === "pour" && off} delivery={ad.id === "pour" && off ? "Off" : "Active"} selected={ad.id === "pour" && beat < 4} />
          ))}
        </div>
      </div>
      <aside className={s.preview} aria-label="Ad preview">
        <p className={s.previewHead}>
          <span>Ad preview</span>
          <span>Instagram feed</span>
        </p>
        <div className={s.post} key={shown.id}>
          <p className={s.postHead}>
            <span className={s.postAvatar} aria-hidden="true">
              K
            </span>
            <span>
              <b>kestova</b>
              <small>Sponsored</small>
            </span>
          </p>
          <div className={s.postArt}>
            <AdArt art={shown.art} />
          </div>
          <p className={s.cta}>
            <span>Shop now</span>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </p>
          <p className={s.caption}>
            <b>kestova</b> {shown.copy}
          </p>
        </div>
      </aside>
    </div>
  );
}
