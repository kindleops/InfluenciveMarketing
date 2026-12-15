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
 * as on the original homepage). A composed triptych, not three equal
 * cards: each pillar is a different product the studio built for a fictional
 * client, with its own ground, type and layout.
 *   Build     "Halden Portal": a light client-portal SaaS (Schibsted Grotesk)
 *             assembling from typed components, the matching code beside it.
 *   Automate  "Sorter": an inbox triage tool (Archivo condensed). An enquiry
 *             lands, the agents work it in parallel, a person signs off,
 *             the systems update together.
 *   Grow      "Tideline": a search-demand console (Newsreader numerals):
 *             a crawl, demand signals, the page answer engines read, the
 *             brand carried into creative.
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
              <div className={s.demoArea}>{demos[p.id]()}</div>
              <div className={s.about}>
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
              </div>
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
const TYPES = [
  ["type ", "Request", " = {"],
  ["  id: ", "string", ";"],
  ["  client: ", "string", ";"],
  ["  due: ", "Date", ";"],
  ["  status: ", "Status", ";"],
  ["};", "", ""],
];
const ROWS = [
  ["RQ-2041", "Brindlemoor", "Today", "Pending"],
  ["RQ-2040", "Varnholt", "Fri 14", "In review"],
  ["RQ-2038", "Lumen Freight", "Mon 10", "Approved"],
  ["RQ-2037", "Ostrava Tile", "Tue 11", "Approved"],
  ["RQ-2035", "Quillon Depot", "Wed 12", "In review"],
  ["RQ-2033", "Marrow Quay", "Thu 13", "Approved"],
  ["RQ-2031", "Pellam Works", "Fri 14", "Pending"],
];
const NAV = ["Overview", "Requests", "Clients", "Invoices", "Files"];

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
  const typesLit = i === 1 || i === 3;
  return (
    <Frame r={ref} on={on} label="Build demo" summary="A client portal assembles from typed components while the matching code appears: shell, stat cards, a requests table, and an approve action that updates a row. Type, test and accessibility checks then pass." steps={BUILD_STEPS} tl={tl} className={s.build}>
      <div className={s.code}>
        <div className={s.codeBar}>
          <span className={s.ctab} data-on="">page.tsx</span>
          <span className={s.ctab}>request.ts</span>
        </div>
        <pre className={s.pre}>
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
        <div className={s.types} data-lit={typesLit || undefined}>
          <span className={s.typesH}>request.ts · from the API schema</span>
          <pre className={s.pre}>
            {TYPES.map((ln, k) => (
              <span key={k} className={s.ln}>
                <i>{k + 1}</i>
                <b data-t="2">{ln[0]}</b>
                <b data-t={k === 0 ? 1 : 3}>{ln[1]}</b>
                <b data-t="2">{ln[2]}</b>
              </span>
            ))}
          </pre>
        </div>
        <div className={s.checks} data-on={i === 4 || undefined}>
          {[
            ["tsc", "0 errors"],
            ["tests", "24 passed"],
            ["axe", "0 issues"],
          ].map(([c, r], k) => {
            const ok = i > 4 || (i === 4 && p * 4 - k * 0.6 > 0.8);
            return (
              <span key={c} data-ok={ok || undefined} style={{ opacity: i === 4 ? 0.75 + 0.25 * c01(p * 4 - k * 0.6) : i > 4 ? 1 : 0.75 }}>
                <Mark state={ok ? "ok" : "idle"} />
                <b>{c}</b>
                <em>{ok ? r : "queued"}</em>
              </span>
            );
          })}
        </div>
      </div>

      <div className={s.browser}>
        <div className={s.chrome}>
          <span className={s.dots}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.url}>
            <span className={s.lock} />
            portal.halden.example/requests
          </span>
        </div>
        <div className={s.app} data-shell={mounted(0) > 0.5 || undefined} style={{ "--m": mounted(0) } as CSSProperties}>
          <div className={s.side}>
            <span className={s.brandRow}>
              <span className={s.logo} />
              <b>Halden</b>
            </span>
            {NAV.map((n, k) => (
              <span key={n} className={s.nav} data-on={k === 1 || undefined}>
                {n}
                {k === 1 ? <em>{count(18)}</em> : null}
              </span>
            ))}
            <span className={s.me}>
              <span className={s.avatar}>OD</span>
              Ops desk
            </span>
          </div>
          <div className={s.main}>
            <div className={s.top}>
              <span className={s.crumb}>Portal / Requests</span>
              <b>Requests</b>
              <span className={s.newBtn}>New request</span>
            </div>
            <div className={s.slot} data-name="<Stats />" data-m={mounted(1) > 0 || undefined}>
              <div className={s.stats} style={{ opacity: mounted(1), transform: `translateY(${(1 - mounted(1)) * 6}px)` }}>
                <span>
                  <em>Open</em>
                  <b>{count(18)}</b>
                  <i style={{ transform: `scaleX(${0.62 * mounted(1)})` }} />
                </span>
                <span>
                  <em>Due today</em>
                  <b>{count(4)}</b>
                  <i data-a="" style={{ transform: `scaleX(${0.22 * mounted(1)})` }} />
                </span>
                <span>
                  <em>Approved</em>
                  <b>{count(126) + (approved ? 1 : 0)}</b>
                  <i data-g="" style={{ transform: `scaleX(${0.84 * mounted(1)})` }} />
                </span>
              </div>
            </div>
            <div className={s.slot} data-name="<Requests />" data-m={mounted(2) > 0 || undefined}>
              <div className={s.table}>
                <span className={s.th} style={{ opacity: i >= 2 ? 1 : 0 }}>
                  <i>ID</i>
                  <em>Client</em>
                  <u>Due</u>
                  <b>Status</b>
                </span>
                {ROWS.map((r, k) => {
                  const m = i > 2 ? 1 : i === 2 ? ease(span(p, 0.12 + k * 0.085, 0.36 + k * 0.085)) : 0;
                  const status = k === 0 && approved ? "Approved" : r[3];
                  return (
                    <span key={r[0]} className={s.tr} data-flash={(k === 0 && approved && i === 3) || undefined} style={{ opacity: m, transform: `translateY(${(1 - m) * 8}px)` }}>
                      <i>{r[0]}</i>
                      <em>{r[1]}</em>
                      <u>{r[2]}</u>
                      <b data-s={status}>{status}</b>
                      {k === 0 ? (
                        <span className={s.approveBtn} data-show={i >= 3 || undefined} data-press={press || undefined} data-done={approved || undefined}>
                          {approved ? "Done" : "Approve"}
                        </span>
                      ) : null}
                      {k === 0 && i === 3 && p < 0.8 ? <span className={s.ptr} style={{ "--t": ptr } as CSSProperties} /> : null}
                    </span>
                  );
                })}
                <span className={s.tfoot} style={{ opacity: i >= 2 ? 1 : 0 }}>
                  <span>{count(18)} open</span>
                  <b>Synced from Postgres</b>
                </span>
              </div>
            </div>
            {i >= 3 && (
              <span className={s.toast} style={{ opacity: approved ? 1 : 0, transform: `translateY(${approved ? 0 : 6}px)` }}>
                <Mark state="ok" />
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
const LANES = ["Trigger", "Intake", "Research", "Drafting", "Person", "Systems"];
const BLOCKS: { lane: number; a: number; b: number; label: string; person?: boolean }[] = [
  { lane: 0, a: 0, b: 9, label: "Form" },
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
const INBOX = [
  { from: "Varnholt Ltd", sub: "Invoice 2291: wrong PO number", tag: "Billing", st: "Routed" },
  { from: "Lumen Freight", sub: "Onboarding documents, signed", tag: "Ops", st: "Filed" },
];
const REPLY = "Thanks for the detail on your 240 drivers. A dispatch portal like this usually starts with a two-week discovery. Could we talk Thursday?";

function AutomateDemo() {
  const { ref, tl, on } = useDemo<HTMLElement>(AUTO_BEATS);
  const { i, p } = tl;
  // Playhead in 0..100; the approval beat holds at the person block until approved.
  const T = [ [0, 10], [10, 46], [46, 63], [63, 80], [80, 100] ][i];
  const q = i === 3 ? (p < 0.72 ? span(p, 0, 0.18) * 0.35 : 0.35 + span(p, 0.72, 1) * 0.65) : ease(p);
  const head = T[0] + (T[1] - T[0]) * q;
  const approved = i > 3 || (i === 3 && p >= 0.72);
  const press = i === 3 && p > 0.58 && p < 0.72;
  const log = i === 0 ? 0 : i === 1 ? (p < 0.5 ? 1 : 2) : i === 2 ? 3 : i === 3 ? (approved ? 4 : 3) : 5;
  const arrive = i > 0 ? 1 : ease(span(p, 0.05, 0.45));
  const fields = (k: number) => (i > 1 ? 1 : i === 1 ? ease(span(p, 0.1 + k * 0.14, 0.32 + k * 0.14)) : 0);
  const research = i > 1 ? 1 : i === 1 ? ease(span(p, 0.55, 0.85)) : 0;
  const draftT = i > 2 ? 1 : i === 2 ? span(p, 0.08, 0.92) : 0;
  const sys = (k: number) => (i > 4 ? 1 : i === 4 ? ease(span(p, 0.1 + k * 0.16, 0.34 + k * 0.16)) : 0);
  const status = i === 0 ? "New" : i < 3 ? "Agents working" : approved ? (i === 4 ? "Sent · logged" : "Approved") : "Needs you";
  const statusKey = i === 0 ? "new" : i < 3 ? "work" : approved ? "ok" : "wait";
  return (
    <Frame r={ref} on={on} label="Automate demo" summary="An inbox triage tool: an inquiry from Halden Logistics lands, an intake agent and a research agent work on it in parallel, a drafting agent writes the reply, a sales lead approves it, and the CRM, email and calendar update together, with every step logged." steps={AUTO_STEPS} tl={tl} className={s.auto}>
      <div className={s.aBar}>
        <span className={s.aMark}>
          <i />
          Sorter
        </span>
        <span className={s.aCrumb}>Inbound · new business</span>
        <span className={s.aCounts}>
          <b>{i >= 3 && !approved ? 1 : 0}</b> need you
        </span>
      </div>

      <ol className={s.inbox}>
        <li className={s.msg} data-sel="" data-k={statusKey} style={{ opacity: c01(arrive * 1.4), transform: `translateY(${(1 - arrive) * -18}px)` }}>
          <span className={s.who}>
            <b>Halden Logistics</b>
            <time>09:41</time>
          </span>
          <span className={s.sub}>Dispatch portal for 240 drivers</span>
          <span className={s.st}>{status}</span>
        </li>
        {INBOX.map((m, k) => (
          <li key={m.from} className={s.msg} style={{ transform: `translateY(${(1 - arrive) * -8 * (k + 1)}px)` }}>
            <span className={s.who}>
              <b>{m.from}</b>
              <time>{k === 0 ? "09:12" : "08:55"}</time>
            </span>
            <span className={s.sub}>{m.sub}</span>
            <span className={s.st} data-k="old">
              {m.tag} · {m.st}
            </span>
          </li>
        ))}
      </ol>

      <div className={s.case}>
        <div className={s.caseHead}>
          <b>Dispatch portal for 240 drivers</b>
          <span>ops@halden.example · web form</span>
        </div>
        <div className={s.facts}>
          {[
            ["Company", "Halden Logistics"],
            ["Size", "240"],
            ["Need", "Dispatch portal"],
          ].map(([k2, v], k) => (
            <span key={k2} style={{ opacity: 0.25 + 0.75 * fields(k) }}>
              <em>{k2}</em>
              <b>{fields(k) > 0.4 ? v : "…"}</b>
            </span>
          ))}
          <span data-r="" style={{ opacity: 0.25 + 0.75 * research }}>
            <em>Research</em>
            <b>{research > 0.4 ? "3 sources · no open deal" : "…"}</b>
          </span>
        </div>
      </div>

      <div className={s.lanes}>
        <div className={s.ruler}>
          <span />
          <span className={s.rTrack}>
            <span className={s.rHead} style={{ "--h": head / 100 } as CSSProperties} data-wait={(i === 3 && !approved) || undefined} />
          </span>
        </div>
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
        <div className={s.handWrap}>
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
      </div>

      <div className={s.reply} data-s={i < 2 ? "idle" : approved ? "ok" : i === 3 ? "wait" : "draft"}>
        <span className={s.replyH}>
          <b>Reply draft</b>
          <em>{draftT >= 1 ? "182 words · cites 2" : i < 2 ? "waits for intake and research" : "writing"}</em>
        </span>
        <p>
          {i < 2 ? <span className={s.ghost}>{REPLY}</span> : typed(REPLY, draftT)}
          {i === 2 && draftT < 1 ? <span className={s.caret} /> : null}
        </p>
      </div>

      <div className={s.sign} data-s={approved ? "ok" : i === 3 ? "wait" : undefined}>
        <span className={s.signWho}>
          <span className={s.face}>SL</span>
          <span>
            <b>Sales lead</b>
            <em>{approved ? "Signed off 09:44" : i === 3 ? "Your sign-off is needed" : "Signs off every reply"}</em>
          </span>
        </span>
        <span className={s.signBtn} data-press={press || undefined} data-done={approved || undefined}>
          {approved ? "Approved" : "Approve and send"}
        </span>
      </div>

      <div className={s.sysRow}>
        {["CRM", "Email", "Calendar"].map((x, k) => (
          <span key={x} data-on={sys(k) > 0.5 || undefined} style={{ "--t": sys(k) } as CSSProperties}>
            <Mark state={sys(k) > 0.5 ? "ok" : "idle"} />
            {x}
          </span>
        ))}
      </div>

      <div className={s.log}>
        {LOG.slice(Math.max(0, log - 1), log + 1).map((l, k, arr) => (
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
const PHASES = ["Crawl", "Demand", "Page", "Brand"];
const ROMAN = ["i", "ii", "iii", "iv"];

function GrowDemo() {
  const { ref, tl, on } = useDemo<HTMLElement>(GROW_BEATS);
  const { i, p } = tl;
  // The instrument's readouts persist across phases and follow the story.
  const crawled = i > 0 ? TREE.length : TREE.filter((_, k) => p * 1.15 > k / TREE.length + 0.04).length;
  const issues = i > 0 ? 2 : TREE.filter((t, k) => t.issue && p * 1.15 > k / TREE.length + 0.04).length;
  const gaps = i < 1 ? 0 : i === 1 ? (p > 0.66 ? 2 : 0) : i === 2 ? (p > 0.55 ? 1 : 2) : 1;
  const cited = i > 2 || (i === 2 && p > 0.7) ? 1 : 0;
  const formats = i < 3 ? 0 : [0, 1, 2].filter((k) => span(p, 0.32 + k * 0.14, 0.6 + k * 0.14) > 0.5).length;
  const read = [
    { k: "Pages", v: `${crawled}`, d: `of ${TREE.length}`, now: i === 0 },
    { k: "Issues", v: `${issues}`, d: issues ? "open" : "none", now: i === 0, alert: issues > 0 },
    { k: "Gaps", v: `${gaps}`, d: "open", now: i === 1 },
    { k: "Cited", v: `${cited}`, d: "in answers", now: i === 2 },
    { k: "Formats", v: `${formats}`, d: "of 3", now: i === 3 },
  ];
  return (
    <Frame r={ref} on={on} label="Grow demo" summary="A crawler maps a site and flags two technical issues; demand signals show rising searches and one with no page; a search result and AI answer cite the new page; and one brand identity is carried into three ad formats." steps={GROW_STEPS} tl={tl} className={s.grow}>
      <div className={s.gBar}>
        <span className={s.gMark}>
          Tideline<em>halden.example</em>
        </span>
        <span className={s.phases}>
          {PHASES.map((x, k) => (
            <span key={x} data-s={k < i ? "done" : k === i ? "now" : undefined}>
              <i>{ROMAN[k]}</i>
              {x}
            </span>
          ))}
        </span>
      </div>
      <dl className={s.read}>
        {read.map((r) => (
          <div key={r.k} data-now={r.now || undefined} data-alert={r.alert || undefined}>
            <dt>{r.k}</dt>
            <dd>
              <b>{r.v}</b>
              <em>{r.d}</em>
            </dd>
          </div>
        ))}
      </dl>
      <div className={s.scene} key={i}>
        {i === 0 && <Crawl p={p} />}
        {i === 1 && <Demand p={p} />}
        {i === 2 && <Serp p={p} />}
        {i === 3 && <Brand p={p} />}
      </div>
      <DemandChart i={i} p={p} />
    </Frame>
  );
}

/* Twelve weeks of the opportunity query, persistent under every phase:
   history first, lit once demand is read, then the page goes live and its
   projected path and first citation appear. Synthetic index values. */
const WEEKS = [22, 24, 23, 27, 30, 29, 34, 38, 41, 45, 52, 58];
function DemandChart({ i, p }: { i: number; p: number }) {
  const n = WEEKS.length;
  const X = (k: number) => (k / (n - 1)) * 88;
  const Y = (v: number) => 100 - (v / 70) * 100;
  const drawn = i === 1 ? ease(span(p, 0.05, 0.6)) : 1;
  const upto = Math.max(1, Math.round(drawn * (n - 1)));
  const pts = WEEKS.slice(0, upto + 1).map((v, k) => [X(k), Y(v)] as const);
  const live = i > 2 || (i === 2 && p > 0.55);
  const proj = i > 2 ? 1 : i === 2 ? ease(span(p, 0.55, 0.9)) : 0;
  const last = pts[pts.length - 1];
  return (
    <div className={s.chart} data-hot={i >= 1 || undefined}>
      <div className={s.chHead}>
        <span>field service scheduling · demand index, 12 weeks</span>
        <b>
          {WEEKS[upto]}
          <small>from {WEEKS[0]}</small>
        </b>
      </div>
      <div className={s.chBox}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {[25, 50, 75].map((y) => (
            <line key={y} x1="0" x2="100" y1={y} y2={y} className={s.chGrid} vectorEffect="non-scaling-stroke" />
          ))}
          <path className={s.chArea} d={`M0 100 ${pts.map(([x, y]) => `L${x} ${y}`).join(" ")} L${last[0]} 100 Z`} />
          <polyline className={s.chLine} points={pts.map(([x, y]) => `${x},${y}`).join(" ")} vectorEffect="non-scaling-stroke" />
          {proj > 0 ? <line className={s.chProj} x1="88" y1={Y(58)} x2={88 + 12 * proj} y2={Y(58 + 9 * proj)} vectorEffect="non-scaling-stroke" /> : null}
        </svg>
        <span className={s.chMark} style={{ left: "88%", opacity: live ? 1 : 0 }}>
          <span>page live</span>
        </span>
        <span className={s.chDot} style={{ left: `${last[0]}%`, top: `${last[1]}%` }} />
      </div>
      <div className={s.chAxis}>
        <span>wk 1</span>
        <span>{live ? "cited by name" : i >= 1 ? "rising · no page" : "history"}</span>
        <span>now</span>
      </div>
    </div>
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
            <b>{t.id}</b> {t.issue}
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
        <span>Index</span>
        <span>Seven weeks</span>
        <span>Page</span>
      </div>
      {QUERIES.map((q, k) => {
        const g = ease(span(p, 0.08 + k * 0.08, 0.5 + k * 0.08));
        const gap = !q.page && p > 0.66;
        const max = Math.max(...q.trend);
        const pts = q.trend.slice(0, Math.max(1, Math.round(q.trend.length * g))).map((v, j) => [j * 10, 22 - (v / max) * 18] as const);
        const last = pts[pts.length - 1];
        return (
          <div key={q.q} className={s.qRow} data-gap={gap || undefined}>
            <span className={s.qText}>{q.q}</span>
            <span className={s.qIdx}>
              <b>{Math.round(q.v * 100 * g)}</b>
              <span className={s.qBar}>
                <span style={{ transform: `scaleX(${q.v * g})` }} />
              </span>
            </span>
            <svg viewBox="0 0 60 24" className={s.spark}>
              <path d={`M0 24 ${pts.map(([x, y]) => `L${x} ${y}`).join(" ")} L${last[0]} 24 Z`} data-area="" />
              <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} vectorEffect="non-scaling-stroke" />
              <circle cx={last[0]} cy={last[1]} r="1.8" />
            </svg>
            <span className={s.qPage} data-gap={gap || undefined}>
              {q.page ? "✓ Live" : gap ? "No page yet" : "–"}
            </span>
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
