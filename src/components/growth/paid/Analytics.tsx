"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { ACQUISITION, EVENTS, MINUTES, RECONCILE, USERS_NOW } from "./model";
import s from "./analytics.module.css";

/*
 * Act three: GA4, then a Looker Studio report over it. In GA4, purchases
 * arrive in realtime, each with the source that brought it, beside GA4's
 * own traffic acquisition report for the month. Then the report that
 * blends the three sources GA4 cannot hold alone opens in front: what each
 * ad platform reported, what GA4 recorded, and, once the store's orders
 * are added, how many sales there really were. Budget follows the orders.
 */

export const GA4_BEATS = [700, 700, 700, 900, 1000];
export const GA4_CUES = [null, null, null, null, null, "lk-orders"];

const total = (k: "claimed" | "ga4" | "orders") => RECONCILE.reduce((a, r) => a + r[k], 0);
const MAX = total("claimed");

export function AnalyticsAct({ beat }: Stage) {
  const events = EVENTS.slice(0, Math.min(beat, 3) + 1).reverse();
  const report = beat >= 4;
  const withOrders = beat >= 5;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <span className={s.brand}>
          <Mark name="ga4" size={22} />
          <span>Analytics</span>
        </span>
        <span className={s.property}>
          <small>All accounts › Kestova</small>
          <b>Kestova Outfitters</b>
        </span>
      </header>
      <div className={s.body}>
        <nav className={s.rail} aria-hidden="true">
          {["M4 11l8-7 8 7v9H4z", "M5 19V9m7 10V5m7 14v-6", "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-3 11l2-6 4-2-2 6z", "M4 8l8-4 8 4-8 4zm0 5l8 4 8-4"].map((d, i) => (
            <span key={d} data-on={i === 2 ? "" : undefined}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          ))}
        </nav>

        <section className={s.realtime} aria-label="Realtime">
          <p className={s.cardTitle}>Users in last 30 minutes</p>
          <p className={s.big}>
            <Count value={USERS_NOW[Math.min(beat, 3)]} />
          </p>
          <p className={s.sub}>Users per minute</p>
          <div className={s.bars} aria-hidden="true">
            {MINUTES.map((v, i) => (
              <i key={i} style={{ height: `${(v / 12) * 100}%` }} data-new={i === MINUTES.length - 1 ? "" : undefined} />
            ))}
          </div>
          <p className={s.cardTitle}>
            Key event: purchase <span className={s.count}>{events.length + 5}</span>
          </p>
          <ul className={s.events} role="list">
            {events.map((e) => (
              <li key={e.item} className={s.event}>
                <span>
                  <b>{e.item}</b>
                  <small>{e.source}</small>
                </span>
                <span className={s.value}>${e.value.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.explore} aria-label="Traffic acquisition">
          <div className={s.exploreHead}>
            <p className={s.cardTitle}>Traffic acquisition: Session source / medium</p>
            <span className={s.range}>Sep 1 – 30</span>
          </div>
          <div className={s.table} role="table" aria-label="Paid sessions and purchases by source">
            <div className={s.tr} role="row" data-head="" data-cols="3">
              <span role="columnheader">Session source / medium</span>
              <span role="columnheader" className={s.num}>
                Sessions
              </span>
              <span role="columnheader" className={s.num}>
                Purchases
              </span>
            </div>
            {ACQUISITION.map((r) => (
              <div key={r.source} className={s.tr} role="row" data-cols="3">
                <span role="cell" className={s.src}>
                  {r.source}
                </span>
                <span role="cell" className={s.num}>
                  {r.sessions.toLocaleString("en-US")}
                </span>
                <span role="cell" className={s.num}>
                  {r.purchases}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {report && (
        <section className={s.looker} aria-label="Looker Studio report">
          <header className={s.lookerHead}>
            <Mark name="studio" size={20} />
            <span className={s.product}>Looker Studio</span>
            <b>Paid purchases, September</b>
            <span className={s.sources}>
              <span>
                <Mark name="ads" size={13} />
                Google Ads
              </span>
              <span>
                <Mark name="meta" size={13} />
                Meta
              </span>
              <span>
                <Mark name="ga4" size={13} />
                GA4
              </span>
              <span className={s.add} data-cue="lk-orders" data-on={withOrders ? "" : undefined}>
                {withOrders ? "✓" : "+"} Shopify orders
              </span>
            </span>
          </header>
          <div className={s.table} role="table" aria-label="Paid purchases by platform">
            <div className={s.tr} role="row" data-head="">
              <span role="columnheader">Platform</span>
              <span role="columnheader" className={s.num}>
                Platform reported
              </span>
              <span role="columnheader" className={s.num}>
                GA4
              </span>
              <span role="columnheader" className={s.num} data-col="orders" data-on={withOrders ? "" : undefined}>
                Store orders
              </span>
            </div>
            {RECONCILE.map((r) => (
              <div key={r.source} className={s.tr} role="row">
                <span role="cell" className={s.src}>
                  <Mark name={r.source === "Meta" ? "meta" : "ads"} size={16} />
                  {r.source}
                </span>
                <span role="cell" className={s.num}>
                  {r.claimed}
                </span>
                <span role="cell" className={s.num}>
                  {r.ga4}
                </span>
                <span role="cell" className={s.num} data-col="orders" data-on={withOrders ? "" : undefined}>
                  {withOrders ? <Count value={r.orders} /> : "—"}
                </span>
              </div>
            ))}
          </div>
          <div className={s.compare} aria-hidden="true">
            {(
              [
                ["Platforms reported", total("claimed"), "claimed"],
                ["GA4 recorded", total("ga4"), "ga4"],
                ["Store orders", total("orders"), "orders"],
              ] as const
            ).map(([label, v, k]) => (
              <div key={k} className={s.bar} data-k={k} data-on={k !== "orders" || withOrders ? "" : undefined}>
                <span className={s.barLabel}>{label}</span>
                <span className={s.barTrack}>
                  <span style={{ transform: `scaleX(${k !== "orders" || withOrders ? v / MAX : 0})` }} />
                </span>
                <span className={s.barValue}>{k !== "orders" || withOrders ? <Count value={v} /> : "—"}</span>
              </div>
            ))}
          </div>
          <p className={s.note} data-on={withOrders ? "" : undefined}>
            {withOrders ? `${total("claimed") - total("orders")} claimed purchases have no order behind them. Budget moves on the orders.` : "Ad platforms grade their own homework. Add the store’s orders."}
          </p>
        </section>
      )}
    </div>
  );
}
