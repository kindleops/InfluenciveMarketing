"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { MODELS, PATHS } from "./model";
import s from "./attribution.module.css";

/*
 * Act three: attribution, in GA4's model comparison. The same quarter's
 * purchases, credited by last click and then by the data-driven model:
 * direct and paid search give up credit, paid social gains the most. Then
 * the conversion paths behind the difference, where paid social opens
 * journeys that other channels close. Two models, two answers; the note
 * says which one budget follows, and how that gets settled. The rows paid
 * social opens stand out: they take longer, and they are why it gains.
 */

export const ATTR_BEATS = [1000, 1200];
export const ATTR_CUES = [null, "at-model", "at-paths"];

const MAXD = Math.max(...MODELS.map((m) => Math.abs(m.dda - m.last)));
const sign = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

export function AttributionAct({ beat }: Stage) {
  const dda = beat >= 1;
  const paths = beat >= 2;
  return (
    <div className={s.app}>
      <header className={s.top}>
        <Mark name="ga4" size={22} />
        <span className={s.product}>Analytics</span>
        <span className={s.property}>
          <small>All accounts › Arvenna</small>
          <b>Arvenna Cycles</b>
        </span>
      </header>
      <div className={s.body}>
        <div className={s.head}>
          <p className={s.title}>Advertising › Attribution</p>
          <span className={s.views} role="presentation">
            <span data-on={!paths ? "" : undefined}>Model comparison</span>
            <span data-on={paths ? "" : undefined} data-cue="at-paths">
              Conversion paths
            </span>
          </span>
          <span className={s.range}>Jul 1 – Sep 30, 2026 · purchase</span>
        </div>
        {!paths ? (
          <table className={s.table} key="models">
            <thead>
              <tr>
                <th scope="col">Default channel group</th>
                <th scope="col">
                  <span className={s.model}>Last click</span>
                </th>
                <th scope="col">
                  <span className={s.model} data-cue="at-model" data-on={dda ? "" : undefined}>
                    {dda ? "Data-driven" : "Choose a model"}
                  </span>
                </th>
                <th scope="col">Change in credit</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => {
                const d = m.dda - m.last;
                return (
                  <tr key={m.channel}>
                    <th scope="row">{m.channel}</th>
                    <td>{m.last.toLocaleString("en-US")}</td>
                    <td>{dda ? m.dda.toLocaleString("en-US") : "–"}</td>
                    <td>
                      <span className={s.change}>
                        <span className={s.track} aria-hidden="true">
                          <i data-dir={d > 0 ? "up" : "down"} style={{ transform: `scaleX(${dda ? Math.abs(d) / MAXD : 0})` }} />
                        </span>
                        <b data-dir={d > 0 ? "up" : "down"}>{dda ? sign(d) : ""}</b>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className={`${s.table} ${s.paths}`} key="paths">
            <thead>
              <tr>
                <th scope="col">Path to purchase</th>
                <th scope="col">Purchases</th>
                <th scope="col">Revenue</th>
                <th scope="col">Days to purchase</th>
              </tr>
            </thead>
            <tbody>
              {PATHS.map((p, i) => (
                <tr key={p.steps.join()} style={{ animationDelay: `${i * 110}ms` }} data-opens={p.steps[0] === "Paid social" ? "" : undefined}>
                  <th scope="row">
                    <span className={s.steps}>
                      {p.steps.map((st, j) => (
                        <span key={j} className={s.step} data-ch={st}>
                          {st}
                        </span>
                      ))}
                    </span>
                  </th>
                  <td>
                    <span className={s.count}>
                      <i aria-hidden="true" style={{ transform: `scaleX(${p.n / PATHS[0]!.n})` }} />
                      <b>{p.n}</b>
                    </span>
                  </td>
                  <td>${p.revenue.toLocaleString("en-US")}</td>
                  <td>{p.days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className={s.note} data-on={paths ? "" : undefined}>
          {paths
            ? "Paid social opens journeys that search and direct close. Before budget follows either model, a holdout test in matched regions measures what it adds."
            : dda
              ? "The data-driven model moves 223 purchases of credit to paid social. A model is still an estimate."
              : "Purchases credited to the last channel before each sale."}
        </p>
      </div>
    </div>
  );
}
