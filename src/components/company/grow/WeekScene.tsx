"use client";

import { useRef, type CSSProperties } from "react";
import { Cursor } from "../Cursor";
import { Count, useFilm } from "../film";
import { Browser, Mark, PlayButton, Tick } from "../Parts";
import s from "./week.module.css";

/*
 * /grow: one week of a home-services company's growth, read in one place.
 * Three surfaces at once: the weekly report in Looker Studio (qualified
 * leads by channel, cost per qualified lead, booked jobs), Google Ads'
 * search terms (a term that spends and never converts is excluded, and
 * budget moves to the campaign that books jobs), and HubSpot, where a
 * lead from an organic page becomes a booked estimate. Then the week
 * closes and the report takes its new bar.
 *
 * Thistlebrook Heating & Air is invented (thistlebrook.example); every
 * figure is the fictional company's working data. The first frame is
 * complete; the film plays once, then rests.
 */

// Beats: 0 report · 1 a wasted term flagged · 2 excluded · 3 budget moved · 4 lead arrives · 5 estimate booked · 6 the week closes.
const DELAYS = [900, 750, 750, 800, 800, 900] as const;

/* Qualified leads per week by channel: organic, ads, local services, email. */
const WEEKS: [number, number, number, number][] = [
  [9, 12, 6, 3],
  [10, 13, 6, 3],
  [10, 11, 7, 4],
  [12, 12, 6, 4],
  [12, 14, 7, 3],
  [13, 13, 6, 4],
  [15, 12, 7, 4],
  [17, 16, 8, 5],
];
const LABELS = ["Oct 20", "Oct 27", "Nov 3", "Nov 10", "Nov 17", "Nov 24", "Dec 1", "Dec 8"];
const CHANNELS = ["Organic search", "Google Ads", "Local Services", "Email"];
const MAX = 50;

const TERMS = [
  { term: "furnace repair near me", clicks: 64, cost: "$318", conv: 9 },
  { term: "heat pump cost raleigh", clicks: 41, cost: "$176", conv: 5 },
  { term: "hvac jobs", clicks: 38, cost: "$212", conv: 0, waste: true },
  { term: "ac tune up cary", clicks: 22, cost: "$88", conv: 2 },
];

