"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ISSUES, NODES, URLS_CRAWLED, healthAt, issueOn, type Node } from "./model";
import { Count, reduced } from "./motion";
import s from "./crawl.module.css";

/*
 * Act one: the finished crawl. The site map by depth, each page labelled
 * above its line, the page no link reaches set apart in its own corner; a
 * page with a problem is marked in vermilion and its problem is on the list
 * beside it. Then the fixes ship, biggest first: each page clears, its line
 * turns to the fix and the health score climbs. Pointing at a page (or
 * tapping it) opens its reading: status, time, where it is linked from, and
 * the problem or the fix.
 */

const BY_ID = new Map(NODES.map((n) => [n.id, n]));
const curve = (a: Node, b: Node) => {
  const mx = (a.x + b.x) / 2;
  return `M${a.x} ${a.y}C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
};
const EDGES = NODES.flatMap((n) => n.from.map((p) => ({ id: `${p}-${n.id}`, d: curve(BY_ID.get(p)!, n) })));
const ORPHAN = NODES.find((n) => n.from.length === 0 && n.id !== "home");

export function CrawlAct({ fixed }: { fixed: number }) {
  const [peek, setPeek] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const cleared = new Set(ISSUES.slice(0, fixed).flatMap((i) => i.nodes));
  const state = (n: Node) => (cleared.has(n.id) ? "fixed" : issueOn(n.id) ? "issue" : "ok");
  const peeked = peek ? BY_ID.get(peek) : null;
  const health = healthAt(fixed);
  const open = ISSUES.length - fixed;

  /* Where the list is taller than its room (a phone), it shows whole rows only... */
  useLayoutEffect(() => {
    const l = list.current;
    if (!l) return;
    const fit = () => {
      l.style.height = "";
      l.style.flex = "";
      const row = l.children[0]?.getBoundingClientRect().height ?? 0;
      if (!row || l.scrollHeight <= l.clientHeight + 1) return;
      l.style.height = `${Math.floor(Math.max(1, Math.floor(l.clientHeight / row)) * row)}px`;
      l.style.flex = "none";
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(l.parentElement!);
    return () => ro.disconnect();
  }, []);
  /* ...and keeps the latest fix in view, scrolled by whole rows. */
  useEffect(() => {
    const l = list.current;
    if (!l || l.scrollHeight <= l.clientHeight + 1) return;
    const rows = [...l.children] as HTMLElement[];
    const last = rows[Math.max(0, fixed - 1)];
    if (!last) return;
    const bottom = last.offsetTop + last.offsetHeight - rows[0].offsetTop;
    const first = rows.find((r) => bottom - (r.offsetTop - rows[0].offsetTop) <= l.clientHeight + 1) ?? last;
    l.scrollTo({ top: fixed === 0 ? 0 : first.offsetTop - rows[0].offsetTop, behavior: reduced() ? "auto" : "smooth" });
  }, [fixed]);

  /* A mouse reads by pointing; a finger or a pen by tapping, and tapping again puts it away. */
  const point = (id: string) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setPeek(id);
  };
  const tap = (id: string) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    e.stopPropagation();
    setPeek((p) => (p === id ? null : id));
  };

  return (
    <div className={s.act}>
      <div
        className={s.map}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPeek(null)}
        onPointerUp={(e) => e.pointerType !== "mouse" && setPeek(null)}
      >
        <p className={s.mapHead}>
          <span>Site map</span>
          <span>
            {URLS_CRAWLED} of {URLS_CRAWLED} URLs read · {NODES.length} shown
          </span>
        </p>
        <div className={s.field}>
          {ORPHAN && (
            <div className={s.apart} style={{ left: `${ORPHAN.x - 4}%`, top: `${ORPHAN.y - 22}%` }} aria-hidden="true">
              <span>
                Not linked<span className={s.apartMore}> from any page</span>
              </span>
            </div>
          )}
          <svg className={s.edges} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {EDGES.map((e) => (
              <path key={e.id} d={e.d} />
            ))}
          </svg>
          <ul className={s.nodes} role="list" aria-label="Pages read">
            {NODES.map((n) => {
              const st = state(n);
              const issue = issueOn(n.id);
              return (
                <li
                  key={n.id}
                  className={s.node}
                  style={{ left: `${n.x}%`, top: `${n.y}%` }}
                  data-node={n.id}
                  data-state={st}
                  data-key={n.key ? "" : undefined}
                  data-over={n.over ? "" : undefined}
                  data-end={n.x > 70 ? "" : undefined}
                  data-peek={peek === n.id ? "" : undefined}
                  onPointerEnter={point(n.id)}
                  onPointerUp={tap(n.id)}
                >
                  <span className={s.dot} aria-hidden="true" />
                  <span className={s.label} aria-hidden="true">
                    {n.label}
                  </span>
                  <span className="sr-only">
                    {n.path}
                    {issue ? `: ${st === "fixed" ? issue.fix : issue.title}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>
          {peeked && <Reading key={peeked.id} node={peeked} cleared={cleared.has(peeked.id)} />}
        </div>
        <ul className={s.legend} role="list" aria-label="Key">
          <li data-k="ok">Read</li>
          <li data-k="issue">Problem</li>
          <li data-k="fixed">Fixed</li>
        </ul>
      </div>

      <div className={s.panel}>
        <div className={s.score}>
          <span className={s.scoreLabel}>Site health</span>
          <span className={s.scoreValue}>
            <Count value={health} />
          </span>
          <span className={s.scoreNote}>{open ? `${open} of ${ISSUES.length} problems open` : `All ${ISSUES.length} problems fixed`}</span>
          <span className={s.scoreBar} aria-hidden="true">
            <span style={{ transform: `scaleX(${health / 100})` }} />
          </span>
        </div>
        <ol ref={list} className={s.issues} role="list" aria-label="Problems found">
          {ISSUES.map((i, k) => {
            const done = k < fixed;
            return (
              <li key={i.id} className={s.issue} data-done={done ? "" : undefined}>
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

/** A page's reading, beside its node: away from the nearer edges, so it stays inside the map. */
function Reading({ node, cleared }: { node: Node; cleared: boolean }) {
  const issue = issueOn(node.id);
  const status = issue?.id === "404" && !cleared ? "404 Not found" : issue?.id === "chain" && !cleared ? "301, three hops" : "200 OK";
  const ms = issue?.id === "slow" && cleared ? 1600 : node.ms;
  const from = node.from.length ? `Linked from ${node.from.length === 1 ? BY_ID.get(node.from[0])!.path : `${node.from.length} pages`}` : node.id === "home" ? "Where the crawl starts" : "In the sitemap only";
  return (
    <div
      className={s.reading}
      style={{ left: `${node.x}%`, top: `${node.y}%` }}
      data-left={node.x > 60 ? "" : undefined}
      data-up={node.y > 50 ? "" : undefined}
      data-low={node.y > 55 ? "" : undefined}
      aria-hidden="true"
    >
      <p className={s.readingPath}>{node.path}</p>
      <p className={s.readingMeta}>
        <span>{status}</span>
        <span>{(ms / 1000).toFixed(1)} s</span>
        <span>{from}</span>
      </p>
      {issue && (
        <p className={s.readingIssue} data-done={cleared ? "" : undefined}>
          {cleared ? issue.fix : issue.title}
        </p>
      )}
    </div>
  );
}
