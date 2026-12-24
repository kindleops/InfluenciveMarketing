"use client";

import type { ReactNode } from "react";
import { Choice } from "./Choice";
import { LANES, MEMBERS, SLOTS, TREE, crawlOrder, indexOf, linksOf, statusOf, type NodeId } from "./model";
import type { Block, OrganicSite, Run, Slot } from "./types";
import { short, type St } from "./view";
import s from "./organic.module.css";

/*
 * The inspector's tools, one per stage, and the two cards a stage opens over
 * the graph (the result preview and the revised page). All text is server
 * rendered; every figure is labelled simulated where it is shown.
 */

export type Act = {
  set: (patch: Partial<St>) => void;
  select: (id: NodeId | null) => void;
  replay: () => void;
};

type P = { site: OrganicSite; st: St; act: Act };

/* ---- 01 Crawl -------------------------------------------------------------- */

export function CrawlPanel({ site, st, act }: P) {
  const order = crawlOrder(st.fixed);
  const reached = order.slice(0, st.reached);
  const n = (f: (id: Slot) => boolean) => reached.filter((o) => f(o.id)).length;
  const code = (id: Slot) => statusOf(id, site, st.fixed).code;
  const stats = [
    { k: "URLs", v: reached.length },
    { k: "200", v: n((id) => code(id) === "200") },
    { k: "3xx", v: n((id) => code(id) === "301") },
    { k: "4xx", v: n((id) => code(id) === "404") },
    { k: "Blocked", v: n((id) => code(id) === "—") },
    { k: "Max depth", v: Math.max(0, ...reached.map((o) => o.depth ?? 0)) },
  ];
  const log = reached.slice(-6);
  return (
    <>
      <dl className={s.stats}>
        {stats.map((x) => (
          <div key={x.k}>
            <dt>{x.k}</dt>
            <dd>{x.v}</dd>
          </div>
        ))}
      </dl>
      <div className={s.log} role="group" aria-label="Crawl log, most recent last">
        <div className={s.logHead} aria-hidden="true">
          <span>Status</span>
          <span>URL</span>
          <span>Depth</span>
        </div>
        <ol role="list">
          {/* Rows are keyed by slot, so earlier rows change text in place (no layout
              shift); only the newest row mounts, and animates in. */}
          {log.map((o, i) => {
            const st0 = statusOf(o.id, site, st.fixed);
            return (
              <li key={i === log.length - 1 ? `new-${o.id}` : `slot-${i}`} data-tone={st0.tone}>
                <span className={s.logCode}>{st0.code === "—" ? "robots" : st0.code}</span>
                <span className={s.logUrl}>{site.pages[o.id].path}</span>
                <span className={s.logDepth}>{o.depth == null ? "sitemap" : o.depth}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className={s.actions}>
        <button type="button" className={s.ghost} onClick={act.replay}>
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
            <path d="M2.2 6a3.8 3.8 0 1 0 1.1-2.7M2.2 1.6v2.3h2.3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Replay the crawl
        </button>
        <span className={s.quiet}>{st.fixed ? "After the work" : "Before the work"}</span>
      </div>
    </>
  );
}

/* ---- 02 Intent ------------------------------------------------------------- */

export function IntentPanel({ site, st, act }: P) {
  const c = site.clusters[st.cluster];
  return (
    <>
      <Choice
        grid
        label="Search intent groups"
        value={st.cluster}
        onChange={(k) => act.set({ cluster: k })}
        options={site.clusters.map((g, i) => ({
          key: i,
          label: g.label,
          sub: <span className={s.mono}>{g.intent}</span>,
          aside: <span className={s.count} data-q={i}>{MEMBERS[i].length}</span>,
        }))}
      />
      <div className={s.sub}>
        <p className={s.subHead}>Searches in this group</p>
        <ul className={s.queries} role="list" data-q={st.cluster}>
          {c.queries.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </div>
      {st.cluster === 0 ? (
        <p className={s.note} data-tone={st.fixed ? "ok" : "warn"}>
          <b>{st.fixed ? "Resolved" : "Two pages compete"}</b> for “{site.conflict.query}”. {st.fixed ? site.conflict.fix : `${short(site.pages.blog.path)} and ${short(site.pages.c12.path)} both target it.`}
        </p>
      ) : null}
    </>
  );
}

/* ---- 03 Architecture ------------------------------------------------------- */

export function ArchPanel({ site, st, act }: P) {
  const kids = (p: Slot) => TREE.filter(([a]) => a === p).map(([, b]) => b);
  const item = (id: Slot, depth: number) => (
    <button key={id} type="button" className={s.treeItem} aria-pressed={st.selected === id} onClick={() => act.select(st.selected === id ? null : id)} data-warn={id === "orphan" && !st.fixed ? "" : undefined}>
      <span className={s.mono}>{depth === 0 ? site.host : short(site.pages[id].path)}</span>
      {id === "orphan" && !st.fixed ? <span className={s.flag}>no links in</span> : null}
    </button>
  );
  const row = (id: Slot, depth: number, last: boolean): ReactNode => (
    <li key={id} style={{ ["--d" as string]: depth }} data-last={last ? "" : undefined}>
      {item(id, depth)}
    </li>
  );
  const top = ["p1", "p2", "p3"] as Slot[];
  const shared = ["bio", "cost", "book"] as Slot[];
  const selected = st.selected && SLOTS.includes(st.selected as Slot) ? (st.selected as Slot) : (site.schema.page as Slot);
  const crumbs = (() => {
    const out: Slot[] = [selected];
    let at: Slot = selected;
    for (let i = 0; i < 4; i++) {
      const parent = TREE.find(([, b]) => b === at)?.[0];
      if (!parent) break;
      out.unshift(parent);
      at = parent;
    }
    return out;
  })();
  return (
    <>
      <ul className={s.tree} role="list" aria-label="Site architecture">
        {top.map((p) => [row(p, 1, false), ...kids(p).map((k, i, a) => row(k, 2, i === a.length - 1))])}
        <li style={{ ["--d" as string]: 1 }} className={s.treeShared}>
          {shared.map((p) => item(p, 1))}
        </li>
      </ul>
      <div className={s.crumbs}>
        <p className={s.subHead}>Breadcrumb · {short(site.pages[selected].path)}</p>
        <p className={s.crumbLine}>
          {crumbs.map((id, i) => (
            <span key={id}>
              {i ? <span aria-hidden="true"> › </span> : null}
              {id === "home" ? "Home" : site.pages[id].title.split(":")[0]}
            </span>
          ))}
        </p>
      </div>
    </>
  );
}

/* ---- 04 Links -------------------------------------------------------------- */

export function LinksPanel({ site, st, act }: P) {
  const sel = (st.selected && SLOTS.includes(st.selected as Slot) ? st.selected : "p1") as Slot;
  const links = linksOf(st.fixed);
  const ins = links.filter((e) => e.b === sel);
  const outs = links.filter((e) => e.a === sel);
  const audit = [
    { k: "Pages nothing links to", before: 1, after: 0 },
    { k: "Links to a missing page", before: 1, after: 0 },
    { k: "Links through a redirect", before: 1, after: 0 },
  ];
  const list = (edges: typeof links, end: "a" | "b") =>
    edges.length ? (
      edges.map((e) => (
        <li key={`${e.a}${e.b}`}>
          <button type="button" className={s.linkItem} onClick={() => act.select(e[end])}>
            <span className={s.mono}>{short(site.pages[e[end] as Slot].path)}</span>
            <span className={s.quiet}>{e.w > 1 ? `${e.w} links` : "1 link"}</span>
          </button>
        </li>
      ))
    ) : (
      <li className={s.empty}>None</li>
    );
  return (
    <>
      <ul className={s.audit} role="list">
        {audit.map((a) => (
          <li key={a.k} data-tone={st.fixed ? "ok" : "warn"}>
            <span>{a.k}</span>
            <span className={s.auditN}>
              {st.fixed ? (
                <>
                  <s className={s.was}>{a.before}</s> {a.after}
                </>
              ) : (
                a.before
              )}
            </span>
          </li>
        ))}
      </ul>
      <div className={s.linkCols}>
        <div>
          <p className={s.subHead}>
            Into <span className={s.mono}>{short(site.pages[sel].path)}</span>
          </p>
          <ul role="list" className={s.linkList}>
            {list(ins, "a")}
          </ul>
        </div>
        <div>
          <p className={s.subHead}>Out of it</p>
          <ul role="list" className={s.linkList}>
            {list(outs.slice(0, 6), "b")}
          </ul>
        </div>
      </div>
      <p className={s.quiet}>Choose any page in the graph to read its links.</p>
    </>
  );
}

/* ---- 05 Schema ------------------------------------------------------------- */

export function SchemaPanel({ site, st }: P) {
  const lines = site.schema.lines.filter((l) => !(st.fixed && l.bad && l.bad.fixed === null));
  const errors = site.schema.lines.filter((l) => l.bad?.level === "error").length;
  const warnings = site.schema.lines.filter((l) => l.bad?.level === "warning").length;
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  /* A removed property leaves the one before it last in its object: drop its comma. */
  const text = lines.map((l, i) => {
    const t = st.fixed && l.bad?.fixed ? l.bad.fixed : l.code;
    const next = lines[i + 1];
    return next && next.d < l.d && /^[}\]]/.test(next.code) && t.endsWith(",") ? t.slice(0, -1) : t;
  });
  return (
    <>
      <div className={s.valHead} data-tone={st.fixed ? "ok" : "bad"}>
        <span className={s.mono}>{short(site.pages[site.schema.page].path)}</span>
        <span className={s.valState}>{st.fixed ? "Valid · 0 errors" : `${plural(errors, "error")} · ${plural(warnings, "warning")}`}</span>
      </div>
      <pre className={s.code} aria-label={`Structured data on ${site.pages[site.schema.page].path}`}>
        {lines.map((l, i) => {
          const bad = l.bad && !st.fixed;
          const fixed = l.bad && st.fixed;
          return (
            <span key={i} className={s.codeLine} data-tone={bad ? (l.bad!.level === "error" ? "bad" : "warn") : fixed ? "ok" : undefined}>
              <span className={s.ln} aria-hidden="true">
                {i + 1}
              </span>
              <code style={{ paddingLeft: `${l.d * 2}ch` }}>{text[i]}</code>
              {bad ? <span className={s.codeNote}>{l.bad!.note}</span> : null}
            </span>
          );
        })}
      </pre>
      <p className={s.quiet}>
        <span className={s.mono}>{site.schema.types}</span> · {site.schema.note}
      </p>
    </>
  );
}

/* ---- 06 Index & vitals ----------------------------------------------------- */

const VITALS = [
  { k: "LCP", name: "Largest contentful paint", good: 2.5, poor: 4, max: 5, unit: "s", fmt: (v: number) => v.toFixed(1) },
  { k: "INP", name: "Interaction to next paint", good: 200, poor: 500, max: 600, unit: "ms", fmt: (v: number) => String(v) },
  { k: "CLS", name: "Cumulative layout shift", good: 0.1, poor: 0.25, max: 0.3, unit: "", fmt: (v: number) => v.toFixed(2) },
] as const;

export function IndexPanel({ site, st }: P) {
  const counts = [0, 0, 0];
  for (const id of SLOTS) counts[indexOf(id, st.fixed).lane]++;
  const vals = [site.vitals.lcp, site.vitals.inp, site.vitals.cls];
  return (
    <>
      <ul className={s.lanes} role="list">
        {LANES.map((l, i) => (
          <li key={l} data-lane={i}>
            <span className={s.laneN}>{counts[i]}</span>
            <span>{l}</span>
          </li>
        ))}
      </ul>
      <p className={s.subHead}>
        Core Web Vitals · {site.vitals.template} <span className={s.quiet}>· simulated field data</span>
      </p>
      <ul className={s.vitals} role="list">
        {VITALS.map((v, i) => {
          const now = vals[i][st.fixed ? 1 : 0];
          const tone = now <= v.good ? "ok" : now <= v.poor ? "warn" : "bad";
          return (
            <li key={v.k} data-tone={tone}>
              <div className={s.vTop}>
                <span className={s.vKey}>
                  {v.k} <span className={s.quiet}>{v.name}</span>
                </span>
                <span className={s.vVal}>
                  {v.fmt(now)}
                  {v.unit ? <small> {v.unit}</small> : null}
                </span>
              </div>
              <div className={s.meter} aria-hidden="true">
                <span className={s.zone} style={{ ["--a" as string]: 0, ["--b" as string]: v.good / v.max }} data-z="good" />
                <span className={s.zone} style={{ ["--a" as string]: v.good / v.max, ["--b" as string]: v.poor / v.max }} data-z="mid" />
                <span className={s.zone} style={{ ["--a" as string]: v.poor / v.max, ["--b" as string]: 1 }} data-z="poor" />
                <span className={s.pin} style={{ ["--v" as string]: Math.min(1, now / v.max) }} />
              </div>
              <p className={s.vFix}>{st.fixed ? site.vitals.fixes[i] : `Good is ${v.fmt(v.good)}${v.unit ? ` ${v.unit}` : ""} or less`}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---- 07 Result ------------------------------------------------------------- */

export function ResultPanel({ site, st, act }: P) {
  const r = site.serp[st.query];
  const page = site.pages[r.page];
  return (
    <>
      <Choice
        label="Search"
        value={st.query}
        onChange={(k) => act.set({ query: k })}
        options={site.serp.map((x, i) => ({ key: i, label: site.clusters[x.cluster].queries[0], sub: <span className={s.mono}>{site.clusters[x.cluster].intent}</span> }))}
      />
      <dl className={s.built}>
        <div>
          <dt>Title tag</dt>
          <dd>{r.title.length} characters</dd>
        </div>
        <div>
          <dt>Description</dt>
          <dd>{r.snippet.length} characters</dd>
        </div>
        <div>
          <dt>Canonical</dt>
          <dd className={s.mono}>{page.path}</dd>
        </div>
        <div>
          <dt>Structured data</dt>
          <dd data-tone={r.page === site.schema.page && !st.fixed ? "bad" : "ok"}>{r.page === site.schema.page ? (st.fixed ? "Valid" : "Errors, fix first") : "BreadcrumbList · valid"}</dd>
        </div>
      </dl>
    </>
  );
}

/** The result preview, over the graph. */
export function SerpCard({ site, st, identity }: P & { identity: Identity }) {
  const r = site.serp[st.query];
  const q = site.clusters[r.cluster].queries[0];
  const words = new Set(q.toLowerCase().split(/\s+/).filter((w) => w.length > 2));
  const bold = (text: string) =>
    text.split(/(\s+)/).map((w, i) => (words.has(w.toLowerCase().replace(/[^a-z0-9-]/g, "")) ? <b key={i}>{w}</b> : w));
  const crumb = [site.host, ...site.pages[r.page].path.split("/").filter(Boolean)].join(" › ");
  return (
    <div className={s.serp}>
      <div className={s.serpBar}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
          <circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M9.2 9.2 12.4 12.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <span className={s.serpQ}>{q}</span>
      </div>
      <div className={s.serpResult}>
        <div className={s.serpSite}>
          <span className={s.serpMark} style={{ background: identity.color ?? "#2a6f78" }} aria-hidden="true">
            {identity.mark}
          </span>
          <span>
            <span className={s.serpName}>{identity.name}</span>
            <span className={s.serpUrl}>{crumb}</span>
          </span>
        </div>
        <p className={s.serpTitle}>{r.title}</p>
        <p className={s.serpSnippet}>{bold(r.snippet)}</p>
        {r.extra ? <p className={s.serpExtra}>{r.extra}</p> : null}
      </div>
      <ul className={s.serpNotes} role="list" aria-label="Where each part comes from">
        <li>
          <span>Site name and URL</span>
          <span className={s.mono}>WebSite markup, the page&apos;s path</span>
        </li>
        <li>
          <span>Title</span>
          <span className={s.mono}>&lt;title&gt;</span>
        </li>
        <li>
          <span>Description</span>
          <span className={s.mono}>meta description, if the search matches it</span>
        </li>
      </ul>
      <p className={s.cardFoot}>Result preview for an example site · not a ranking</p>
    </div>
  );
}

/* ---- 08 Revision ----------------------------------------------------------- */

export const VERSIONS = ["Draft", "In review", "Published"] as const;

export function RevisionPanel({ site, st, act }: P) {
  const signed = st.version === 2;
  return (
    <>
      <Choice
        label="Version of the page"
        variant="segmented"
        value={st.version}
        onChange={(k) => act.set({ version: k })}
        options={VERSIONS.map((v, i) => ({ key: i, label: v }))}
      />
      <div className={s.signoff} data-on={signed ? "" : undefined}>
        <span className={s.avatar} aria-hidden="true">
          {site.revision.reviewer
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </span>
        <span>
          <span className={s.signWho}>{site.revision.reviewer}</span>
          <span className={s.quiet}>Reviewer</span>
        </span>
        <span className={s.signState}>{signed ? "Signed off" : st.version === 1 ? "Reviewing" : "Not yet sent"}</span>
      </div>
      <ul className={s.checks} role="list">
        {site.revision.checks.map((c) => (
          <li key={c.label} data-on={st.version === 2 ? "" : undefined} data-mid={st.version === 1 ? "" : undefined}>
            <span className={s.tick} aria-hidden="true" />
            <span>
              <span className={s.checkLabel}>{c.label}</span>
              <span className={s.quiet}>{c.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function runs(rs: Run[], v: number): ReactNode[] {
  return rs.map((r, i) => {
    if (typeof r === "string") return r;
    if ("flag" in r) return v === 1 ? <mark key={i}>{r.flag}</mark> : r.flag;
    if ("del" in r) {
      if (v === 0) return r.del;
      if (v === 2) return r.ins ?? null;
      return (
        <span key={i}>
          <del>{r.del}</del>
          {r.ins ? (
            <>
              {" "}
              <ins>{r.ins}</ins>
            </>
          ) : null}
        </span>
      );
    }
    if (v === 0) return null;
    if (v === 2) return r.ins;
    return <ins key={i}>{r.ins}</ins>;
  });
}

/** The revised page, on paper, over the graph. */
export function PaperDoc({ site, st }: P) {
  const v = st.version;
  const notes = site.revision.comments;
  return (
    <div className={s.paper} data-v={v} role="document" aria-label={`The page, ${VERSIONS[v].toLowerCase()}`} tabIndex={0}>
      <div className={s.paperTop}>
        <span className={s.paperMeta}>{site.host}{site.pages[site.revision.page].path}</span>
        <span className={s.paperState} data-v={v}>
          {VERSIONS[v]}
        </span>
      </div>
      {v === 2 ? <p className={s.paperSigned}>{site.revision.signed}</p> : null}
      <div className={s.paperBody}>
        {site.revision.doc.map((b: Block, i) => {
          if (b.kind === "meta") return null;
          const note = v === 1 ? notes.findIndex((n) => n.at === i) : -1;
          const Tag = b.kind === "h1" ? "h4" : b.kind === "h2" ? "h5" : "p";
          return (
            <Tag key={i} className={s[`d_${b.kind}`]}>
              {runs(b.runs, v)}
              {note >= 0 ? <sup className={s.ref}>{note + 1}</sup> : null}
            </Tag>
          );
        })}
      </div>
      {v === 1 ? (
        <ol className={s.paperNotes} role="list">
          {notes.map((n, i) => (
            <li key={i}>
              <span className={s.ref}>{i + 1}</span>
              <span>
                <b>{site.revision.reviewer}</b> {n.text}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
      <p className={s.cardFoot}>Example page · reviewer shown as a role</p>
    </div>
  );
}

/* ---- 09 Attribution -------------------------------------------------------- */

export function AttributionPanel({ site, st, act }: P) {
  const a = site.attribution;
  const total = a.paths.reduce((n, p) => n + p.count, 0);
  return (
    <>
      <Choice
        label="Path from search"
        value={st.path}
        onChange={(k) => act.set({ path: k })}
        options={a.paths.map((p, i) => ({
          key: i,
          label: site.clusters[p.cluster].queries[0],
          sub: (
            <span className={s.mono}>
              {short(site.pages[p.landing].path)} → {short(site.pages[a.via].path)}
            </span>
          ),
          aside: <span className={s.countBig}>{p.count}</span>,
        }))}
      />
      <p className={s.total}>
        <span>
          {a.conversion}, from these three searches <span className={s.quiet}>· simulated, one example month</span>
        </span>
        <b>{total}</b>
      </p>
      <dl className={s.privacy}>
        <div data-tone="ok">
          <dt>Counted</dt>
          <dd>{a.counted}</dd>
        </div>
        <div data-tone="muted">
          <dt>Kept out</dt>
          <dd>{a.kept}</dd>
        </div>
      </dl>
    </>
  );
}

export type Identity = { mark: string; name: string; line?: string; color?: string };

export function laneOf(id: Slot, fixed: boolean) {
  return indexOf(id, fixed).lane;
}
