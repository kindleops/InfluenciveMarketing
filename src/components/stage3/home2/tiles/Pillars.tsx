"use client";

import Link from "next/link";
import { useMemo, type CSSProperties, type ReactNode } from "react";
import { PILLARS } from "@/content/pillars";
import { useLive, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { LiveCtx, Mark, SR, Stepper, c01, typed, useDemo, type TL } from "./kit";
import s from "./pillars.module.css";

/*
 * What we do: Build, Automate, Grow (content from src/content/pillars.ts,
 * as on the original homepage). Each pillar is a large tile with its own
 * working mini-experience:
 *   Build     an interface assembling from typed components, code beside it
 *   Automate  agents coordinating on one request, a person approving, systems updating
 *   Grow      a crawl, demand signals, the page answer engines read, the brand carried into creative
 * Each renders purely from its timeline, so the still is the end of its story.
 */

const beats = (d: number[]) => d.map((dur, k) => ({ id: String(k), dur }));

export function Pillars() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.2);
  const live = useMemo(() => ({ active, reduced }), [active, reduced]);
  const demos: Record<string, () => ReactNode> = { build: () => <BuildDemo />, automate: () => <AutomateDemo />, grow: () => <GrowDemo /> };
  return (
    <LiveCtx.Provider value={live}>
      <div ref={ref} className={s.root} data-active={active || undefined}>
        <ul className={s.tiles} role="list">
          {PILLARS.map((p, k) => (
            <li key={p.id} className={s.tile} data-p={p.id}>
              <div className={s.head}>
                <span className={s.num}>{String(k + 1).padStart(2, "0")}</span>
                <h3 className={s.word}>{p.name}.</h3>
                <p className={s.promise}>{p.promise}</p>
              </div>
              {demos[p.id]()}
              <p className={s.plain}>{p.plain}</p>
              <ul className={s.caps} role="list" aria-label={`${p.name} capabilities`}>
                {p.capabilities.map((c) => (
                  <li key={c.name}>{c.name}</li>
                ))}
              </ul>
              <Link href={`/${p.id}`} className={s.explore}>
                Explore {p.name}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
        <Synthetic>Illustrative demonstrations · invented company and data · not a live system</Synthetic>
      </div>
    </LiveCtx.Provider>
  );
}

function Frame({ r, on, label, summary, steps, tl, className, children }: { r: React.RefObject<HTMLElement | null>; on: boolean; label: string; summary: string; steps: readonly string[]; tl: TL; className: string; children: ReactNode }) {
  return (
    <figure ref={r} className={s.demo} data-on={on || undefined} aria-label={label}>
      <SR>{summary}</SR>
      <div className={s.stage} aria-hidden="true">
        <div className={`${s.inner} ${className}`}>{children}</div>
      </div>
      <Stepper label={label} steps={steps} tl={tl} compact />
    </figure>
  );
}

/* ------------------------------------------------------------------ Build */

const BUILD_STEPS = [
  "The shell mounts: layout, navigation, page title.",
  "Stat cards slot in, typed to the API.",
  "The requests table fills from Postgres.",
  "Approve is a typed action: click, call, row updates.",
  "Types, tests and accessibility checks pass.",
] as const;
const BUILD_BEATS = beats([2.4, 2.4, 2.6, 3.2, 2.2]);
const CODE = [
  ["<", "Shell", " title=", "\"Requests\"", ">"],
  ["  <", "Stats", " range=", "\"month\"", " />"],
  ["  <", "Requests", " status=", "\"open\"", " />"],
  ["  <", "Approve", " onApprove=", "{approve}", " />"],
  ["</", "Shell", "", "", ">"],
];
const ROWS = [
  ["RQ-2041", "Brindlemoor", "Pending"],
  ["RQ-2040", "Varnholt", "In review"],
  ["RQ-2038", "Lumen Freight", "Approved"],
];

function BuildDemo() {
  const { ref, tl, on } = useDemo<HTMLElement>(BUILD_BEATS);
  const { i, p } = tl;
  const mounted = (k: number) => (i > k ? 1 : i === k ? ease(span(p, 0.25, 0.75)) : 0);
  const lineT = (k: number) => {
    const b = k === 4 ? 0 : k;
    return i > b ? 1 : i === b ? c01(p * 2.2) : 0;
  };
  const approved = i > 3 || (i === 3 && p > 0.62);
  const press = i === 3 && p > 0.48 && p < 0.62;
  const ptr = i === 3 ? ease(span(p, 0.05, 0.5)) : 0;
  const count = (n: number) => Math.round(n * mounted(1));
  return (
    <Frame r={ref} on={on} label="Build demo" summary="A client portal assembles from typed components while the matching code appears: shell, stat cards, a requests table, and an approve action that updates a row. Type, test and accessibility checks then pass." steps={BUILD_STEPS} tl={tl} className={s.build}>
      <div className={s.code}>
        <div className={s.codeBar}>
          <span className={s.file}>app/requests/page.tsx</span>
          <span className={s.checks} data-on={i === 4 || undefined}>
            {["tsc", "tests", "axe"].map((c, k) => (
              <span key={c} style={{ opacity: i === 4 ? c01(p * 4 - k * 0.6) : i > 4 ? 1 : 0.35 }}>
                <Mark state={i === 4 && p * 4 - k * 0.6 > 0.8 ? "ok" : "idle"} />
                {c}
              </span>
            ))}
          </span>
        </div>
        <pre>
          {CODE.map((ln, k) => {
            const full = ln.join("");
            const n = Math.round(full.length * lineT(k));
            let left = n;
            const cur = (k === i || (k === 4 && i === 0)) && i < 4;
            return (
              <span key={k} className={s.ln} data-cur={cur || undefined}>
                <i>{k + 1}</i>
                {ln.map((tok, t) => {
                  const shown = tok.slice(0, Math.max(0, left));
                  left -= tok.length;
                  return shown ? (
                    <b key={t} data-t={t}>
                      {shown}
                    </b>
                  ) : null;
                })}
                {"​"}
              </span>
            );
          })}
        </pre>
      </div>

      <div className={s.browser}>
        <div className={s.chrome}>
          <span className={s.dots}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.url}>portal.halden.example/requests</span>
        </div>
        <div className={s.app} data-shell={mounted(0) > 0.5 || undefined} style={{ "--m": mounted(0) } as CSSProperties}>
          <div className={s.side}>
            <span className={s.logo} />
            {[0, 1, 2, 3].map((k) => (
              <i key={k} data-on={k === 1 || undefined} />
            ))}
          </div>
          <div className={s.main}>
            <div className={s.top}>
              <b>Requests</b>
              <span className={s.avatar} />
            </div>
            <div className={s.slot} data-name="<Stats />" data-m={mounted(1) > 0 || undefined}>
              <div className={s.stats} style={{ opacity: mounted(1), transform: `translateY(${(1 - mounted(1)) * 6}px)` }}>
                <span>
                  <em>Open</em>
                  <b>{count(18)}</b>
                </span>
                <span>
                  <em>Due today</em>
                  <b>{count(4)}</b>
                </span>
                <span>
                  <em>Approved</em>
                  <b>{count(126) + (approved ? 1 : 0)}</b>
                </span>
              </div>
            </div>
            <div className={s.slot} data-name="<Requests />" data-m={mounted(2) > 0 || undefined}>
              <div className={s.table}>
                {ROWS.map((r, k) => {
                  const m = i > 2 ? 1 : i === 2 ? ease(span(p, 0.2 + k * 0.14, 0.45 + k * 0.14)) : 0;
                  const status = k === 0 && approved ? "Approved" : r[2];
                  return (
                    <span key={r[0]} className={s.tr} style={{ opacity: m, transform: `translateX(${(1 - m) * 10}px)` }}>
                      <i>{r[0]}</i>
                      <em>{r[1]}</em>
                      <b data-s={status}>{status}</b>
                      {k === 0 ? (
                        <span className={s.approveBtn} data-show={i >= 3 || undefined} data-press={press || undefined} data-done={approved || undefined}>
                          {approved ? "Done" : "Approve"}
                        </span>
                      ) : null}
                    </span>
                  );
                })}
              </div>
            </div>
            {i === 3 && p < 0.8 && <span className={s.ptr} style={{ "--t": ptr } as CSSProperties} />}
            {i >= 3 && (
              <span className={s.toast} style={{ opacity: approved ? 1 : 0 }}>
                POST /requests/RQ-2041/approve · 200
              </span>
            )}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* --------------------------------------------------------------- Automate */

const AUTO_STEPS = [
  "An inquiry arrives. The intake agent picks it up.",
  "Intake and research agents work in parallel.",
  "The drafting agent writes the reply from both.",
  "It waits for a person, who approves the reply.",
  "CRM, email and calendar update together. Logged.",
] as const;
const AUTO_BEATS = beats([2, 3.2, 2.4, 3, 2.4]);
const LANES = ["Trigger", "Intake agent", "Research agent", "Drafting agent", "Person", "Systems"];
const BLOCKS: { lane: number; a: number; b: number; label: string; person?: boolean }[] = [
  { lane: 0, a: 0, b: 9, label: "Form submitted" },
  { lane: 1, a: 8, b: 30, label: "Extract fields" },
  { lane: 2, a: 14, b: 46, label: "Company and history" },
  { lane: 3, a: 45, b: 63, label: "Reply draft" },
  { lane: 4, a: 63, b: 80, label: "Approve", person: true },
  { lane: 5, a: 80, b: 99, label: "CRM · email · calendar" },
];
const HANDOFF: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
  [4, 5],
];
const LOG = [
  "trigger  form.submitted  halden.example",
  "intake   company=Halden Logistics size=240",
  "research 3 sources · CRM: no open deal",
  "draft    reply ready · 182 words · cites 2",
  "person   approved by sales lead",
  "systems  crm ✓  email ✓  calendar ✓",
];

function AutomateDemo() {
  const { ref, tl, on } = useDemo<HTMLElement>(AUTO_BEATS);
  const { i, p } = tl;
  // Playhead in 0..100; the approval beat holds at the person block until approved.
  const T = [ [0, 10], [10, 46], [46, 63], [63, 80], [80, 100] ][i];
  const q = i === 3 ? (p < 0.72 ? span(p, 0, 0.18) * 0.35 : 0.35 + span(p, 0.72, 1) * 0.65) : ease(p);
  const head = T[0] + (T[1] - T[0]) * q;
  const approved = i > 3 || (i === 3 && p >= 0.72);
  const log = i === 0 ? 0 : i === 1 ? (p < 0.5 ? 1 : 2) : i === 2 ? 3 : i === 3 ? (approved ? 4 : 3) : 5;
  return (
    <Frame r={ref} on={on} label="Automate demo" summary="Swimlanes show one inquiry moving through an intake agent and a research agent in parallel, a drafting agent, a person who approves, and then the CRM, email and calendar updating together." steps={AUTO_STEPS} tl={tl} className={s.auto}>
      <div className={s.lanes}>
        {LANES.map((l, k) => (
          <div key={l} className={s.lane} data-person={k === 4 || undefined}>
            <span className={s.laneName}>{l}</span>
            <span className={s.track}>
              {BLOCKS.filter((b) => b.lane === k).map((b) => {
                const w = Math.max(0, Math.min(b.b, head) - b.a);
                const done = head >= b.b;
                const waiting = b.person && head >= b.a && !approved;
                return (
                  <span
                    key={b.label}
                    className={s.block}
                    data-done={done || undefined}
                    data-run={(w > 0 && !done) || undefined}
                    data-wait={waiting || undefined}
                    data-ok={(b.person && approved) || undefined}
                    data-end={b.b > 95 || undefined}
                    style={{ left: `${b.a}%`, width: `${b.person && waiting ? b.b - b.a : w}%`, opacity: w > 0 || waiting ? 1 : 0 }}
                  >
                    <em>{b.person ? (approved ? "Approved" : waiting ? "Waiting" : b.label) : b.label}</em>
                  </span>
                );
              })}
            </span>
          </div>
        ))}
        <svg className={s.hand} viewBox="0 0 100 60" preserveAspectRatio="none">
          {HANDOFF.map(([a, b], k) => {
            const from = BLOCKS.find((x) => x.lane === a)!;
            const x = from.b;
            const on2 = head >= x;
            return <line key={k} x1={x} x2={x} y1={a * 10 + 5} y2={b * 10 + 5} data-on={on2 || undefined} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <span className={s.head2} style={{ "--h": head / 100 } as CSSProperties} data-wait={(i === 3 && !approved) || undefined} />
      </div>
      <div className={s.log}>
        {LOG.slice(Math.max(0, log - 2), log + 1).map((l, k, arr) => (
          <span key={l} data-cur={k === arr.length - 1 || undefined}>
            {l}
          </span>
        ))}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------- Grow */

const GROW_STEPS = [
  "A crawler maps the site the way a search engine does, and flags issues.",
  "Demand signals: what buyers search for, and where there's no page.",
  "The page that search and AI answers can read, cited by name.",
  "The brand carried into every format, from one identity system.",
] as const;
const GROW_BEATS = beats([3.4, 3, 3, 3.4]);
const TREE = [
  { id: "/", lv: 0, y: 50 },
  { id: "/services", lv: 1, y: 14 },
  { id: "/pricing", lv: 1, y: 38, issue: "no structured data" },
  { id: "/blog", lv: 1, y: 62 },
  { id: "/about", lv: 1, y: 86 },
  { id: "/dispatch", lv: 2, y: 6, parent: 1 },
  { id: "/portal", lv: 2, y: 22, parent: 1 },
  { id: "/fleet-guide", lv: 2, y: 54, parent: 3, issue: "slow first paint" },
  { id: "/route-costs", lv: 2, y: 70, parent: 3 },
];
const QUERIES = [
  { q: "dispatch software", v: 0.92, trend: [3, 4, 4, 5, 6, 7, 8], page: true },
  { q: "field service scheduling", v: 0.74, trend: [2, 3, 3, 4, 5, 6, 8], page: false },
  { q: "route planning app", v: 0.58, trend: [5, 5, 4, 5, 5, 6, 6], page: true },
  { q: "technician tracking", v: 0.41, trend: [2, 2, 3, 3, 3, 4, 4], page: false },
];
const SWATCH = ["#2f5bff", "#f4f2ec", "#17191d", "#8fa8ff"];

function GrowDemo() {
  const { ref, tl, on } = useDemo<HTMLElement>(GROW_BEATS);
  const { i, p } = tl;
  return (
    <Frame r={ref} on={on} label="Grow demo" summary="A crawler maps a site and flags two technical issues; demand signals show rising searches and one with no page; a search result and AI answer cite the new page; and one brand identity is carried into three ad formats." steps={GROW_STEPS} tl={tl} className={s.grow}>
      <div className={s.phases}>
        {["Crawl", "Demand", "Page", "Brand"].map((x, k) => (
          <span key={x} data-s={k < i ? "done" : k === i ? "now" : undefined}>
            {x}
          </span>
        ))}
      </div>
      <div className={s.scene} key={i}>
        {i === 0 && <Crawl p={p} />}
        {i === 1 && <Demand p={p} />}
        {i === 2 && <Serp p={p} />}
        {i === 3 && <Brand p={p} />}
      </div>
    </Frame>
  );
}

function Crawl({ p }: { p: number }) {
  const X = [2, 30, 62];
  const order = (k: number) => k / TREE.length;
  const crawled = (k: number) => p * 1.15 > order(k) + 0.04;
  const n = TREE.filter((_, k) => crawled(k)).length;
  const issues = TREE.filter((t, k) => t.issue && crawled(k));
  return (
    <div className={s.crawl}>
      <div className={s.treeBox}>
        <svg className={s.edges} viewBox="0 0 100 100" preserveAspectRatio="none">
          {TREE.slice(1).map((t, j) => {
            const k = j + 1;
            const par = t.lv === 1 ? TREE[0] : TREE[t.parent!];
            const x1 = X[par.lv] + 3;
            return <path key={t.id} d={`M${x1} ${par.y} V ${t.y} H ${X[t.lv]}`} data-on={crawled(k) || undefined} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        {TREE.map((t, k) => (
          <span key={t.id} className={s.node} data-on={crawled(k) || undefined} data-issue={(t.issue && crawled(k)) || undefined} style={{ left: `${X[t.lv]}%`, top: `${t.y}%` }}>
            {t.id}
          </span>
        ))}
      </div>
      <div className={s.crawlFoot}>
        <span className={s.mono}>
          crawled {n}/{TREE.length} · {issues.length} issues
        </span>
        {issues.map((t) => (
          <span key={t.id} className={s.issue}>
            {t.id} · {t.issue}
          </span>
        ))}
      </div>
    </div>
  );
}

function Demand({ p }: { p: number }) {
  return (
    <div className={s.demand}>
      <div className={s.qHead}>
        <span>Query</span>
        <span>Demand</span>
        <span>Trend</span>
      </div>
      {QUERIES.map((q, k) => {
        const g = ease(span(p, 0.08 + k * 0.08, 0.5 + k * 0.08));
        const gap = !q.page && p > 0.66;
        const max = Math.max(...q.trend);
        return (
          <div key={q.q} className={s.qRow} data-gap={gap || undefined}>
            <span className={s.qText}>{q.q}</span>
            <span className={s.qBar}>
              <span style={{ transform: `scaleX(${q.v * g})` }} />
            </span>
            <svg viewBox="0 0 60 20" className={s.spark}>
              <polyline points={q.trend.slice(0, Math.max(1, Math.round(q.trend.length * g))).map((v, j) => `${j * 10},${20 - (v / max) * 17}`).join(" ")} vectorEffect="non-scaling-stroke" />
            </svg>
            {gap && <span className={s.gapTag}>no page yet</span>}
          </div>
        );
      })}
      <p className={s.qNote} style={{ opacity: c01((p - 0.7) * 4) }}>
        Opportunity: field service scheduling, rising, unanswered.
      </p>
    </div>
  );
}

function Serp({ p }: { p: number }) {
  const a = ease(span(p, 0, 0.35));
  const b = ease(span(p, 0.3, 0.6));
  const c = ease(span(p, 0.55, 0.9));
  return (
    <div className={s.serp}>
      <div className={s.search}>
        <span className={s.glass} />
        {typed("field service scheduling software", p * 3)}
      </div>
      <div className={s.answer} style={{ opacity: c, transform: `translateY(${(1 - c) * 6}px)` }}>
        <em>AI answer</em>
        <span>Scheduling tools match jobs to technicians by skill and location…</span>
        <b>Source: halden.example</b>
      </div>
      <div className={s.result} style={{ opacity: a, transform: `translateY(${(1 - a) * 6}px)` }}>
        <span className={s.rUrl}>halden.example › field-service-scheduling</span>
        <span className={s.rTitle}>Field service scheduling, in one screen | Halden</span>
        <span className={s.rDesc}>Match every job to the right technician by skill, place and time.</span>
        <span className={s.rFaq} style={{ opacity: b }}>
          <i>How does matching work?</i>
          <i>Does it work with our CRM?</i>
        </span>
      </div>
      <div className={s.schema} style={{ opacity: b }}>
        <span className={s.mono}>FAQPage · Product · Organization</span>
        <Mark state={p > 0.6 ? "ok" : "idle"} />
      </div>
    </div>
  );
}

function Brand({ p }: { p: number }) {
  // The wordmark settles from a generic wide sans to the identity's condensed cut.
  const w = ease(span(p, 0, 0.3));
  const f = (k: number) => ease(span(p, 0.32 + k * 0.14, 0.6 + k * 0.14));
  const head = "Dispatch, in one screen.";
  return (
    <div className={s.brand}>
      <div className={s.mark}>
        <span className={s.word2} style={{ fontStretch: `${125 - w * 50}%`, fontWeight: Math.round(380 + w * 300), letterSpacing: `${0.02 - w * 0.05}em` }}>
          Halden
        </span>
        <span className={s.swatches}>
          {SWATCH.map((c, k) => (
            <i key={c} style={{ background: c, transform: `scale(${0.4 + 0.6 * ease(span(p, 0.1 + k * 0.05, 0.3 + k * 0.05))})` }} />
          ))}
        </span>
      </div>
      <div className={s.formats}>
        <span className={s.fmt} data-f="sq" style={{ opacity: f(0), transform: `scale(${0.9 + 0.1 * f(0)})` }}>
          <b>Halden</b>
          <em>{head}</em>
          <i>1:1</i>
        </span>
        <span className={s.fmt} data-f="st" style={{ opacity: f(1), transform: `scale(${0.9 + 0.1 * f(1)})` }}>
          <b>Halden</b>
          <em>{head}</em>
          <i>9:16</i>
        </span>
        <span className={s.fmt} data-f="bn" style={{ opacity: f(2), transform: `scale(${0.9 + 0.1 * f(2)})` }}>
          <b>Halden</b>
          <em>{head}</em>
          <i>banner</i>
        </span>
      </div>
    </div>
  );
}
