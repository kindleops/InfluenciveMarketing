"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { CHECKS, DATASETS, PROJECT, ROWS, TRANSFERS } from "./model";
import s from "./warehouse.module.css";

/*
 * Act one: the warehouse, in BigQuery. The model that joins each order in
 * the shop to the session that led to it is run, and its rows come back.
 * Then the morning's loads (GA4's export, both ad platforms, the shop)
 * report in, and the checks that guard the model pass: one row per order,
 * no missing revenue, revenue equal to the shop's own total, no sessions
 * from the staging site.
 */

export const WAREHOUSE_BEATS = [900, 1000, 1000];
export const WAREHOUSE_CUES = [null, "bq-run", "bq-transfers", "bq-checks"];

const SQL: [string, string][][] = [
  [["c", "-- marts/orders_attributed.sql"]],
  [["k", "select"]],
  [["", "  o.order_id, o.created_at, o.total_price "], ["k", "as"], ["", " revenue,"]],
  [["", "  s.session_source "], ["o", "||"], ["s", " ' / '"], [""," "], ["o", "||"], ["", " s.session_medium "], ["k", "as"], ["", " source"]],
  [["k", "from"], ["", " shopify.orders "], ["k", "as"], ["", " o"]],
  [["k", "left join"], ["", " ga4.purchase_sessions "], ["k", "as"], ["", " s"]],
  [["k", "  on"], ["", " s.transaction_id = o.order_id"]],
  [["k", "where"], ["", " o.test "], ["k", "is false"]],
  [["k", "  and"], ["", " o.financial_status "], ["o", "!="], ["s", " 'voided'"]],
];

export function WarehouseAct({ beat }: Stage) {
  const tab = beat >= 3 ? "Checks" : beat >= 2 ? "Transfers" : "Results";
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="googlebigquery" size={20} />
        <b>BigQuery</b>
        <span className={s.project}>{PROJECT}</span>
      </header>
      <div className={s.body}>
        <nav className={s.explorer} aria-label="Explorer">
          <p className={s.explorerHead}>Explorer</p>
          <ul role="list">
            {DATASETS.map((d) => (
              <li key={d.name}>
                <span className={s.dataset}>
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M2 4.5h12M2 8h12M2 11.5h12" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  {d.name}
                </span>
                <ul role="list">
                  {d.tables.map((t) => (
                    <li key={t} className={s.table} data-open={d.open && t === "orders_attributed" ? "" : undefined}>
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
        <section className={s.work} aria-label="Query">
          <div className={s.toolbar}>
            <span className={s.tabName}>orders_attributed</span>
            <span className={s.run} data-cue="bq-run" data-on={beat >= 1 ? "" : undefined}>
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 1.8v8.4L10 6z" fill="currentColor" />
              </svg>
              Run
            </span>
            <span className={s.job}>{beat >= 1 ? "Query completed · 1.2 GB processed · 2 s" : "This query will process 1.2 GB when run."}</span>
          </div>
          <pre className={s.sql} aria-label="The model's SQL">
            {SQL.map((line, i) => (
              <span key={i} className={s.line}>
                <i aria-hidden="true">{i + 1}</i>
                {line.map(([k, t], j) => (
                  <span key={j} data-t={k || undefined}>
                    {t}
                  </span>
                ))}
              </span>
            ))}
          </pre>
          <div className={s.panel}>
            <div className={s.tabs} role="presentation">
              <span data-on={tab === "Results" ? "" : undefined}>Results</span>
              <span data-on={tab === "Transfers" ? "" : undefined} data-cue="bq-transfers">
                Transfers
              </span>
              <span data-on={tab === "Checks" ? "" : undefined} data-cue="bq-checks">
                Checks
              </span>
            </div>
            {tab === "Results" &&
              (beat >= 1 ? (
                <table className={s.rows} key="rows">
                  <thead>
                    <tr>
                      <th scope="col">order_id</th>
                      <th scope="col">created_at</th>
                      <th scope="col">revenue</th>
                      <th scope="col">source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map((r) => (
                      <tr key={r.id}>
                        <td>{r.id}</td>
                        <td>{r.at}</td>
                        <td>{r.revenue}</td>
                        <td>{r.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className={s.empty}>Run the query to see its results.</p>
              ))}
            {tab === "Transfers" && (
              <ul className={s.list} role="list" key="transfers">
                {TRANSFERS.map((t, i) => (
                  <li key={t.name} style={{ animationDelay: `${i * 140}ms` }}>
                    <span className={s.ok} aria-hidden="true" />
                    <b>{t.name}</b>
                    <span>Succeeded</span>
                    <span className={s.at}>Today, {t.at}</span>
                  </li>
                ))}
              </ul>
            )}
            {tab === "Checks" && (
              <ul className={s.list} role="list" key="checks">
                {CHECKS.map((c, i) => (
                  <li key={c.test} style={{ animationDelay: `${i * 140}ms` }}>
                    <span className={s.ok} aria-hidden="true" />
                    <b className={s.mono}>{c.test}</b>
                    <span>{c.target}</span>
                    <span className={s.at}>Pass</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
