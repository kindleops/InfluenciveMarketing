/* Server-rendered artefacts: what the example audit actually produces, drawn
   from the same model as the workspace so every figure matches it. */

import { fmt, health, HOST, ISSUE, ISSUES, LCP, LCP_AFTER, NONE, ORDER, prio, QUERIES, U, type Fx } from "./model";
import s from "./artefacts.module.css";

const ALL: Fx = { canonical: true, orphan: true, broken: true, lcp: true, schema: true, thin: true };

function Sheet({ file, kind, children, className }: { file: string; kind: string; children: React.ReactNode; className?: string }) {
  return (
    <figure className={`${s.sheet} ${className ?? ""}`}>
      <figcaption className={s.sheetBar}>
        <code>{file}</code>
        <span>{kind}</span>
      </figcaption>
      <div className={s.sheetBody}>{children}</div>
    </figure>
  );
}

export function IssueRegister() {
  return (
    <Sheet file="issue-register.csv" kind="For the delivery team · 6 rows">
      <div className={s.scroll}>
        <table className={`${s.table} ${s.stack}`}>
          <thead>
            <tr><th scope="col">ID</th><th scope="col">Issue</th><th scope="col">URLs</th><th scope="col">Priority</th><th scope="col">Where it is fixed</th><th scope="col">Verified when</th></tr>
          </thead>
          <tbody>
            {ORDER.map((id) => {
              const i = ISSUE[id];
              return (
                <tr key={id} id={i.code.toLowerCase()}>
                  <td data-label="ID"><code>{i.code}</code></td>
                  <th scope="row"><span data-sev={i.severity} className={s.sev} />{i.title}<span className={s.why}>{i.why}</span></th>
                  <td className={s.n} data-label="URLs">{i.urls.length}</td>
                  <td className={s.n} data-label="Priority">{`${i.impact} × ${6 - i.effort} = ${prio(i)}`}</td>
                  <td data-label="Fixed in"><code className={s.path}>{i.file}</code></td>
                  <td data-label="Verified when">{i.verify}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={s.foot}>Priority is impact (1 to 5) times ease (6 minus effort). Ranked, not exhaustive: warnings that change nothing are left out.</p>
    </Sheet>
  );
}

export function RedirectMap() {
  const rows: [string, string, string, string][] = [
    ["/services/hvac/", "/services/hvac-maintenance/", "301 · keep", "Old URL; internal links updated to skip the hop"],
    ["/blog/legionella-risk-guide/", "/services/legionella-risk-assessment/", "301 · new", "404 with two internal links and external mentions"],
    ["/services/hvac-maintenance/", "self", "canonical", "Was pointing at its own redirect"],
    ["/locations/bradford/", "self", "canonical", "Was pointing at Leeds"],
    ["/products/compliance-portal/", "self", "canonical", "Was an http:// URL two hops away"],
    ["/blog/hvac-energy-costs/?utm_source=…", "/blog/hvac-energy-costs/", "canonical · keep", "Campaign parameter; correct as found"],
  ];
  return (
    <Sheet file="redirects-and-canonicals.csv" kind="For developers">
      <ul className={s.map}>
        {rows.map(([from, to, kind, why]) => (
          <li key={from + kind}>
            <code>{from}</code>
            <span className={s.arrow} data-kind={kind.startsWith("301") ? "r" : "c"}>{kind}</span>
            <code>{to}</code>
            <span className={s.mapWhy}>{why}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

export function PullRequest() {
  const i = ISSUE.canonical;
  return (
    <Sheet file="SEO-01 · Make every canonical self-referencing" kind="Pull request · 4 files">
      <div className={s.pr}>
        <ul className={s.checks}>
          <li data-ok="">Build check added: a canonical must resolve to a 200 on its own URL</li>
          <li data-ok="">Staging re-crawl: 0 canonical conflicts on 24 URLs</li>
          <li>Merge, deploy, then request indexing for the three changed URLs</li>
        </ul>
        <pre className={s.diff} tabIndex={0} aria-label="Diff of the canonical fix">
          <code>
            {i.diff.split("\n").slice(0, 12).map((l, k) => (
              <span key={k} data-k={l.startsWith("---") || l.startsWith("+++") ? "f" : l[0] === "+" ? "a" : l[0] === "-" ? "d" : undefined}>{l}{"\n"}</span>
            ))}
          </code>
        </pre>
      </div>
    </Sheet>
  );
}

export function Verification() {
  const a = health(NONE).rows, b = health(ALL).rows;
  const ga = health(NONE).g, gb = health(ALL).g;
  return (
    <Sheet file="recrawl-verification.txt" kind="Same crawler, same 24 URLs">
      <table className={s.table}>
        <thead><tr><th scope="col">Check</th><th scope="col" className={s.n}>Crawl 1</th><th scope="col" className={s.n}>Re-crawl</th></tr></thead>
        <tbody>
          {a.map(([label, v], j) => (
            <tr key={label}><th scope="row">{label}</th><td className={s.n}>{v}</td><td className={s.n} data-better={b[j][1] < v ? "" : undefined}>{b[j][1]}</td></tr>
          ))}
          <tr><th scope="row">Equity on the orphan page (top page = 100)</th><td className={s.n}>{ga.eq[23].toFixed(1)}</td><td className={s.n} data-better="">{gb.eq[23].toFixed(1)}</td></tr>
          <tr><th scope="row">Service template LCP p75</th><td className={s.n}>{`${LCP.service} s`}</td><td className={s.n} data-better="">{`${LCP_AFTER} s lab`}</td></tr>
        </tbody>
      </table>
      <p className={s.foot}>Verification proves the fix is live and read correctly. It is not a ranking report; that comes from search data in the weeks after.</p>
    </Sheet>
  );
}

export function QueryMap() {
  return (
    <Sheet file="query-to-url-map.csv" kind="For editors · example data">
      <div className={s.scroll}>
        <table className={`${s.table} ${s.stack}`}>
          <thead><tr><th scope="col">Query</th><th scope="col">Intent</th><th scope="col">Should be answered by</th><th scope="col">Answered by today</th><th scope="col" className={s.n}>Impressions</th></tr></thead>
          <tbody>
            {QUERIES.map((q) => {
              const today = q.rows.map((r) => U[r.page].p);
              const ok = q.intended != null && today.length === 1 && q.rows[0].page === q.intended;
              return (
                <tr key={q.q}>
                  <th scope="row">{q.q}</th>
                  <td data-label="Intent">{q.intent}</td>
                  <td data-label="Should be answered by"><code className={s.path}>{q.intended != null ? U[q.intended].p : "/"}</code></td>
                  <td data-label="Answered by today">
                    {today.map((t) => <code key={t} className={s.path} data-ok={ok || q.intended == null ? "" : undefined}>{t}</code>)}
                  </td>
                  <td className={s.n} data-label="Impressions (example)">{fmt(q.rows.reduce((n, r) => n + r.imp, 0))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={s.foot}>{`Example query export for ${HOST}, a fictional property. Last 28 days.`}</p>
    </Sheet>
  );
}

export function TemplateVitals() {
  const rows = (["home", "service", "location", "blog", "product"] as const).map((t) => ({ t, v: LCP[t], n: U.filter((x) => x.t === t && x.code === 200).length }));
  const max = 4.5;
  return (
    <Sheet file="vitals-by-template.json" kind="Field sample · p75 LCP">
      <div className={s.vitals} role="img" aria-label={`Largest contentful paint at p75 by template: ${rows.map((r) => `${r.t} ${r.v} seconds`).join(", ")}. Good is up to 2.5 seconds, poor above 4.`}>
        <div className={s.bands} aria-hidden="true">
          <span style={{ width: `${(2.5 / max) * 100}%` }}>good ≤ 2.5 s</span>
          <span style={{ width: `${(1.5 / max) * 100}%` }}>needs work</span>
          <span>poor</span>
        </div>
        {rows.map((r) => (
          <div key={r.t} className={s.vrow}>
            <span className={s.vlabel}>{r.t}<em>{`${r.n} pages`}</em></span>
            <span className={s.vtrack}>
              <span className={s.vbar} data-bad={r.v > 2.5 ? "" : undefined} style={{ width: `${(r.v / max) * 100}%` }} />
              {r.t === "service" && <span className={s.vafter} style={{ left: `${(LCP_AFTER / max) * 100}%` }} title="Lab result after SEO-04" />}
            </span>
            <span className={s.vval}>{`${r.v} s`}</span>
          </div>
        ))}
      </div>
      <p className={s.foot}>{`One template, not 24 pages: the service hero fix moves six URLs at once. Ring: ${LCP_AFTER} s lab result after ${ISSUES.find((i) => i.id === "lcp")!.code}.`}</p>
    </Sheet>
  );
}
