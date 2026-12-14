"use client";

import { useState } from "react";
import { fmt, INTENTS, ISSUE, MATRIX_PAGES, QUERIES, shortLabel, stateOf, U, type Fx, type IssueId } from "./model";
import s from "./workbench.module.css";

/* Search intelligence: the query export read against the architecture.
   A query × URL matrix shows intent clusters, which page answers each query,
   where two URLs split the same query, and where the intended page is absent. */

const MAX_IMP = Math.max(...QUERIES.flatMap((q) => q.rows.map((r) => r.imp)));
const dotR = (imp: number) => Math.max(3, Math.sqrt(imp / MAX_IMP) * 15);

export function Intelligence({ fx, q, onQ, onFix, onUrl }: { fx: Fx; q: number; onQ: (i: number) => void; onFix: (id: IssueId) => void; onUrl: (k: number) => void }) {
  const clusters = [...new Set(QUERIES.map((x) => x.cluster))];
  const totals = INTENTS.map((intent) => {
    const rows = QUERIES.filter((x) => x.intent === intent).flatMap((x) => x.rows);
    return { intent, imp: rows.reduce((n, r) => n + r.imp, 0), clicks: rows.reduce((n, r) => n + r.clicks, 0), n: QUERIES.filter((x) => x.intent === intent).length };
  });
  const maxImp = Math.max(...totals.map((t) => t.imp));
  const sel = QUERIES[q];
  const selImp = sel.rows.reduce((n, r) => n + r.imp, 0);
  const splits = QUERIES.filter((x) => x.rows.length > 1).length;
  const missing = QUERIES.filter((x) => x.intended != null && !x.rows.some((r) => r.page === x.intended)).length;
  // Phones: lead with the queries that have a problem; the rest sit behind one control.
  const [all, setAll] = useState(false);
  const flagged = (x: (typeof QUERIES)[number], i: number) => i === q || x.rows.length > 1 || (x.intended != null && !x.rows.some((r) => r.page === x.intended)) || !!x.by?.some((id) => !fx[id]);
  const hidden = QUERIES.filter((x, i) => !flagged(x, i)).length;

  return (
    <div className={s.intel}>
      <aside className={s.intelSide} aria-label="Query export summary">
        <p className={s.sideKicker}>Query export · 28 days · example data</p>
        <dl className={s.intelTotals}>
          <div><dt>Queries</dt><dd className={s.num}>{QUERIES.length}</dd></div>
          <div><dt>Split across URLs</dt><dd className={s.num}>{splits}</dd></div>
          <div><dt>Intended page absent</dt><dd className={s.num}>{missing}</dd></div>
        </dl>
        <h4 className={s.sideH}>Impressions by intent</h4>
        <ul className={s.intentBars}>
          {totals.map((t) => (
            <li key={t.intent}>
              <span className={s.intentName}>{t.intent}</span>
              <span className={s.intentTrack} aria-hidden="true"><span style={{ width: `${(t.imp / maxImp) * 100}%` }} /></span>
              <span className={s.intentVal}><b className={s.num}>{fmt(t.imp)}</b> imp · <span className={s.num}>{fmt(t.clicks)}</span> clicks</span>
            </li>
          ))}
        </ul>
        <p className={s.sideNote}>Bars compare impressions only. Example export from a fictional property; no figure here is a forecast.</p>
      </aside>

      <div className={s.matrixWrap}>
        <table className={s.matrix}>
          <caption className={s.sr}>Queries by the URL that answered them; dot area follows impressions. A dashed ring marks the page that should answer.</caption>
          <thead>
            <tr>
              <th scope="col" className={s.mqHead}>Query <span className={s.dim}>· cluster · intent</span></th>
              {MATRIX_PAGES.map((k) => (
                <th key={k} scope="col" className={s.mPage}>
                  <button type="button" onClick={() => onUrl(k)} title={U[k].p}><span>{k === 0 ? "/" : shortLabel(k).replace(/\/$/, "")}</span></button>
                </th>
              ))}
            </tr>
          </thead>
          {clusters.map((c) => (
            <tbody key={c}>
              <tr className={s.mCluster}><th scope="rowgroup" colSpan={MATRIX_PAGES.length + 1}>{c}</th></tr>
              {QUERIES.map((x, i) => (x.cluster !== c ? null : (
                <tr key={x.q} data-sel={q === i ? "" : undefined} data-split={x.rows.length > 1 ? "" : undefined}>
                  <th scope="row" className={s.mq}>
                    <button type="button" onClick={() => onQ(i)} aria-pressed={q === i}>
                      <span className={s.mqText}>{x.q}</span>
                      <span className={s.mqMeta}>
                        {x.intent}
                        {x.rows.length > 1 && <b className={s.splitTag}>split · {x.rows.length} URLs</b>}
                        {x.by && x.by.some((id) => !fx[id]) && <b className={s.heldTag}>held back</b>}
                      </span>
                    </button>
                  </th>
                  {MATRIX_PAGES.map((k) => {
                    const r = x.rows.find((rr) => rr.page === k);
                    const intended = x.intended === k;
                    return (
                      <td key={k} data-intended={intended ? "" : undefined}>
                        {r ? (
                          <span className={s.dot} style={{ width: dotR(r.imp) * 2, height: dotR(r.imp) * 2 }} data-intended={intended ? "" : undefined} title={`${U[k].p} · ${fmt(r.imp)} impressions · ${r.clicks} clicks · position ${r.pos}`}>
                            <span className={s.sr}>{`${fmt(r.imp)} impressions, position ${r.pos}`}</span>
                          </span>
                        ) : intended ? (
                          <span className={s.ghostDot} title={`${U[k].p} should answer this query: ${stateOf(k, fx) === "indexed" ? "now indexable after fixes" : "not receiving impressions"}`}>
                            <span className={s.sr}>intended page, no impressions</span>
                          </span>
                        ) : null}
                      </td>
                    );
                  })}
                </tr>
              )))}
            </tbody>
          ))}
        </table>
        <p className={s.matrixKey}>
          <span><i className={s.keyDot} /> answered by this URL, area by impressions</span>
          <span><i className={s.keyRing} /> intended page</span>
          <span><i className={s.keyGhost} /> intended page receives nothing</span>
        </p>
      </div>

      <div className={s.qList} aria-label="Queries by cluster" id="seo-qlist">
        {!all && <p className={s.qListLead}>Showing the {QUERIES.length - hidden} queries with a problem.</p>}
        {clusters.filter((c) => all || QUERIES.some((x, i) => x.cluster === c && flagged(x, i))).map((c) => (
          <div key={c}>
            <p className={s.qListCluster}>{c}</p>
            <ul>
              {QUERIES.map((x, i) => (x.cluster !== c || (!all && !flagged(x, i)) ? null : (
                <li key={x.q}>
                  <button type="button" aria-pressed={q === i} onClick={() => onQ(i)}>
                    <span className={s.mqText}>{x.q}</span>
                    <span className={s.qListBar} aria-hidden="true">
                      {x.rows.map((r) => <span key={r.page} style={{ flexGrow: r.imp }} data-intended={x.intended === r.page ? "" : undefined} />)}
                    </span>
                    <span className={s.mqMeta}>
                      {`${fmt(x.rows.reduce((n, r) => n + r.imp, 0))} imp · ${x.intent}`}
                      {x.rows.length > 1 && <b className={s.splitTag}>split</b>}
                      {x.by && x.by.some((id) => !fx[id]) && <b className={s.heldTag}>held back</b>}
                    </span>
                  </button>
                </li>
              )))}
            </ul>
          </div>
        ))}
        {hidden > 0 && (
          <button type="button" className={s.qListMore} aria-expanded={all} aria-controls="seo-qlist" onClick={() => setAll((v) => !v)}>
            {all ? "Show only queries with a problem" : `Show all ${QUERIES.length} queries`}
          </button>
        )}
      </div>

      <section className={s.qDetail} aria-live="polite" aria-label="Selected query">
        <p className={s.sideKicker}>{`${sel.cluster} · ${sel.intent}`}</p>
        <h4 className={s.qTitle}>{sel.q}</h4>
        <p className={s.qSum}><span className={s.num}>{fmt(selImp)}</span> impressions · <span className={s.num}>{sel.rows.reduce((n, r) => n + r.clicks, 0)}</span> clicks</p>
        <div className={s.splitBar} aria-hidden="true">
          {sel.rows.map((r) => (
            <span key={r.page} style={{ flexGrow: r.imp }} data-intended={sel.intended === r.page ? "" : undefined} />
          ))}
        </div>
        <ul className={s.splitRows}>
          {sel.rows.map((r) => (
            <li key={r.page} data-intended={sel.intended === r.page ? "" : undefined}>
              <button type="button" onClick={() => onUrl(r.page)}>{U[r.page].p}</button>
              <span className={s.num}>{fmt(r.imp)}</span>
              <span className={s.dim}>{`pos ${r.pos}`}</span>
            </li>
          ))}
          {sel.intended != null && !sel.rows.some((r) => r.page === sel.intended) && (
            <li data-absent="">
              <button type="button" onClick={() => onUrl(sel.intended!)}>{U[sel.intended].p}</button>
              <span className={s.num}>0</span>
              <span className={s.dim}>intended</span>
            </li>
          )}
        </ul>
        <p className={s.qNote}>{sel.note ?? (sel.rows.length === 1 && sel.intended === sel.rows[0].page ? "One query, one URL, the right one. Nothing to change." : "")}</p>
        {sel.by && (
          <div className={s.heldBy}>
            <p className={s.dim}>Held back by</p>
            {sel.by.map((id) => (
              <button key={id} type="button" onClick={() => onFix(id)} data-live={fx[id] ? "" : undefined}>
                <span className={s.issueCode}>{ISSUE[id].code}</span>
                {ISSUE[id].title}
                <span className={s.dim}>{fx[id] ? " · fixed, re-crawled" : " · open"}</span>
              </button>
            ))}
            {sel.by.every((id) => fx[id]) && <p className={s.honest}>Fix verified by re-crawl. The ranking effect is not modelled; only search data from the following weeks can show it.</p>}
          </div>
        )}
      </section>
    </div>
  );
}