export function WeekScene() {
  const film = useFilm(DELAYS);
  const scene = useRef<HTMLDivElement>(null);
  const b = film.beat;
  const closed = b >= 6;
  const week = closed ? WEEKS[7] : WEEKS[6];
  const leads = week.reduce((a, n) => a + n, 0);
  const cursor = b === 1 ? "waste" : b === 2 ? "budget" : b === 4 ? "lead" : null;

  return (
    <figure className={s.figure}>
      <div
        ref={(el) => {
          scene.current = el;
          film.ref(el);
        }}
        className={s.scene}
        data-beat={b}
        role="img"
        aria-label="One week of a heating and air company's growth: in Google Ads a search term that spends and never converts is excluded and budget moves to the heat pump campaign; in HubSpot a lead from an organic page books an estimate; the weekly report in Looker Studio takes the new week, with more qualified leads at a lower cost each."
      >
        {/* ---- Looker Studio: the weekly report ------------------------- */}
        <Browser className={s.report} url="lookerstudio.google.com/reporting/thistlebrook-weekly" mono="L">
          <div className={s.rep}>
            <div className={s.repHead}>
              <p>
                <b>Thistlebrook Heating &amp; Air</b>
                <span>Weekly growth review · {closed ? "Dec 8 to 14" : "Dec 1 to 7"}</span>
              </p>
              <span className={s.repRange}>Last 8 weeks</span>
            </div>
            <dl className={s.kpis}>
              <div>
                <dt>Qualified leads</dt>
                <dd>
                  <Count value={leads} />
                </dd>
                <dd data-delta="" data-up="">{closed ? "+8 on last week" : "+2 on last week"}</dd>
              </div>
              <div>
                <dt>Cost per qualified lead</dt>
                <dd>
                  <Count value={closed ? 92 : 118} format={(n) => `$${Math.round(n)}`} />
                </dd>
                <dd data-delta="" data-up="">{closed ? "−$26 on last week" : "−$4 on last week"}</dd>
              </div>
              <div>
                <dt>Booked jobs</dt>
                <dd>
                  <Count value={closed ? 21 : 16} />
                </dd>
                <dd data-delta="">From the CRM</dd>
              </div>
              <div className={s.kpiWide}>
                <dt>Pipeline</dt>
                <dd>
                  <Count value={closed ? 84600 : 61200} format={(n) => `$${Math.round(n).toLocaleString("en-US")}`} />
                </dd>
                <dd data-delta="">Open estimates</dd>
              </div>
            </dl>
            <div className={s.chart}>
              <p className={s.chartTitle}>Qualified leads by channel</p>
              <div className={s.bars}>
                {WEEKS.map((w, i) => {
                  const on = i < 7 || closed;
                  return (
                    <div key={LABELS[i]} className={s.col} data-on={on || undefined} data-last={i === 7 || undefined}>
                      <div className={s.stack} style={{ "--h": on ? w.reduce((a, n) => a + n, 0) / MAX : 0 } as CSSProperties}>
                        {w.map((n, k) => (
                          <i key={k} data-c={k} style={{ flexGrow: n }} />
                        ))}
                      </div>
                      <span>{LABELS[i]}</span>
                    </div>
                  );
                })}
              </div>
              <ul className={s.legend} role="list">
                {CHANNELS.map((c, k) => (
                  <li key={c}>
                    <i data-c={k} /> {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Browser>

        {/* ---- Google Ads: search terms -------------------------------- */}
        <Browser className={s.ads} url="ads.google.com/aw/searchterms" mono="G">
          <div className={s.ga}>
            <p className={s.gaHead}>
              <b>Search terms</b>
              <span>Heating · Raleigh–Durham · last 7 days</span>
            </p>
            <table className={s.gaTable}>
              <thead>
                <tr>
                  <th>Search term</th>
                  <th>Clicks</th>
                  <th>Cost</th>
                  <th>Conv.</th>
                </tr>
              </thead>
              <tbody>
                {TERMS.map((t) => (
                  <tr key={t.term} data-waste={(t.waste && b >= 1) || undefined} data-excluded={(t.waste && b >= 2) || undefined} data-at={t.waste ? "waste" : undefined}>
                    <td>
                      {t.term}
                      {t.waste && b >= 2 && <span className={s.excluded}>Excluded</span>}
                    </td>
                    <td>{t.clicks}</td>
                    <td>{t.cost}</td>
                    <td>{t.conv}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={s.budget} data-on={b >= 3 || undefined}>
              <p>
                <b>Heat pump installs</b>
                <span>{b >= 3 ? "Budget raised: books the most jobs per dollar" : "Daily budget"}</span>
              </p>
              <span className={s.budgetValue} data-at="budget">
                <Count value={b >= 3 ? 180 : 140} format={(n) => `$${Math.round(n)}/day`} />
              </span>
            </div>
          </div>
        </Browser>

        {/* ---- HubSpot: the lead --------------------------------------- */}
        <div className={s.crm} data-on={b >= 4 || undefined}>
          <div className={s.crmHead}>
            <Mark slug="hubspot" size={14} />
            <b>New contact</b>
            <span>{b >= 4 ? "just now" : "waiting"}</span>
          </div>
          <div className={s.crmBody} data-at="lead">
            <span className={s.avatar} aria-hidden="true">
              RW
            </span>
            <div className={s.crmText}>
              <b>Renee W. · Cary, NC</b>
              <span>Organic search · /heat-pump-cost-raleigh</span>
            </div>
          </div>
          <ul role="list" className={s.crmSteps}>
            <li data-done={b >= 4 || undefined}>
              <Tick done={b >= 4} /> Replied in 2 minutes
            </li>
            <li data-done={b >= 5 || undefined}>
              <Tick done={b >= 5} /> {b >= 5 ? "Estimate booked · Thu 9:00 AM" : "Booking an estimate"}
            </li>
          </ul>
        </div>

        <Cursor scene={scene} at={film.still ? null : cursor} click={b === 1 || b === 2} />
      </div>
      <figcaption className={s.caption}>
        <span>A heating and air company’s week: wasted spend cut, budget moved to what books jobs, and every lead traced to the page that brought it.</span>
        {!film.still && <PlayButton playing={film.playing} ended={film.ended} onClick={film.toggle} />}
      </figcaption>
    </figure>
  );
}
