"use client";

import { Fragment } from "react";
import {
  canonicalChain, codeOf, FACTS, fmt, htmlRows, ISSUES, issuesAt, isHtml, lcpOf, ORPHAN, schemaOf, shortLabel,
  STATE, stateOf, TITLE_MAX, titlePx, TPL, U, HOST, type Fx, type Graph, type IssueId, type Tone,
} from "./model";
import s from "./workbench.module.css";

export function StateMark({ tone, code }: { tone: Tone; code: number }) {
  return <i className={s.mark} data-tone={code === 404 ? "err" : code === 301 ? "redir" : tone} aria-hidden="true" />;
}

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;

/* ---- Inspector: the selected URL, beside the graph (a sheet on phones) ---- */

export function Inspector({ k, g, fx, staged, onStage, onDiagnose, onSelect }: {
  k: number; g: Graph; fx: Fx; staged: Fx; onStage: (id: IssueId) => void; onDiagnose: () => void; onSelect: (k: number) => void;
}) {
  const x = U[k];
  const code = codeOf(k, fx);
  const st = STATE[stateOf(k, fx)];
  const open = issuesAt(k, fx);
  const sources = g.links.filter(([, t]) => t === k).map(([a]) => a);
  const html = isHtml(k, fx);
  const nHtml = U.filter((_, j) => isHtml(j, fx)).length;
  return (
    <div className={s.insp}>
      <header className={s.inspHead}>
        <p className={s.inspKicker}>Selected URL</p>
        <h3 className={s.inspPath}>{x.p}</h3>
        <p className={s.inspState}>
          <span className={s.code} data-code={code}>{code}</span>
          <StateMark tone={st.tone} code={code} />
          <span>{st.label}</span>
        </p>
      </header>
      <dl className={s.facts}>
        <div><dt>Template</dt><dd>{TPL[x.t]}</dd></div>
        <div><dt>Click depth</dt><dd>{g.depth[k] ?? "none"}</dd></div>
        <div><dt>Inlinks</dt><dd>{g.inl[k]}</dd></div>
        <div><dt>Outlinks</dt><dd>{g.outl[k]}</dd></div>
        <div className={s.factWide}>
          <dt>Link equity</dt>
          <dd>
            {html ? (
              <>
                <span className={s.eqTrack} aria-hidden="true"><span style={{ width: `${g.eq[k]}%` }} /></span>
                <span className={s.num}>{g.eq[k].toFixed(1)}</span>
                <span className={s.dim}>{` · ${ordinal(g.rank[k])} of ${nHtml}`}</span>
              </>
            ) : (
              <span className={s.dim}>{code === 404 ? "absorbs equity; passes none" : "forwards to its target"}</span>
            )}
          </dd>
        </div>
        <div><dt>LCP p75</dt><dd>{html ? `${lcpOf(k, fx)} s` : "n/a"}</dd></div>
        <div><dt>Response</dt><dd>{`${x.ms} ms`}</dd></div>
      </dl>

      <section className={s.inspBlock} aria-label="Open issues on this URL">
        <h4>{open.length ? `${open.length} open issue${open.length > 1 ? "s" : ""}` : "No open issues"}</h4>
        {open.length === 0 && <p className={s.dim}>{fx.canonical || fx.orphan || fx.broken ? "Checks pass on the latest crawl." : "This URL passes every check in this audit."}</p>}
        <ul className={s.issueList}>
          {open.map((i) => {
            const note = i.urls.find(([n]) => n === k)?.[1];
            return (
              <li key={i.id} data-sev={i.severity}>
                <div>
                  <span className={s.issueCode}>{i.code}</span>
                  <strong>{i.title}</strong>
                  {note && <span className={s.issueNote}>{note}</span>}
                </div>
                <button type="button" className={s.stageBtn} aria-pressed={staged[i.id]} onClick={() => onStage(i.id)}>
                  {staged[i.id] ? "Staged" : "Stage fix"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={s.inspBlock} aria-label="Linked from">
        <h4>{`Linked from ${sources.length} URL${sources.length === 1 ? "" : "s"}`}</h4>
        {sources.length === 0 ? (
          <p className={s.dim}>{k === ORPHAN ? "Nothing links here. Found only in sitemap.xml." : "No internal links."}</p>
        ) : (
          <ul className={s.srcList}>
            {sources.slice(0, 6).map((a) => (
              <li key={a}>
                <button type="button" onClick={() => onSelect(a)}>{U[a].p}</button>
              </li>
            ))}
            {sources.length > 6 && <li className={s.dim}>{`and ${sources.length - 6} more (header navigation)`}</li>}
          </ul>
        )}
      </section>

      <button type="button" className={s.primary} onClick={onDiagnose}>Open full diagnosis</button>
    </div>
  );
}

/* ---- Diagnosis workspace --------------------------------------------------- */

export function Diagnosis({ k, g, fx, onSelect, onStage, staged }: {
  k: number; g: Graph; fx: Fx; onSelect: (k: number) => void; onStage: (id: IssueId) => void; staged: Fx;
}) {
  const x = U[k];
  const f = FACTS[k];
  const code = codeOf(k, fx);
  const rows = htmlRows(k, fx);
  const renderedOnly = rows.filter((r) => r.raw == null).length;
  const renLinks = rows.filter((r) => r.raw == null && r.ren?.includes("<a ")).length;
  const renSchema = rows.filter((r) => r.raw == null && r.ren?.includes("ld+json")).length;
  const chain = canonicalChain(k, fx);
  const schema = schemaOf(k, fx);
  const px = titlePx(f.title);
  const sources = g.links.filter(([, t]) => t === k).map(([a]) => a);
  const targets = g.links.filter(([a]) => a === k).map(([, b]) => b);
  const open = issuesAt(k, fx);
  const html = isHtml(k, fx);
  const crumbs = x.p.split("?")[0].split("/").filter(Boolean);

  return (
    <div className={s.diag}>
      <div className={s.diagBar}>
        <label className={s.urlPick}>
          <span className={s.sr}>URL to diagnose</span>
          <select value={k} onChange={(e) => onSelect(Number(e.target.value))}>
            {U.map((u, j) => (
              <option key={u.p} value={j}>{u.p}</option>
            ))}
          </select>
        </label>
        <div className={s.diagNav}>
          <button type="button" onClick={() => onSelect((k + U.length - 1) % U.length)} aria-label="Previous URL">←</button>
          <button type="button" onClick={() => onSelect((k + 1) % U.length)} aria-label="Next URL">→</button>
        </div>
        <p className={s.diagState}>
          <span className={s.code} data-code={code}>{code}</span>
          <StateMark tone={STATE[stateOf(k, fx)].tone} code={code} />
          {STATE[stateOf(k, fx)].label}
        </p>
        {open.length > 0 && (
          <div className={s.diagIssues}>
            {open.map((i) => (
              <button key={i.id} type="button" data-sev={i.severity} aria-pressed={staged[i.id]} onClick={() => onStage(i.id)} title={staged[i.id] ? "Staged for remediation" : "Stage this fix"}>
                <span className={s.issueCode}>{i.code}</span>
                {i.title}
                <span className={s.dim}>{staged[i.id] ? " · staged" : " · stage"}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={s.diagGrid}>
        <section className={s.htmlPanel} aria-label="Server HTML compared with the rendered DOM">
          <header>
            <h4>Server HTML <span className={s.vs}>vs</span> rendered DOM</h4>
            <p className={s.dim}>
              {!html
                ? "No document: the server answers with a status and nothing to render."
                : renderedOnly === 0
                  ? "Identical: everything a crawler needs is in the first response."
                  : `Rendering adds ${renderedOnly} line${renderedOnly > 1 ? "s" : ""}${renLinks ? `, including ${renLinks} internal link${renLinks > 1 ? "s" : ""}` : ""}${renSchema ? " and the structured data" : ""}. A crawler sees them only if it renders the page.`}
            </p>
          </header>
          <div className={s.htmlCols} role="table" aria-label="Line by line">
            <div className={s.htmlHead} role="row">
              <span role="columnheader">{`GET ${x.p.length > 34 ? x.p.slice(0, 33) + "…" : x.p} · ${code} · ${x.ms} ms`}</span>
              <span role="columnheader">After JavaScript · smartphone renderer</span>
            </div>
            {rows.map((r, j) => (
              <div key={j} className={s.htmlRow} role="row" data-kind={r.raw == null ? "ren" : r.note ? "note" : undefined}>
                <code role="cell">{r.raw ?? ""}</code>
                <code role="cell">{r.ren}{r.note && <em>{r.note}</em>}</code>
              </div>
            ))}
          </div>
          <div className={s.htmlUnified} aria-hidden="true">
            {rows.map((r, j) => (
              <code key={j} data-kind={r.raw == null ? "ren" : r.note ? "note" : undefined}>
                <b>{r.raw == null ? "R+" : " "}</b>{r.ren}
              </code>
            ))}
          </div>
          <div className={s.headers}>
            <h5>Response headers</h5>
            <pre tabIndex={0} aria-label="Response headers">
              <code>
                {[
                  `HTTP/2 ${code}`,
                  ...(code === 301 ? [`location: ${k === 19 ? "/services/hvac-maintenance/" : "/services/legionella-risk-assessment/"}`] : [`content-type: text/html; charset=utf-8`]),
                  `cache-control: ${code === 200 ? "public, max-age=300, stale-while-revalidate=60" : "public, max-age=3600"}`,
                  `server-timing: ttfb;dur=${x.ms}`,
                  k === 22 ? "x-robots-tag: (none; noindex set in meta)" : "x-robots-tag: (none)",
                  "vary: accept-encoding",
                ].map((l) => <span key={l}>{l}{"\n"}</span>)}
              </code>
            </pre>
          </div>
        </section>

        <div className={s.diagSide}>
          <section className={s.serp} aria-label="Search result preview">
            <h4>Search result preview</h4>
            {html && f.title ? (
              <div className={s.serpCard}>
                <p className={s.serpSite}>
                  <span className={s.serpFav} aria-hidden="true">N</span>
                  <span>
                    <b>Varnholt Facilities</b>
                    <span>{`https://${HOST} › ${crumbs.join(" › ")}`}</span>
                  </span>
                </p>
                <p className={s.serpTitle} data-cut={px > TITLE_MAX ? "" : undefined}>{px > TITLE_MAX ? f.title.slice(0, Math.floor((f.title.length * TITLE_MAX) / px) - 2) + " …" : f.title}</p>
                <p className={s.serpDesc}>{f.desc || "No description; the search engine would choose text from the page."}</p>
                <p className={s.serpMeter}>
                  <span className={s.meter} aria-hidden="true"><span style={{ width: `${Math.min(100, (px / TITLE_MAX) * 100)}%` }} data-over={px > TITLE_MAX ? "" : undefined} /></span>
                  {`Title ≈ ${px} of about ${TITLE_MAX} px (estimate)${px > TITLE_MAX ? ", likely cut" : ""} · ${f.desc.length} character description`}
                </p>
                {stateOf(k, fx) !== "indexed" && <p className={s.serpWarn}>{`Not shown in results today: ${STATE[stateOf(k, fx)].label.toLowerCase()}.`}</p>}
              </div>
            ) : (
              <p className={s.dim}>{code === 301 ? "Redirects are not shown in results; the target is." : "A 404 drops out of results."}</p>
            )}
          </section>

          <section className={s.chain} aria-label="Canonical resolution" data-tone={chain.tone}>
            <h4>Canonical</h4>
            {chain.declared ? (
              <ol>
                <li><span className={s.chainLabel}>Declared</span><code>{chain.declared.replace(`https://${HOST}`, "")}</code></li>
                {chain.hops.map((h, j) => (
                  <li key={j} data-code={h.code}><span className={s.code} data-code={h.code}>{h.code}</span><code>{h.url.replace(`https://${HOST}`, "")}</code></li>
                ))}
              </ol>
            ) : null}
            <p className={s.verdict}>{chain.verdict}</p>
          </section>

          <section className={s.schema} aria-label="Structured data" data-tone={schema.tone}>
            <h4>Structured data</h4>
            <p className={s.schemaType}>
              <code>{schema.type ?? "none"}</code>
              {schema.where && <span className={s.dim}>{schema.where === "raw" ? "in server HTML" : "rendered only"}</span>}
            </p>
            {schema.props.length > 0 && (
              <ul className={s.props}>
                {schema.props.map(([p, ok]) => (
                  <li key={p} data-ok={ok ? "" : undefined}><span aria-hidden="true">{ok ? "✓" : "–"}</span><code>{p}</code><span className={s.sr}>{ok ? "present" : "missing"}</span></li>
                ))}
              </ul>
            )}
            <p className={s.verdict}>{schema.verdict}</p>
          </section>

          <section className={s.links} aria-label="Internal links">
            <h4>Links</h4>
            <div className={s.linkCols}>
              <div>
                <p className={s.linkN}><span className={s.num}>{sources.length}</span> in</p>
                <ul>
                  {sources.filter((a) => a > 4).slice(0, 4).map((a) => <li key={a}><button type="button" onClick={() => onSelect(a)}>{shortLabel(a)}</button></li>)}
                  {sources.filter((a) => a > 4).length > 4 && <li className={s.dim}>{`and ${sources.filter((a) => a > 4).length - 4} more`}</li>}
                  {sources.filter((a) => a <= 4).length > 0 && <li className={s.dim}>{`${sources.filter((a) => a <= 4).length} from home or a hub`}</li>}
                  {sources.length === 0 && <li className={s.dim}>none</li>}
                </ul>
              </div>
              <div>
                <p className={s.linkN}><span className={s.num}>{targets.length}</span> out</p>
                <ul>
                  {targets.filter((b) => b > 4).slice(0, 4).map((b) => (
                    <li key={b} data-code={codeOf(b, fx)}><button type="button" onClick={() => onSelect(b)}>{shortLabel(b)}{codeOf(b, fx) !== 200 ? ` · ${codeOf(b, fx)}` : ""}</button></li>
                  ))}
                  {targets.filter((b) => b > 4).length > 4 && <li className={s.dim}>{`and ${targets.filter((b) => b > 4).length - 4} more`}</li>}
                  {html && <li className={s.dim}>{`${targets.filter((b) => b <= 4).length} in header navigation`}</li>}
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ---- Phone outline of the tree ---------------------------------------------- */

export function Outline({ g, fx, crawled, sel, onPick, changed, title }: { g: Graph; fx: Fx; crawled: number; sel: number; onPick: (k: number) => void; changed: Set<number>; title: string }) {
  // Tree order: each node under the first source one level up.
  const parent = U.map((_, k) => {
    if (k === 0) return null;
    const d = g.depth[k];
    const src = g.links.filter(([, t]) => t === k).map(([a]) => a);
    if (k === 19 || k === 21) return src[0] ?? null;
    if (d == null) return null;
    return src.find((a) => g.depth[a] === d - 1) ?? null;
  });
  const out: { k: number; lvl: number }[] = [];
  const walk = (p: number, lvl: number) => {
    out.push({ k: p, lvl });
    U.forEach((_, c) => {
      if (parent[c] === p && c !== p) walk(c, lvl + 1);
    });
  };
  walk(0, 0);
  const loose = U.map((_, k) => k).filter((k) => !out.some((o) => o.k === k));
  return (
    <div className={s.outline}>
      <p className={s.outlineTitle}>{title}</p>
      <div className={s.depthStrip} aria-label="URLs by click depth">
        {[0, 1, 2, 3, null].map((d) => {
          const n = U.filter((_, k) => k < crawled && (d == null ? g.depth[k] == null : g.depth[k] === d)).length;
          return (
            <div key={String(d)} data-none={d == null ? "" : undefined} style={{ flexGrow: Math.max(1, n) }}>
              <span className={s.dsBar} />
              <span className={s.dsN}>{n}</span>
              <span className={s.dsL}>{d == null ? "no path" : `depth ${d}`}</span>
            </div>
          );
        })}
      </div>
      <ul aria-label="Site architecture as an outline">
        {out.map(({ k, lvl }) => (
          <OutlineRow key={k} k={k} lvl={lvl} g={g} fx={fx} known={k < crawled} sel={sel === k} onPick={onPick} changed={changed.has(k)} />
        ))}
      </ul>
      {loose.length > 0 && (
        <>
          <p className={s.outlineGroup}>Not linked internally</p>
          <ul aria-label="URLs without internal links">
            {loose.map((k) => (
              <OutlineRow key={k} k={k} lvl={0} g={g} fx={fx} known={k < crawled} sel={sel === k} onPick={onPick} changed={changed.has(k)} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function OutlineRow({ k, lvl, g, fx, known, sel, onPick, changed }: { k: number; lvl: number; g: Graph; fx: Fx; known: boolean; sel: boolean; onPick: (k: number) => void; changed: boolean }) {
  const open = known ? issuesAt(k, fx) : [];
  const code = codeOf(k, fx);
  return (
    <li style={{ "--lvl": lvl } as React.CSSProperties} data-queued={!known ? "" : undefined} data-changed={changed ? "" : undefined}>
      <button type="button" disabled={!known} aria-pressed={sel} onClick={() => onPick(k)}>
        {Array.from({ length: lvl }, (_, j) => <Fragment key={j}><span className={s.guide} aria-hidden="true" /></Fragment>)}
        {known ? <StateMark tone={STATE[stateOf(k, fx)].tone} code={code} /> : <i className={s.mark} data-tone="queued" aria-hidden="true" />}
        <span className={s.olPath}>{lvl <= 1 ? U[k].p : shortLabel(k)}</span>
        {known && isHtml(k, fx) && <span className={s.olEq} aria-label={`link equity ${g.eq[k]}`}><span style={{ width: `${g.eq[k]}%` }} /></span>}
        {code !== 200 && known && <span className={s.code} data-code={code}>{code}</span>}
        {known && <span className={s.olMeta}>{`${g.inl[k]} in · ${STATE[stateOf(k, fx)].short}`}</span>}
        {changed && <span className={s.olChanged}>changed</span>}
        {open.length > 0 ? <span className={s.olBadge} data-sev={open.some((i) => i.severity === "err") ? "err" : "warn"}>{open.length}</span> : <span className={s.olBadge} data-empty="" aria-hidden="true" />}
      </button>
    </li>
  );
}

export const issueCount = (fx: Fx) => ISSUES.filter((i) => !fx[i.id]).length;
export { fmt };
