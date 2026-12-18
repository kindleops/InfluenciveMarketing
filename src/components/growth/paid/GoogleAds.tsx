"use client";

import { Count } from "@/components/bench/seo/motion";
import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { BUDGET_TO, CAMPAIGNS, DAILY_CLICKS, DAILY_CONV, MONTH } from "./model";
import s from "./googleads.module.css";

/*
 * Act one: Google Ads, on the campaigns view. The competitor campaign costs
 * three times what the others pay for a sale, so it is paused; its budget
 * goes to the non-brand campaign, which has been limited by budget all
 * month. Beats: paused, editor open, new budget typed, saved.
 */

export const GOOGLE_BEATS = [700, 900, 800, 800];
export const GOOGLE_CUES = [null, "ga-status-competitor", "ga-budget-nonbrand", "ga-budget-input", "ga-save"];

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const whole = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const totals = CAMPAIGNS.reduce((a, c) => ({ cost: a.cost + c.cost, conv: a.conv + c.conv }), { cost: 0, conv: 0 });
const clicks = DAILY_CLICKS.reduce((a, b) => a + b, 0);

function line(series: number[], max: number) {
  return series.map((v, i) => `${i ? "L" : "M"}${((i / (series.length - 1)) * 100).toFixed(2)} ${(100 - (v / max) * 92).toFixed(2)}`).join("");
}
const CLICK_LINE = line(DAILY_CLICKS, 950);
const CONV_LINE = line(DAILY_CONV, 34);

const NAV: [string, string][] = [
  ["M4 12h16M12 4v16", "Create"],
  ["M4 18V8m6 10V5m6 13v-7m4 7H3", "Campaigns"],
  ["M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z", "Goals"],
  ["M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5L16 12l-4-4z", "Tools"],
  ["M3 7h18v10H3zM3 11h18", "Billing"],
  ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3m0 14v3M2 12h3m14 0h3", "Admin"],
];

