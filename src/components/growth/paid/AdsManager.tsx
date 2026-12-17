"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { AdArt } from "./AdArt";
import { ADS, NEW_AD, type Ad } from "./model";
import s from "./adsmanager.module.css";

/*
 * Act two: Meta Ads Manager, on the prospecting ad set's ads, laid out by
 * creative so the work, the rotation, is what you see. A day of delivery
 * lands; the oldest image has been seen four times by the same people and
 * its cost per purchase has climbed, so it is switched off, and a new cut
 * on a different hook goes into the empty slot, through review into
 * learning, and opens in the preview pane at the size a feed shows it.
 */

export const META_BEATS = [900, 800, 900, 900];
export const META_CUES = [null, null, "am-toggle-pour", "am-create", "am-card-fireside"];

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const one = (n: number) => n.toFixed(1);

function Card({ ad, beat, off, delivery, fresh }: { ad: Ad; beat: number; off: boolean; delivery: string; fresh?: boolean }) {
  const k = fresh ? (beat >= 4 ? 1 : 0) : beat >= 1 ? 1 : 0;
  const cpr = ad.results[k] ? ad.spent[k] / ad.results[k] : 0;
  const tired = !fresh && !off && ad.freq[k] >= 4;
  return (
    <li className={s.card} data-off={off ? "" : undefined} data-fresh={fresh ? "" : undefined} data-cue={`am-card-${ad.id}`}>
      <p className={s.cardHead}>
        <span className={s.toggle} data-on={off ? undefined : ""} data-cue={`am-toggle-${ad.id}`} aria-hidden="true" />
        <b>{ad.name}</b>
      </p>
      <span className={s.art}>
        <AdArt art={ad.art} />
        {ad.length && (
          <span className={s.badge}>
            <svg width="9" height="10" viewBox="0 0 9 10" aria-hidden="true">
              <path d="M1 1l7 4-7 4z" fill="currentColor" />
            </svg>
            {ad.length}
          </span>
        )}
        {ad.cards && (
          <span className={s.dots} aria-label={`Carousel, card 1 of ${ad.cards}`}>
            {Array.from({ length: ad.cards }, (_, i) => (
              <i key={i} data-on={i === 0 ? "" : undefined} />
            ))}
          </span>
        )}
      </span>
      <p className={s.delivery} data-state={delivery}>
        <i aria-hidden="true" />
        {delivery}
        {delivery === "Learning" && <small>{ad.results[1]} of 50 results</small>}
        {tired && <small className={s.warnText}>Frequency rising</small>}
      </p>
      <dl className={s.figures}>
        <div>
          <dt>Purchases</dt>
          <dd>{ad.results[k] ? <Count value={ad.results[k]} /> : "—"}</dd>
        </div>
        <div data-warn={tired ? "" : undefined}>
          <dt>Per purchase</dt>
          <dd>{cpr ? <Count value={cpr} format={money} /> : "—"}</dd>
        </div>
        <div data-warn={tired ? "" : undefined}>
          <dt>Frequency</dt>
          <dd>{ad.freq[k] ? <Count value={ad.freq[k]} format={one} /> : "—"}</dd>
        </div>
      </dl>
    </li>
  );
}

export function AdsManagerAct({ beat }: Stage) {
  const off = beat >= 2;
  const added = beat >= 3;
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
        <div className={s.tools}>
          <span className={s.levels} aria-hidden="true">
            <span>Campaigns</span>
            <span>Ad sets</span>
            <span data-on="">Ads</span>
          </span>
          <span className={s.today}>Last 7 days</span>
        </div>
        <ul className={s.cards} role="list" aria-label="Ads, by creative">
          {ADS.map((ad) => (
            <Card key={ad.id} ad={ad} beat={beat} off={ad.id === "pour" && off} delivery={ad.id === "pour" && off ? "Off" : "Active"} />
          ))}
          {added ? (
            <Card ad={NEW_AD} beat={beat} off={false} delivery={beat >= 4 ? "Learning" : "In review"} fresh />
          ) : (
            <li className={s.slot}>
              <span className={s.create} data-cue="am-create">
                + Create ad
              </span>
              <small>New hook for the ad set</small>
            </li>
          )}
        </ul>
      </div>
      {beat >= 4 && (
        <section className={s.preview} aria-label="Ad preview">
          <header className={s.pvHead}>
            <b>Ad preview</b>
            <span>Facebook Feed</span>
          </header>
          <div className={s.post}>
            <p className={s.postHead}>
              <span className={s.avatar} aria-hidden="true">
                K
              </span>
              <span>
                <b>Kestova Outfitters</b>
                <small>Sponsored</small>
              </span>
            </p>
            <p className={s.postCopy}>{NEW_AD.copy}</p>
            <span className={s.postArt}>
              <AdArt art={NEW_AD.art} />
            </span>
            <p className={s.postFoot}>
              <span>
                <small>kestova.example</small>
                <b>Enamel mug, ember</b>
              </span>
              <span className={s.shop}>Shop now</span>
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
