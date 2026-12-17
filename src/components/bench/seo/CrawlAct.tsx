"use client";

import { useState } from "react";
import { ISSUES, NODES, URLS_CRAWLED, healthAt, issueOn, type Node } from "./model";
import { Count } from "./motion";
import s from "./crawl.module.css";

/*
 * Act one: the site map as the crawler reads it. Pages light as they are
 * reached (the beam marks how far it has got); a page with a problem turns
 * amber, and its problem joins the list. Then the fixes ship, biggest first:
 * each page clears, the line is checked off and the health score climbs.
 * Hovering a page opens its reading: status, time, and the problem or fix.
 */

const BY_ID = new Map(NODES.map((n) => [n.id, n]));
const curve = (a: Node, b: Node) => {
  const mx = (a.x + b.x) / 2;
  return `M${a.x} ${a.y}C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
};
const EDGES = NODES.flatMap((n) => n.from.map((p) => ({ id: `${p}-${n.id}`, child: n.id, d: curve(BY_ID.get(p)!, n) })));

export function CrawlAct({ crawl, fixed }: { crawl: number; fixed: number }) {
  const [peek, setPeek] = useState<string | null>(null);
  const reached = new Set(NODES.slice(0, crawl).map((n) => n.id));
  const cleared = new Set(ISSUES.slice(0, fixed).flatMap((i) => i.nodes));
  const found = ISSUES.filter((i) => i.nodes.every((n) => reached.has(n)));
  const head = crawl > 0 && crawl < NODES.length ? NODES[crawl - 1] : null;
  const beam = crawl === 0 ? 0 : crawl >= NODES.length ? 100 : NODES[crawl - 1].x;
  const state = (n: Node) => (!reached.has(n.id) ? "idle" : cleared.has(n.id) ? "fixed" : issueOn(n.id) ? "issue" : "ok");
  const peeked = peek ? BY_ID.get(peek) : null;
  const health = crawl < NODES.length ? null : healthAt(fixed);

  return (
    <div className={s.act}>
      <div className={s.map} onPointerLeave={() => setPeek(null)}>
        <p className={s.mapHead}>
          <span>Site map</span>
          <span>
            {NODES.length} of {URLS_CRAWLED} pages shown
          </span>
        </p>
        <ul className={s.legend} role="list" aria-label="Key">
          <li data-k="ok">Read</li>
          <li data-k="issue">Problem</li>
          <li data-k="fixed">Fixed</li>
        </ul>
        <div className={s.field}>
        <div className={s.beam} style={{ transform: `translateX(${beam}%)` }} data-done={crawl >= NODES.length ? "" : undefined} aria-hidden="true">
          <span />
        </div>
        <svg className={s.edges} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {EDGES.map((e) => (
            <path key={e.id} d={e.d} className={s.edgeBase} />
          ))}
          {EDGES.map((e) => (
            <path key={`${e.id}-lit`} d={e.d} pathLength={1} className={s.edgeLit} data-on={reached.has(e.child) ? "" : undefined} />
          ))}
        </svg>
        <ul className={s.nodes} role="list" aria-label="Pages read">
          {NODES.map((n) => {
            const st = state(n);
            return (
              <li
                key={n.id}
                className={s.node}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                data-state={st}
                data-key={n.key ? "" : undefined}
                data-head={head?.id === n.id ? "" : undefined}
                data-orphan={n.from.length === 0 && n.id !== "home" ? "" : undefined}
                data-right={n.x > 70 ? "" : undefined}
                onPointerEnter={() => setPeek(n.id)}
              >
                <span className={s.dot} aria-hidden="true" />
                <span className={s.path}>
                  <span className={s.long}>{n.path}</span>
                  <span className={s.short}>{n.short ?? n.path}</span>
                </span>
              </li>
            );
          })}
        </ul>
        {peeked && reached.has(peeked.id) && <Reading node={peeked} cleared={cleared.has(peeked.id)} />}
        </div>
      </div>

      <div className={s.panel}>
        <div className={s.score}>
          <span className={s.scoreLabel}>Site health</span>
          <span className={s.scoreValue} data-ready={health !== null ? "" : undefined}>
            {health === null ? "–" : <Count value={health} />}
          </span>
          <span className={s.scoreBar} aria-hidden="true">
            <span style={{ transform: `scaleX(${(health ?? 0) / 100})` }} />
          </span>
          <span className={s.scoreNote}>
            <Count value={Math.round((Math.min(crawl, NODES.length) / NODES.length) * URLS_CRAWLED)} /> of {URLS_CRAWLED} URLs read
          </span>
        </div>
        <ol className={s.issues} role="list" aria-label="Problems found">
          {ISSUES.map((i, k) => {
            const on = found.includes(i);
            const done = k < fixed;
            return (
              <li key={i.id} className={s.issue} data-on={on ? "" : undefined} data-done={done ? "" : undefined} aria-hidden={on ? undefined : true}>
                <span className={s.sev} data-sev={i.severity}>
                  {done ? "Fixed" : i.severity}
                </span>
                <span className={s.issueText}>
                  <span className={s.issueTitle} aria-hidden={done ? true : undefined}>
                    {i.title}
                  </span>
                  <span className={s.issueFix} aria-hidden={done ? undefined : true}>
                    {i.fix}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function Reading({ node, cleared }: { node: Node; cleared: boolean }) {
  const issue = issueOn(node.id);
  const status = issue?.id === "404" && !cleared ? "404 Not found" : issue?.id === "chain" && !cleared ? "301, three hops" : "200 OK";
  const ms = issue?.id === "slow" && cleared ? 1600 : node.ms;
  return (
    <div className={s.reading} style={{ left: `${node.x}%`, top: `${node.y}%` }} data-right={node.x > 55 ? "" : undefined} data-top={node.y < 25 ? "" : undefined} aria-hidden="true">
      <p className={s.readingPath}>{node.path}</p>
      <p className={s.readingMeta}>
        <span>{status}</span>
        <span>{(ms / 1000).toFixed(1)} s</span>
        <span>{node.from.length ? `Linked from ${node.from.length === 1 ? BY_ID.get(node.from[0])!.path : `${node.from.length} pages`}` : node.id === "home" ? "Start" : "Sitemap only"}</span>
      </p>
      {issue && <p className={s.readingIssue} data-done={cleared ? "" : undefined}>{cleared ? issue.fix : issue.title}</p>}
    </div>
  );
}