export function GoogleAdsAct({ beat, playing, on }: Stage) {
  const paused = beat >= 1;
  const editing = beat === 2 || beat === 3;
  const saved = beat >= 4;
  const budgetOf = (id: string, b: number) => (id === "nonbrand" && saved ? BUDGET_TO : b);
  const daily = CAMPAIGNS.reduce((a, c) => a + (c.id === "competitor" && paused ? 0 : budgetOf(c.id, c.budget)), 0);

  return (
    <div className={s.app}>
      <header className={s.top}>
        <span className={s.brand}>
          <Mark name="ads" size={22} />
          <span>Google Ads</span>
        </span>
        <span className={s.acct}>Kestova Outfitters</span>
        <span className={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M15 15l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Search for a page or campaign
        </span>
        <span className={s.avatar} aria-hidden="true">
          M
        </span>
      </header>
      <div className={s.body}>
        <nav className={s.nav} aria-label="Google Ads">
          {NAV.map(([d, label]) => (
            <span key={label} className={s.navItem} data-on={label === "Campaigns" ? "" : undefined}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {label}
            </span>
          ))}
        </nav>
        <div className={s.main}>
          <div className={s.head}>
            <p className={s.title}>Campaigns</p>
            <span className={s.chip}>Campaign status: All but removed</span>
            <span className={s.range}>{MONTH}</span>
          </div>

          <div className={s.overview}>
            <div className={s.cards}>
              <span className={s.card} data-c="blue">
                <span>Clicks</span>
                <b>{(clicks / 1000).toFixed(1)}K</b>
              </span>
              <span className={s.card} data-c="red">
                <span>Conversions</span>
                <b>{totals.conv}</b>
              </span>
              <span className={s.card}>
                <span>Cost</span>
                <b>${(totals.cost / 1000).toFixed(1)}K</b>
              </span>
              <span className={s.card}>
                <span>Cost / conv.</span>
                <b>{money(totals.cost / totals.conv)}</b>
              </span>
            </div>
            <svg className={s.chart} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {[25, 50, 75].map((y) => (
                <path key={y} d={`M0 ${y}H100`} className={s.grid} />
              ))}
              <path d={CLICK_LINE} className={s.clicks} pathLength={1} />
              <path d={CONV_LINE} className={s.conv} pathLength={1} />
            </svg>
          </div>

          <div className={s.table} role="table" aria-label="Campaigns">
            <div className={s.tr} role="row" data-head="">
              <span role="columnheader">Campaign</span>
              <span role="columnheader">Budget</span>
              <span role="columnheader" className={s.colStatus}>
                Status
              </span>
              <span role="columnheader" className={s.colStrategy}>
                Bid strategy
              </span>
              <span role="columnheader" className={s.num}>
                Cost
              </span>
              <span role="columnheader" className={s.num}>
                Conv.
              </span>
              <span role="columnheader" className={s.num}>
                Cost / conv.
              </span>
            </div>
            {CAMPAIGNS.map((c) => {
              const off = c.id === "competitor" && paused;
              const limited = c.status === "Limited by budget" && !saved;
              const status = off ? "Paused" : limited ? "Limited by budget" : "Eligible";
              const expensive = c.cost / c.conv > 80;
              return (
                <div key={c.id} className={s.tr} role="row" data-off={off ? "" : undefined} data-changed={(c.id === "nonbrand" && saved) || off ? "" : undefined}>
                  <span role="cell" className={s.name}>
                    <span className={s.dot} data-cue={`ga-status-${c.id}`} data-state={off ? "paused" : "on"} aria-hidden="true" />
                    <span className={s.nameText}>
                      <b>{c.name}</b>
                      <small>{c.type}</small>
                      <small className={s.phoneStatus}>{status}</small>
                    </span>
                  </span>
                  <span role="cell" className={s.budget}>
                    <span className={s.budgetCell} data-cue={`ga-budget-${c.id}`} data-open={c.id === "nonbrand" && editing ? "" : undefined}>
                      {c.id === "nonbrand" && saved ? <Count value={BUDGET_TO} format={money} /> : money(c.budget)}
                      <small>/day</small>
                    </span>
                    {c.id === "nonbrand" && (
                      <span className={s.pop} data-open={editing ? "" : undefined} aria-hidden={!editing}>
                        <span className={s.popLabel}>Average daily budget</span>
                        <span className={s.popField} data-cue="ga-budget-input">
                          <Count value={beat >= 3 ? BUDGET_TO : c.budget} format={money} ms={520} hold={on && !playing} />
                        </span>
                        <span className={s.popNote}>Limited by budget on 22 of 30 days</span>
                        <span className={s.popActions}>
                          <span>Cancel</span>
                          <span className={s.save} data-cue="ga-save">
                            Save
                          </span>
                        </span>
                      </span>
                    )}
                  </span>
                  <span role="cell" className={`${s.status} ${s.colStatus}`} data-limited={limited ? "" : undefined}>
                    {status}
                  </span>
                  <span role="cell" className={`${s.strategy} ${s.colStrategy}`}>
                    {c.strategy}
                  </span>
                  <span role="cell" className={s.num}>
                    {whole(c.cost)}
                  </span>
                  <span role="cell" className={s.num}>
                    {c.conv}
                  </span>
                  <span role="cell" className={s.num} data-warn={expensive ? "" : undefined}>
                    {money(c.cost / c.conv)}
                  </span>
                </div>
              );
            })}
            <div className={s.tr} role="row" data-total="">
              <span role="cell">Total: campaigns</span>
              <span role="cell" className={s.budget}>
                <Count value={daily} format={money} />
                <small>/day</small>
              </span>
              <span role="cell" className={s.colStatus} />
              <span role="cell" className={s.colStrategy} />
              <span role="cell" className={s.num}>
                {whole(totals.cost)}
              </span>
              <span role="cell" className={s.num}>
                {totals.conv}
              </span>
              <span role="cell" className={s.num}>
                {money(totals.cost / totals.conv)}
              </span>
            </div>
          </div>

          <p className={s.toast} data-on={saved ? "" : undefined} role="status">
            {saved ? "Saved. $120.00 a day moved from Competitor terms to Non-brand." : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
