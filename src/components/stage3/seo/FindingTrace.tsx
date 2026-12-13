/* One finding followed end to end, with the same model as the workspace:
   the orphan service page, from sitemap entry to verified re-crawl. */

import { graphOf, HOST, ISSUE, NONE, ORPHAN, QUERIES, STATE, stateOf, U, type Fx } from "./model";
import s from "./trace.module.css";

const DEPLOYED: Fx = { ...NONE, canonical: true, orphan: true, broken: true };

export function FindingTrace() {
  const before = graphOf(NONE);
  const after = graphOf(DEPLOYED);
  const html = U.map((_, k) => k).filter((k) => before.eq[k] > 0).sort((a, b) => before.eq[b] - before.eq[a]);
  const q = QUERIES.find((x) => x.intended === ORPHAN)!;
  const diff = ISSUE.orphan.diff.split("\n").filter((l) => !l.startsWith("---") && !l.startsWith("+++"));

  return (
    <ol className={s.trace}>
      <li data-tone="warn">
        <p className={s.step}>Found</p>
        <h3>Listed, never linked</h3>
        <pre className={s.code}><code>{`<!-- sitemap.xml -->\n<loc>https://${HOST}\n  /services/legionella-risk-assessment/</loc>`}</code></pre>
        <p className={s.cap}>{`In the sitemap. 0 of ${html.length} HTML pages link to it, so the crawler reaches it only from the sitemap.`}</p>
      </li>
      <li data-tone="warn">
        <p className={s.step}>Weighed</p>
        <h3>{`Lowest equity of ${html.length} pages`}</h3>
        <div className={s.bars} role="img" aria-label={`Internal link equity of ${html.length} HTML pages, highest to lowest. The orphan page is last at ${before.eq[ORPHAN].toFixed(1)}.`}>
          {html.map((k) => (
            <span key={k} style={{ height: `${Math.max(3, before.eq[k])}%` }} data-hit={k === ORPHAN ? "" : undefined} />
          ))}
        </div>
        <p className={s.cap}>{`Equity ${before.eq[ORPHAN].toFixed(1)} against a top page of 100: it receives only the share every URL gets, nothing from links.`}</p>
      </li>
      <li data-tone="warn">
        <p className={s.step}>Read against search</p>
        <h3>The wrong page answers</h3>
        <dl className={s.query}>
          <div><dt>Query</dt><dd>{q.q}</dd></div>
          <div><dt>Answered by</dt><dd>{`${U[q.rows[0].page].p} · position ${q.rows[0].pos}`}</dd></div>
          <div><dt>Intended page</dt><dd>{`${STATE[stateOf(ORPHAN, NONE)].label}`}</dd></div>
        </dl>
        <p className={s.cap}>A checklist post fields a service query because the service page cannot compete from outside the link graph.</p>
      </li>
      <li data-tone="ok">
        <p className={s.step}>Fixed</p>
        <h3>Two files, two lines</h3>
        <pre className={s.code}>
          <code>
            {diff.map((l, k) => <span key={k} data-add={l.startsWith("+") ? "" : undefined}>{l}{"\n"}</span>)}
          </code>
        </pre>
        <p className={s.cap}>Linked from the services hub and from planned maintenance, its closest relative. With SEO-03, the old 404 guide redirects here too.</p>
      </li>
      <li data-tone="ok">
        <p className={s.step}>Verified</p>
        <h3>In the tree, at depth 2</h3>
        <table className={s.verify}>
          <tbody>
            <tr><th scope="row">Click depth</th><td>none</td><td>{after.depth[ORPHAN]}</td></tr>
            <tr><th scope="row">Inlinks</th><td>{before.inl[ORPHAN]}</td><td>{after.inl[ORPHAN]}</td></tr>
            <tr><th scope="row">Equity</th><td>{before.eq[ORPHAN].toFixed(1)}</td><td>{after.eq[ORPHAN].toFixed(1)}</td></tr>
            <tr><th scope="row">Crawler verdict</th><td>not indexed</td><td>indexable</td></tr>
          </tbody>
        </table>
        <p className={s.cap}>The re-crawl proves the fix is live. Whether the page then ranks is read from search data in the weeks after; it is not modelled here.</p>
      </li>
    </ol>
  );
}
