"use client";

import { memo, useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties, type ComponentType, type ReactNode, type RefObject } from "react";
import { useLive, useTimeline, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { TransportM } from "./controls";
import { CodeLines, Paint, plan, still, typed, type View } from "./code";
import { B, BSTEPS, CHECKS, EXEC, LOGS, MIGRATION, NEW_ROW, OLD_ROWS, ROUTE_0, ROUTE_1, SQL_LOG, TERM_REQ, TERM_RES, TEST, TESTS, TEST_LINES, type PanelId } from "./beData";
import s from "./be.module.css";

/*
 * Back end, traced, drawn as a blueprint. One operation, POST /v1/refunds,
 * followed through every layer it touches. The service is drawn as a plan;
 * the request travels through it as light, and each statement, timing and
 * retry is annotated on the drawing like a technical sheet. Below the sheet,
 * the source and a console (terminal, Postgres, events) follow the same run:
 * the handler is opened and one line is written, a migration adds the
 * column, the request is sent, the caller is authenticated, the order is
 * locked, the rows are written, an event goes through the outbox to a queue,
 * the webhook fails once and is retried, the tests run and the operation is
 * verified.
 */

type T = { i: number; p: number };

/**
 * A panel drawn from the timeline re-renders only when its signature, a
 * cheap summary of everything it shows, changes. Most frames of a beat move
 * nothing in most panels, so they skip those frames.
 */
function byScene<P extends { t: T }>(C: ComponentType<P>, sig: (t: T) => string) {
  return memo(C, (a, b) => {
    for (const k of Object.keys(a) as (keyof P)[]) if (k !== "t" && a[k] !== b[k]) return false;
    return (a.t.i === b.t.i && a.t.p === b.t.p) || sig(a.t) === sig(b.t);
  });
}

/** Phones get the guided sequence; the desk is hidden there, and vice versa. */
const NARROW = "(max-width: 899px)";
function subNarrow(cb: () => void) {
  const m = matchMedia(NARROW);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const useNarrow = () => useSyncExternalStore(subNarrow, () => matchMedia(NARROW).matches, () => true);
const at = ({ i, p }: T, b: string, x: number) => i > B[b] || (i === B[b] && p >= x);
const now = ({ i }: T, b: string) => i === B[b];

/** The panes a beat can focus: the source, the schedule and the four console panes. */
type Pane = "term" | "pg" | "events" | "logs";
type Zone = "source" | "schedule" | Pane;
const zoneOf = (f: PanelId): Zone => (f === "editor" ? "source" : f === "check" ? "schedule" : f);

export function BackEndTrace() {
  const { ref, active, reduced } = useLive<HTMLElement>(1.5);
  const tl = useTimeline(BSTEPS, { active, reduced });
  const t: T = { i: tl.i, p: tl.p };
  const step = BSTEPS[tl.i];
  const zone = zoneOf(step.focus);
  const nLogs = visibleLogs(t).length;
  const anchors = useAnchors(ref);
  // The guide's cards are display: none on wider screens, so they are only built for phones.
  const narrow = useNarrow();

  return (
    <figure ref={ref} className={s.root} data-active={active || undefined} aria-labelledby="be-name" aria-describedby="be-sum">
      {CAPTION}

      {/* Desktop and tablet: the sheet, the source and the console */}
      <div className={s.desk} aria-hidden="true">
        <section className={s.sheet} data-focus={zone === "schedule" || undefined}>
          <header className={s.sheetHead}>
            <span className={s.anchor} data-anchor="plan" />
            <b>Plan 02 · Refunds service</b>
            <span className={s.sheetMeta}>POST /v1/refunds · tenant lumen · trc_5d0e9a7b</span>
            <span className={s.sheetStep}>
              <i>{String(tl.i + 1).padStart(2, "0")}</i>
              {step.note}
            </span>
          </header>
          <div className={s.sheetBody}>
            <div className={s.planCol}>
              <Plan t={t} />
            </div>
            <aside className={s.schedule}>
              <div className={s.schedHead}>
                <span className={s.anchor} data-anchor="schedule" />
                <b>Schedule of effects</b>
                <CheckMetaM t={t} />
              </div>
              <ChecklistM t={t} />
              {TITLE_BLOCK}
            </aside>
          </div>
        </section>
        <div className={s.lower}>
          <section className={s.panel} data-focus={zone === "source" || undefined}>
            <header className={s.ph}>
              <span className={s.anchor} data-anchor="source" />
              <b>Source</b>
              <span className={s.pm}>{editorMeta(t)}</span>
            </header>
            <div className={s.source}>
              <ExplorerM t={t} />
              <EditorPanel t={t} />
            </div>
          </section>
          {/* The console: terminal, Postgres, events and logs, all in view at once */}
          <div className={s.consoles}>
            <section className={s.panel} data-pane="term" data-focus={zone === "term" || undefined}>
              <PaneHead pane="term" busy={busy(t, "term")} meta="zsh · lumen-refunds" />
              <TermPanelM t={t} />
            </section>
            <section className={s.panel} data-pane="pg" data-focus={zone === "pg" || undefined}>
              <PaneHead pane="pg" busy={busy(t, "pg")} meta="lumen_dev · refunds" />
              <PgPanelM t={t} />
            </section>
            <section className={s.panel} data-pane="events" data-focus={zone === "events" || undefined}>
              <PaneHead pane="events" busy={busy(t, "events")} meta="outbox → worker" />
              <EventsPanelM t={t} />
            </section>
            <section className={s.panel} data-pane="logs" data-focus={zone === "logs" || undefined}>
              <PaneHead pane="logs" busy={busy(t, "logs")} meta={`${nLogs} in this trace`} />
              <LogsPaneM t={t} />
            </section>
          </div>
        </div>
        <Comet t={t} anchors={anchors} />
      </div>

      {/* Phones: a guided vertical sequence */}
      <ol className={s.guide} aria-label="Steps of the refund request">
        <GuideSteps i={tl.i} go={tl.go} card={narrow ? <GuideCard t={t} /> : null} />
      </ol>

      <div className={s.foot}>
        <TransportM label="Back-end trace" i={tl.i} n={BSTEPS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={step.label} />
        {DISCLOSURE}
      </div>
    </figure>
  );
}


/* ---- Static markup, built once ------------------------------------------- */

const CAPTION = (
  <figcaption className={s.sr}>
    <span id="be-name">Back-end trace of one refund request</span>
    <span id="be-sum">
      One operation, a refund of 4200 against order ord_7Q2K9, followed through a fictional service drawn as a plan. The handler is opened and a reason field is added; a migration adds the matching column; the request is sent with its token redacted; the caller is authenticated; the order is locked and the refund row written; a refund.created event goes through an outbox to a queue; the response returns 201; the webhook fails once with 503 and succeeds on retry; five tests pass; and a schedule verifies each effect. Use the controls to step through.
    </span>
  </figcaption>
);

const DISCLOSURE = <Synthetic>Illustrative trace · fictional service, identifiers and timings · not a live system</Synthetic>;

const TITLE_BLOCK = (
  <dl className={s.titleBlock}>
    <div>
      <dt>Drawn</dt>
      <dd>15 Dec · 12:04</dd>
    </div>
    <div>
      <dt>Rev</dt>
      <dd>0042</dd>
    </div>
    <div>
      <dt>Scale</dt>
      <dd>1 : 1 ms</dd>
    </div>
  </dl>
);

/** The phone guide's step list. It changes with the beat; the open card is passed in. */
const GuideSteps = memo(function GuideSteps({ i, go, card }: { i: number; go: (k: number) => void; card: ReactNode }) {
  return (
    <>
      <span className={s.rail} aria-hidden="true">
        <i style={{ transform: `translateY(${i * 52 + 22}px)` }} />
      </span>
      {BSTEPS.map((x, k) => (
        <li key={x.id} data-on={k === i || undefined} data-done={k < i || undefined}>
          <button type="button" className={s.gBtn} onClick={() => go(k)} aria-current={k === i ? "step" : undefined}>
            <span className={s.gN}>{String(k + 1).padStart(2, "0")}</span>
            <span className={s.gL}>{x.label}</span>
            <span className={s.gNote}>{x.note}</span>
          </button>
          {k === i ? (
            <div className={s.gCard} aria-hidden="true">
              {card}
            </div>
          ) : null}
        </li>
      ))}
    </>
  );
});

/** A console view has something new in this beat. */
function busy(t: T, v: Pane) {
  const id = BSTEPS[t.i].id;
  if (v === "logs") return LOGS.some((x) => x.b === id);
  if (v === "term") return id === "migrate" || id === "request" || id === "response" || id === "tests";
  if (v === "pg") return id === "migrate" || id === "query" || id === "row" || id === "event";
  return id === "event" || id === "webhook";
}

function editorMeta(t: T) {
  if (t.i === B.migrate) return "db/migrations/0042_refund_reason.sql";
  if (t.i === B.tests) return "test/refunds.test.ts";
  if (t.i === 0 && t.p < 0.66) return "Quick open";
  return "src/api/refunds/route.ts";
}

/* ---- Explorer -------------------------------------------------------------- */

function Explorer({ t }: { t: T }) {
  const open = t.i > 0 || t.p >= 0.62;
  const file = t.i === B.migrate ? "mig" : t.i === B.tests ? "test" : open ? "route" : "";
  const tree: { k: string; d: number; name: string; dir?: boolean; tag?: string; hide?: boolean }[] = [
    { k: "src", d: 0, name: "src", dir: true },
    { k: "api", d: 1, name: "api/refunds", dir: true },
    { k: "route", d: 2, name: "route.ts", tag: at(t, "write", 0.72) ? "M" : undefined },
    { k: "dom", d: 1, name: "domain", dir: true },
    { k: "refund", d: 2, name: "refund.ts" },
    { k: "db", d: 0, name: "db/migrations", dir: true },
    { k: "m41", d: 1, name: "0041_orders_idx.sql" },
    { k: "mig", d: 1, name: "0042_refund_reason.sql", tag: "A", hide: !at(t, "migrate", 0.04) },
    { k: "tst", d: 0, name: "test", dir: true },
    { k: "test", d: 1, name: "refunds.test.ts" },
  ];
  return (
    <nav className={s.tree}>
      <span className={s.treeHead}>lumen-refunds</span>
      {tree.map((n) =>
        n.hide ? null : (
          <span key={n.k} className={s.node0} data-dir={n.dir || undefined} data-on={n.k === file || undefined} style={{ paddingInlineStart: 12 + n.d * 12 }}>
            <i data-k={n.dir ? "dir" : n.name.endsWith(".sql") ? "sql" : "ts"} />
            <span>{n.name}</span>
            {n.tag ? <em data-t={n.tag}>{n.tag}</em> : null}
          </span>
        ),
      )}
    </nav>
  );
}

/* ---- Editor -------------------------------------------------------------------- */

const ROUTE_PLAN = plan(ROUTE_0, ROUTE_1);

function execLines(t: T): { lines: View[]; cur: number } {
  const order = ["request", "auth", "query", "row", "event", "response"];
  const lines: View[] = still(ROUTE_1);
  let cur = -1;
  for (const b of order) {
    const groups = EXEC[b];
    if (t.i > B[b]) groups.flat().forEach((n) => (lines[n] = { ...lines[n], mark: "ok" }));
    else if (t.i === B[b]) {
      const a0 = b === "request" ? 0.8 : 0.12;
      groups.forEach((g, k) => {
        const g0 = a0 + ((0.9 - a0) * k) / groups.length;
        const g1 = a0 + ((0.9 - a0) * (k + 1)) / groups.length;
        if (t.p >= g1 && b !== "response") g.forEach((n) => (lines[n] = { ...lines[n], mark: "ok" }));
        else if (t.p >= g0) {
          g.forEach((n) => (lines[n] = { ...lines[n], mark: "run" }));
          cur = g[g.length - 1];
        }
      });
      if (cur < 0) cur = groups[0][0];
    }
  }
  if (cur < 0) cur = t.i >= B.response ? 25 : 9;
  return { lines, cur };
}

function EditorPanel({ t, compact }: { t: T; compact?: boolean }) {
  const { i, p } = t;
  let lines: View[] = [];
  let cur = 0;
  let lang: "tsx" | "sql" = "tsx";
  if (i === B.open) {
    lines = p >= 0.66 ? still(ROUTE_0) : [];
    cur = 4;
  } else if (i === B.write) {
    const v = typed(ROUTE_PLAN, span(p, 0.2, 0.72));
    lines = v.lines;
    cur = p < 0.2 ? 5 : v.caretLine;
    if (p < 0.2) lines[5] = { ...lines[5], caret: lines[5].text.length };
  } else if (i === B.migrate) {
    lang = "sql";
    lines = MIGRATION.map((text, k) => ({ text: p >= 0.06 + k * 0.07 ? text : "", flash: k > 0 && p >= 0.06 + k * 0.07 }));
    cur = 3;
  } else if (i === B.tests) {
    const passed = TESTS.filter((_, k) => p >= 0.32 + k * 0.11).length;
    lines = still(TEST).map((l, n) => {
      const k = TEST_LINES.indexOf(n);
      if (k < 0) return l;
      return { ...l, mark: k < passed ? "ok" : k === passed && p >= 0.25 ? "run" : undefined };
    });
    cur = TEST_LINES[Math.min(4, passed)];
  } else {
    const e = execLines(t);
    lines = e.lines;
    cur = e.cur;
  }
  const tabs = [
    { k: "route.ts", on: i !== B.migrate && i !== B.tests, show: i > 0 || p >= 0.66 },
    { k: "0042_refund_reason.sql", on: i === B.migrate, show: i >= B.migrate },
    { k: "refunds.test.ts", on: i === B.tests, show: i >= B.tests },
  ];
  const authCard = i === B.auth && p >= 0.3;
  const palette = i === B.open && p < 0.7;
  return (
    <div className={s.editor} data-compact={compact || undefined}>
      <div className={s.tabs}>
        {tabs.filter((x) => x.show).map((x) => (
          <span key={x.k} data-on={x.on || undefined}>
            <i data-k={x.k.endsWith(".sql") ? "sql" : "ts"} />
            {x.k}
          </span>
        ))}
      </div>
      <div className={s.codeWrap} data-empty={lines.length === 0 || undefined}>
        <div className={s.follow} style={{ ["--cl" as string]: cur, ["--n" as string]: lines.length }}>
          <CodeLines lines={lines} lang={lang} caretLine={i === B.open && p < 0.66 ? -1 : cur} />
          {authCard ? (
            <div className={s.hover} style={{ top: 12 + 11 * 21 + 4, opacity: span(p, 0.3, 0.4) }}>
              <span className={s.hoverOk}>
                <Tick /> Bearer token verified
              </span>
              <span>
                tenant <b>lumen</b> · user <b>usr_k2</b>
              </span>
              <span>
                scope <b>refunds:write</b> · expires in 54 min
              </span>
            </div>
          ) : null}
        </div>
        {palette ? <Palette p={p} /> : null}
      </div>
    </div>
  );
}

function Palette({ p }: { p: number }) {
  const query = "refunds route";
  const n = Math.round(span(p, 0.1, 0.38) * query.length);
  const typedQ = query.slice(0, n);
  const results: [string, string, "ts" | "sql"][] = [
    ["route.ts", "src/api/refunds", "ts"],
    ["refunds.test.ts", "test", "ts"],
    ["refund.ts", "src/domain", "ts"],
    ["0041_orders_idx.sql", "db/migrations", "sql"],
  ];
  const vis = span(p, 0.02, 0.08) * (1 - span(p, 0.62, 0.7));
  return (
    <div className={s.palette} style={{ opacity: vis, transform: `translate(-50%, ${(1 - span(p, 0.02, 0.1)) * -8}px) scale(${0.98 + 0.02 * span(p, 0.02, 0.1)})` }}>
      <div className={s.palIn}>
        <svg viewBox="0 0 16 16" className={s.palIcon}>
          <circle cx="7" cy="7" r="4.2" />
          <path d="m10.2 10.2 3.3 3.3" />
        </svg>
        <span className={s.palQ}>
          {typedQ || <span className={s.palHint}>Go to file</span>}
          <span className={s.palCaret} />
        </span>
        <kbd>⌘P</kbd>
      </div>
      <div className={s.palList}>
        <span className={s.palGroup}>{n > 3 ? `${results.length} matches` : "Recently opened"}</span>
        {results.map(([f, d, k], j) => (
          <div key={f} className={s.palRow} data-on={(n > 3 && j === 0) || undefined} data-press={(j === 0 && p >= 0.52) || undefined} style={{ opacity: n > 3 || j < 3 ? 1 : 0.55 }}>
            <i data-k={k} />
            <b>{highlight(f, n > 3 ? "route" : "")}</b>
            <span>{d}</span>
          </div>
        ))}
      </div>
      <div className={s.palFoot}>
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> move
        </span>
        <span>
          <kbd>↵</kbd> open
        </span>
        <span>
          <kbd>esc</kbd> close
        </span>
      </div>
    </div>
  );
}

function highlight(name: string, q: string): ReactNode {
  const k = q ? name.indexOf(q) : -1;
  if (k < 0) return name;
  return (
    <>
      {name.slice(0, k)}
      <mark>{name.slice(k, k + q.length)}</mark>
      {name.slice(k + q.length)}
    </>
  );
}

/* ---- Terminal ------------------------------------------------------------------ */

type TL = { text: string; kind: "cmd" | "out" | "ok" | "http" | "json" | "wait" | "err"; caret?: number };

function termLines(t: T): TL[] {
  const { i, p } = t;
  const out: TL[] = [];
  const typeCmd = (text: string, q: number) => {
    const n = Math.round(q * text.length);
    out.push({ text: text.slice(0, n), kind: "cmd", caret: q < 1 ? n : undefined });
  };
  if (at(t, "migrate", 0.1)) {
    typeCmd("$ pnpm db:migrate", now(t, "migrate") ? span(p, 0.1, 0.3) : 1);
    if (at(t, "migrate", 0.42)) out.push({ text: "  applying 0042_refund_reason.sql", kind: "out" });
    if (at(t, "migrate", 0.7)) out.push({ text: "  ✓ applied in 38 ms", kind: "ok" });
  }
  if (at(t, "request", 0.04)) {
    const total = TERM_REQ.join("").length;
    const q = now(t, "request") ? span(p, 0.04, 0.7) : 1;
    let left = Math.round(q * total);
    for (const l of TERM_REQ) {
      if (left <= 0) break;
      const k = Math.min(l.length, left);
      out.push({ text: l.slice(0, k), kind: "cmd", caret: q < 1 && left <= l.length ? k : undefined });
      left -= l.length;
    }
    if (at(t, "request", 0.78) && !at(t, "response", 0.25)) out.push({ text: "  … waiting for response", kind: "wait" });
  }
  if (at(t, "response", 0.25)) {
    TERM_RES.forEach((l, k) => {
      if (at(t, "response", 0.25 + k * 0.08)) out.push({ text: l, kind: k === 0 ? "http" : k === 1 ? "out" : "json" });
    });
  }
  if (at(t, "tests", 0.05)) {
    typeCmd("$ pnpm test refunds", now(t, "tests") ? span(p, 0.05, 0.2) : 1);
    if (at(t, "tests", 0.24)) out.push({ text: " RUN  test/refunds.test.ts", kind: "out" });
    TESTS.forEach(([name, ms], k) => {
      if (at(t, "tests", 0.32 + k * 0.11)) out.push({ text: ` ✓ ${name}  ${ms}`, kind: "ok" });
    });
    if (at(t, "tests", 0.9)) out.push({ text: " Tests  5 passed (5)", kind: "http" });
  }
  if (i === B.open || (i === B.write && out.length === 0)) {
    out.push({ text: "  lumen-refunds · main · node 22 · pg 16", kind: "wait" });
    out.push({ text: "$ ", kind: "cmd" });
  }
  return out;
}

function TermPanel({ t }: { t: T }) {
  const lines = termLines(t);
  return (
    <div className={s.term}>
      <div className={s.termIn}>
        {lines.map((l, k) => (
          <div key={k} className={s.tl} data-k={l.kind}>
            {l.kind === "json" ? <Paint v={{ text: l.text }} lang="json" /> : l.kind === "cmd" ? <Cmd l={l} /> : l.text}
          </div>
        ))}
      </div>
    </div>
  );
}

function Cmd({ l }: { l: TL }) {
  const text = l.text;
  const body = text.startsWith("$") ? text.slice(1) : text;
  const parts = body.split(/(\s+)/);
  return (
    <>
      {text.startsWith("$") ? <span className={s.prompt}>$</span> : null}
      {parts.map((x, k) => (
        <span key={k} className={/^(Authorization|Idempotency-Key)/.test(x) ? s.hdr : /^[a-z]+[:=]/i.test(x) && !x.startsWith(":") ? s.arg : undefined}>
          {x.includes("••") ? (
            <>
              {x.slice(0, x.indexOf("••"))}
              <span className={s.redact}>{x.slice(x.indexOf("••"), x.lastIndexOf("•") + 1)}</span>
              {x.slice(x.lastIndexOf("•") + 1)}
            </>
          ) : (
            x
          )}
        </span>
      ))}
      {l.caret !== undefined ? <span className={s.tCaret} /> : null}
    </>
  );
}

/* ---- Postgres ------------------------------------------------------------------ */

function PgPanel({ t }: { t: T }) {
  const log = SQL_LOG.filter((x) => at(t, x.b, x.at));
  const migrated = at(t, "migrate", 0.55);
  const inserted = at(t, "row", 0.4);
  const fresh = (b: string, a: number) => now(t, b) && t.p < a + 0.14;
  return (
    <div className={s.pg}>
      <div className={s.qlog}>
        <span className={s.subHead}>
          Statements <em>lumen_dev</em>
        </span>
        <div className={s.qIn}>
          {log.length === 0 ? <div className={s.qEmpty}>Connected · lumen_dev · 0 statements this session</div> : null}
          {log.slice(-5).map((x) => (
            <div key={x.sql} className={s.q} data-fresh={fresh(x.b, x.at) || undefined}>
              <span className={s.qSql}>
                <Paint v={{ text: x.sql }} lang="sql" />
              </span>
              {x.note ? <span className={s.qNote}>{x.note}</span> : null}
              <span className={s.qMs}>{x.ms}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={s.table} data-migrated={migrated || undefined}>
        <div className={s.tName}>
          <span>refunds</span>
          <span>{inserted ? 3 : 2} rows shown</span>
        </div>
        <div className={s.tr} data-head="">
          <span>id</span>
          <span>order_id</span>
          <span>amount</span>
          <span className={s.cReason}>reason</span>
          <span>created</span>
        </div>
        <div className={s.tRows}>
          <div className={s.tr} data-new={now(t, "row") || undefined} style={{ opacity: inserted ? 1 : 0, transform: `translateY(${inserted ? 0 : -6}px)` }}>
            <span>{NEW_ROW.id}</span>
            <span>{NEW_ROW.order}</span>
            <span>{NEW_ROW.amount}</span>
            <span className={s.cReason}>
              <b>{NEW_ROW.reason}</b>
            </span>
            <span>{NEW_ROW.at}</span>
          </div>
          {OLD_ROWS.map((r) => (
            <div key={r.id} className={s.tr} style={{ transform: `translateY(${inserted ? 0 : -26}px)` }}>
              <span>{r.id}</span>
              <span>{r.order}</span>
              <span>{r.amount}</span>
              <span className={s.cReason} data-fill={(now(t, "migrate") && t.p < 0.8) || undefined}>
                other
              </span>
              <span>{r.at}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---- Events and webhooks --------------------------------------------------------- */

function EventsPanel({ t }: { t: T }) {
  const { p } = t;
  const outbox = at(t, "event", 0.22);
  const relayed = at(t, "event", 0.7);
  const wh = now(t, "webhook");
  const a1 = at(t, "webhook", 0.02);
  const a1done = at(t, "webhook", 0.3);
  const back = wh ? span(p, 0.34, 0.7) : at(t, "webhook", 0.7) ? 1 : 0;
  const a2 = at(t, "webhook", 0.7);
  const a2done = at(t, "webhook", 0.86);
  return (
    <div className={s.ev}>
      <span className={s.subHead}>
        Outbox <em>refunds.events</em>
      </span>
      <div className={s.evRow} data-on={outbox || undefined}>
        <span className={s.evDot} data-s={relayed ? "ok" : outbox ? "run" : undefined} />
        <span className={s.evMain}>
          <b>refund.created</b>
          <span>evt_9H4TQ · aggregate rf_3MZ81</span>
        </span>
        <span className={s.chip} data-s={relayed ? "ok" : outbox ? "run" : undefined}>
          {relayed ? "relayed · partition 2" : outbox ? "in outbox" : "not emitted"}
        </span>
      </div>
      <span className={s.subHead}>
        Deliveries <em>POST lumen-ops.example/hooks/refunds</em>
      </span>
      <div className={s.dv} data-on={a1 || undefined}>
        <span className={s.dvN}>1</span>
        <span className={s.dvBar}>
          <i style={{ transform: `scaleX(${wh ? span(p, 0.02, 0.3) : a1done ? 1 : 0})` }} data-s={a1done ? "err" : undefined} />
        </span>
        <span className={s.dvRes} data-s={a1done ? "err" : undefined}>
          {a1done ? "503 · 312 ms" : a1 ? "sending" : relayed ? "queued" : "–"}
        </span>
      </div>
      <div className={s.dvBack} data-on={a1done || undefined}>
        <span>backoff</span>
        <span className={s.dvBar}>
          <i style={{ transform: `scaleX(${back})` }} />
        </span>
        <span className={s.mono}>{a1done && !a2 ? `retry in ${(2 * (1 - back)).toFixed(1)} s` : a1done ? "2.0 s" : "–"}</span>
      </div>
      <div className={s.dv} data-on={a2 || undefined}>
        <span className={s.dvN}>2</span>
        <span className={s.dvBar}>
          <i style={{ transform: `scaleX(${wh ? span(p, 0.7, 0.86) : a2done ? 1 : 0})` }} data-s={a2done ? "ok" : undefined} />
        </span>
        <span className={s.dvRes} data-s={a2done ? "ok" : undefined}>
          {a2done ? "200 · 84 ms" : a2 ? "sending" : "–"}
        </span>
      </div>
      <div className={s.sig} data-on={a2done || undefined}>
        x-signature: t=1797336273,v1=5e0c…a91f · receiver verified
      </div>
    </div>
  );
}

/* ---- Logs: a tape under the plan ------------------------------------------------- */

const PRIOR = { t: "12:03:58.114", lvl: "info" as const, msg: "http.response", kv: "GET /v1/orders status=200 ms=6" };

function visibleLogs(t: T) {
  return LOGS.filter((x) => at(t, x.b, x.at));
}

const PANE_TITLE: Record<Pane, string> = { term: "Terminal", pg: "Postgres", events: "Events and webhooks", logs: "Logs" };

/** A console pane's title bar: its anchor for the light between panes, a busy mark, and what it is attached to. */
const PaneHead = memo(function PaneHead({ pane, busy: on, meta }: { pane: Pane; busy: boolean; meta: string }) {
  return (
    <header className={s.ph} data-busy={on || undefined}>
      <span className={s.anchor} data-anchor={pane} />
      <b>{PANE_TITLE[pane]}</b>
      <span className={s.pm}>{meta}</span>
    </header>
  );
});

/** Structured logs, newest last, with the line before this trace for context. */
function LogsPane({ t }: { t: T }) {
  const logs = visibleLogs(t);
  const shown = [PRIOR, ...logs].slice(-5);
  return (
    <div className={s.logs}>
      {shown.map((x) => (
        <LogLine key={x.t + x.msg} x={x} fresh={logs.includes(x as (typeof LOGS)[number]) && now(t, (x as (typeof LOGS)[number]).b) && t.p < (x as (typeof LOGS)[number]).at + 0.18} prior={x === PRIOR} />
      ))}
    </div>
  );
}

function LogLine({ x, fresh, prior }: { x: { t: string; lvl: string; msg: string; kv: string }; fresh?: boolean; prior?: boolean }) {
  return (
    <div className={s.log} data-lvl={x.lvl} data-fresh={fresh || undefined} data-prior={prior || undefined}>
      <span className={s.lt}>{x.t.slice(6)}</span>
      <span className={s.lv}>{x.lvl}</span>
      <span className={s.lm}>{x.msg}</span>
      <span className={s.lk}>{x.kv}</span>
    </div>
  );
}

/* ---- Verification: the schedule -------------------------------------------------- */

function CheckMeta({ t }: { t: T }) {
  const n = CHECKS.filter((c) => at(t, c.b, c.at)).length;
  const verified = at(t, "verify", 0.5);
  return (
    <span className={s.vMeta} data-ok={verified || undefined}>
      {verified ? "Verified" : `${n} of ${CHECKS.length}`}
    </span>
  );
}

function Checklist({ t }: { t: T }) {
  const doneN = CHECKS.filter((c) => at(t, c.b, c.at)).length;
  const verified = at(t, "verify", 0.5);
  return (
    <div className={s.checks} data-verified={verified || undefined}>
      {CHECKS.map((c, k) => {
        const ok = at(t, c.b, c.at);
        const run = !ok && k === doneN && t.i >= B[c.b] - 1 && t.i > 1;
        return (
          <div key={c.k} className={s.ck} data-s={ok ? "ok" : run ? "run" : undefined}>
            <span className={s.ckN}>{String(k + 1).padStart(2, "0")}</span>
            <span className={s.ckT}>
              <span className={s.ckK}>{c.k}</span>
              <span className={s.ckV}>{c.v}</span>
            </span>
            <span className={s.ckI}>{ok ? <Tick /> : null}</span>
          </div>
        );
      })}
      <div className={s.seal} style={{ opacity: now(t, "verify") ? span(t.p, 0.45, 0.6) : verified ? 1 : 0.0 }}>
        <Tick /> Verified · 11 spans · 201 in 17 ms
      </div>
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 12 12" className={s.tick} aria-hidden="true">
      <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
    </svg>
  );
}

/* ---- The plan: the service drawn as an architectural sheet --------------------- */

type Pt = [number, number];
const VW = 960;
const VH = 300;
const pct = (x: number, y: number): CSSProperties => ({ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%` });

type NodeK = "client" | "box" | "db" | "queue" | "ext";
const NODES: { id: string; label: string; sub: string; done: string; x: number; y: number; w: number; h: number; k: NodeK }[] = [
  { id: "client", label: "Client", sub: "httpie", done: "201 · 17 ms", x: 70, y: 88, w: 100, h: 52, k: "client" },
  { id: "api", label: "API", sub: "route.ts", done: "POST · 17 ms", x: 222, y: 88, w: 112, h: 52, k: "box" },
  { id: "auth", label: "Auth", sub: "requireScope", done: "4.1 ms", x: 374, y: 88, w: 108, h: 52, k: "box" },
  { id: "pg", label: "Postgres", sub: "refunds", done: "6 statements", x: 522, y: 88, w: 106, h: 84, k: "db" },
  { id: "outbox", label: "Outbox", sub: "same commit", done: "evt_9H4TQ", x: 522, y: 230, w: 108, h: 52, k: "box" },
  { id: "queue", label: "Queue", sub: "refunds.events", done: "partition 2", x: 672, y: 230, w: 136, h: 46, k: "queue" },
  { id: "worker", label: "Worker", sub: "deliver()", done: "attempt 2", x: 818, y: 230, w: 104, h: 52, k: "box" },
  { id: "hook", label: "Merchant", sub: "lumen-ops", done: "200 · 84 ms", x: 818, y: 76, w: 108, h: 50, k: "ext" },
];

/** Depth of the blocks' front faces, and where their shadows fall, in plan units. */
const DEPTH = 9;
const SHADOW: Pt = [6, 15];

type NS = "idle" | "active" | "done" | "err";

function nodeStates(t: T): NS[] {
  const st: NS[] = NODES.map(() => "idle");
  const done = (k: number) => (st[k] = "done");
  if (at(t, "request", 0.95)) done(1);
  if (at(t, "auth", 0.4)) done(2);
  if (at(t, "event", 0.5)) done(3);
  if (at(t, "event", 0.65)) done(4);
  if (at(t, "event", 0.85)) done(5);
  if (at(t, "response", 0.55)) done(0);
  if (at(t, "webhook", 0.86)) {
    done(6);
    done(7);
  }
  const { i, p } = t;
  const act = (k: number) => (st[k] = "active");
  if (i === B.open || i === B.write) act(1);
  if (i === B.migrate) act(3);
  if (i === B.request) act(p < 0.85 ? 0 : 1);
  if (i === B.auth) act(p < 0.35 ? 1 : 2);
  if (i === B.query || i === B.row) act(3);
  if (i === B.event) act(p < 0.5 ? 3 : p < 0.65 ? 4 : 5);
  if (i === B.response) act(p < 0.5 ? 1 : 0);
  if (i === B.webhook) {
    act(6);
    if (p >= 0.28 && p < 0.7) st[7] = "err";
    else if (p >= 0.7 && p < 0.86) act(7);
  }
  if (i === B.tests) {
    const k = Math.floor(span(p, 0.3, 0.9) * 8);
    if (p > 0.3 && p < 0.9) act(Math.min(7, k));
  }
  return st;
}

/** Where the light is: a path of node indices and the progress along it. */
function light(t: T): { path: number[]; k: number; tone: "go" | "err" | "ok" } | null {
  const { i, p } = t;
  const L = (path: number[], a: number, b: number, tone: "go" | "err" | "ok" = "go") => (p >= a && p <= b + 0.06 ? { path, k: ease(span(p, a, b)), tone } : null);
  if (i === B.request) return L([0, 1], 0.74, 0.95);
  if (i === B.auth) return L([1, 2], 0.05, 0.35);
  if (i === B.query) return L([2, 3], 0.05, 0.35);
  if (i === B.event) return L([3, 4, 5], 0.3, 0.85);
  if (i === B.response) return L([1, 0], 0.1, 0.5, "ok");
  if (i === B.webhook) return L([5, 6, 7], 0.02, 0.28, p > 0.28 ? "err" : "go") ?? L([6, 7], 0.7, 0.86, p > 0.84 ? "ok" : "go");
  if (i === B.tests) return L([0, 1, 2, 3, 4, 5, 6, 7], 0.3, 0.9);
  return null;
}

function alongNodes(path: number[], k: number): Pt {
  const P = path.map((n) => [NODES[n].x, NODES[n].y] as Pt);
  const lens = P.slice(1).map((q, n) => Math.hypot(q[0] - P[n][0], q[1] - P[n][1]));
  let d = lens.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, k));
  for (let n = 0; n < lens.length; n++) {
    if (d <= lens[n] || n === lens.length - 1) {
      const f = lens[n] ? Math.min(1, d / lens[n]) : 1;
      return [P[n][0] + (P[n + 1][0] - P[n][0]) * f, P[n][1] + (P[n + 1][1] - P[n][1]) * f];
    }
    d -= lens[n];
  }
  return P[P.length - 1];
}

/** The edge between node a and node b, from boundary to boundary, with room for the arrowhead. */
function edge(a: (typeof NODES)[number], b: (typeof NODES)[number]): [Pt, Pt] {
  const hx = (n: typeof a) => n.w / 2 + 3;
  const hy = (n: typeof a) => n.h / 2 + 3;
  if (a.y === b.y) {
    const dir = Math.sign(b.x - a.x);
    return [
      [a.x + dir * hx(a), a.y],
      [b.x - dir * (hx(b) + 3), b.y],
    ];
  }
  // A block's bottom edge sits below its front face.
  const below = (n: typeof a) => (n.k === "db" ? 0 : DEPTH);
  const dir = Math.sign(b.y - a.y);
  return [
    [a.x, a.y + dir * hy(a) + (dir > 0 ? below(a) : 0)],
    [b.x, b.y - dir * (hy(b) + 3) + (dir < 0 ? below(b) : 0)],
  ];
}

const pts = (l: Pt[]) => l.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");

const STMTS = SQL_LOG.filter((x) => x.b !== "migrate");

/** What the drawing shows at a moment, apart from the moving light and the backoff tick. */
type Scene = { st: NS[]; stmts: (0 | 1 | 2)[]; migrated: boolean; a1: boolean; a2: boolean; responded: boolean; authOk: boolean; pulse: boolean };

const sameScene = (a: { sc: Scene }, b: { sc: Scene }) => {
  const x = a.sc;
  const y = b.sc;
  return (
    x.migrated === y.migrated && x.a1 === y.a1 && x.a2 === y.a2 && x.responded === y.responded && x.authOk === y.authOk && x.pulse === y.pulse && x.st.every((v, k) => v === y.st[k]) && x.stmts.every((v, k) => v === y.stmts[k])
  );
};

/**
 * The plan. Per frame it only works out the scene; the drawing and its labels
 * re-render when the scene changes, and the light and the backoff tick, which
 * move every frame, are drawn by small parts of their own.
 */
function Plan({ t }: { t: T }) {
  const sc: Scene = {
    st: nodeStates(t),
    stmts: STMTS.map((x) => (at(t, x.b, x.at) ? (now(t, x.b) && t.p < x.at + 0.16 ? 2 : 1) : 0)),
    migrated: at(t, "migrate", 0.55),
    a1: at(t, "webhook", 0.3),
    a2: at(t, "webhook", 0.86),
    responded: at(t, "response", 0.55),
    authOk: at(t, "auth", 0.4),
    pulse: t.i === B.migrate || t.i === B.row,
  };
  const backoff = now(t, "webhook") ? span(t.p, 0.34, 0.7) : at(t, "webhook", 0.7) ? 1 : 0;
  return (
    <div className={s.plan}>
      <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid meet" className={s.planSvg} style={{ ["--bo" as string]: backoff }}>
        <PlanDrawing sc={sc} />
        <Light lt={light(t)} />
      </svg>
      <PlanLabels sc={sc} />
    </div>
  );
}

const PLAN_DEFS = (
  <>
    <defs>
      <radialGradient id="be-light">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.22" stopColor="#bcd4ff" stopOpacity="0.85" />
        <stop offset="0.55" stopColor="#4d7dff" stopOpacity="0.3" />
        <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="be-light-err">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.25" stopColor="#ffb3a3" stopOpacity="0.85" />
        <stop offset="1" stopColor="#e2492b" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="be-light-ok">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.25" stopColor="#b9f0d4" stopOpacity="0.85" />
        <stop offset="1" stopColor="#22a36a" stopOpacity="0" />
      </radialGradient>
      <pattern id="be-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V6" className={s.hatch} />
      </pattern>
      <marker id="be-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M1 1.5 9 5 1 8.5" className={s.arrowHead} />
      </marker>
    </defs>

    {/* Service boundary */}
    <path className={s.boundary} d="M146 30 H748 V136 H940 V286 H146 Z" />
  </>
);

const PLAN_GATES = (
  <>
    {/* Ingress and egress marks where the boundary is crossed */}
    <path className={s.gate} d="M146 78 v20 M141 78 h10 M141 98 h10" />
    <path className={s.gate} d="M806 136 h24 M806 131 v10 M830 131 v10" />
  </>
);

const EDGES = NODES.slice(1).map((n, k) => edge(NODES[k], n));

const PlanDrawing = memo(function PlanDrawing({ sc }: { sc: Scene }) {
  const { st } = sc;
  const lit = (a: number, b: number) => st[a] === "done" && (st[b] === "done" || st[b] === "active");
  const sqlOn = sc.stmts.some(Boolean);
  return (
    <>
      {PLAN_DEFS}

      {/* Overall dimension: the request, end to end */}
      <g className={s.dim} data-on={sc.responded || undefined}>
        <path d="M70 8 V20 M522 8 V20 M70 14 H522" />
        <path d="M70 14 l7 -3 v6z M522 14 l-7 -3 v6z" className={s.dimHead} />
      </g>

      {/* Edges */}
      {NODES.slice(1).map((n, k) => {
        const [p0, p1] = EDGES[k];
        const async = k >= 3;
        return <line key={n.id} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} className={s.edge} data-async={async || undefined} data-lit={lit(k, k + 1) || undefined} data-err={(k === 6 && st[7] === "err") || undefined} markerEnd="url(#be-arrow)" />;
      })}
      {PLAN_GATES}

      {/* Leader from the statement notes to Postgres */}
      <path className={s.leader} data-on={sqlOn || undefined} d="M450 164 H470 L494 120" />
      <circle className={s.leaderDot} data-on={sqlOn || undefined} cx="494" cy="120" r="2.5" />

      {/* Retry annotation: two attempts and the backoff between them. The tick rides --bo. */}
      <g className={s.retry} data-on={sc.a1 || undefined}>
        <path d="M832 148 h14 M832 196 h14 M839 148 V196" className={s.retryDim} />
        <path d="M839 148 l-3 6 h6z M839 196 l-3 -6 h6z" className={s.dimHead} />
        <circle cx="839" cy="196" r="3" className={s.retryTick} style={{ transform: "translateY(calc(var(--bo, 0) * -48px))" }} />
      </g>

      {/* Nodes */}
      {NODES.map((n, k) => (
        <PlanNodeM key={n.id} n={n} s={st[k]} pulse={sc.pulse && k === 3} />
      ))}

      {/* Revision mark for the migration */}
      <g className={s.rev} data-on={sc.migrated || undefined}>
        <path d="M471 41 l8 -14 l8 14z" />
      </g>
    </>
  );
}, sameScene);

/** The request, as light: a bright head and a short trail along the path. */
function Light({ lt }: { lt: ReturnType<typeof light> }) {
  if (!lt) return null;
  const pos = alongNodes(lt.path, lt.k);
  const trail = Array.from({ length: 9 }, (_, n) => alongNodes(lt.path, Math.max(0, lt.k - 0.2 + n * 0.025)));
  return (
    <g>
      <polyline points={pts(trail)} className={s.trailGlow} data-tone={lt.tone} />
      <polyline points={pts(trail)} className={s.trail} data-tone={lt.tone} />
      <circle cx={pos[0]} cy={pos[1]} r="26" fill={`url(#be-light${lt.tone === "err" ? "-err" : lt.tone === "ok" ? "-ok" : ""})`} />
      <circle cx={pos[0]} cy={pos[1]} r="3" className={s.dot} />
    </g>
  );
}

const RETRY_NOTES_HEAD = (
  <>
    <span data-s="err">
      <i>1</i> 503 · 312 ms
    </span>
    <span data-s="wait">backoff 2.0 s</span>
  </>
);

/* Labels are HTML so they stay readable at every width */
const PlanLabels = memo(function PlanLabels({ sc }: { sc: Scene }) {
  const { st } = sc;
  return (
    <>
      {NODES.map((n, k) => (
        <span key={n.id} className={s.nl} data-s={st[k]} data-k={n.k} style={pct(n.x, n.y)}>
          <b>{n.label}</b>
          <span>{st[k] === "done" ? n.done : st[k] === "err" ? "503 · retrying" : n.sub}</span>
        </span>
      ))}
      <span className={s.note} style={pct(296, 14)} data-on={sc.responded || undefined}>
        request · 201 · 17 ms end to end
      </span>
      <span className={s.note} data-k="auth" style={pct(374, 116)} data-on={sc.authOk || undefined}>
        scope refunds:write
      </span>
      <span className={s.revNote} style={pct(468, 46)} data-on={sc.migrated || undefined}>
        <b>0042</b> refunds.reason added
      </span>
      <div className={s.notes} style={pct(166, 150)} data-on={sc.stmts.some(Boolean) || undefined}>
        <span className={s.notesHead}>Statements · one transaction</span>
        {STMTS.map((x, k) => (
          <span key={x.sql} className={s.stmt} data-on={sc.stmts[k] > 0 || undefined} data-fresh={sc.stmts[k] === 2 || undefined}>
            <i>{k + 1}</i>
            <span>{x.sql.split(" where")[0].split(" set")[0].split(" (")[0]}</span>
            <em>{x.ms}</em>
          </span>
        ))}
      </div>
      <div className={s.retryNotes} style={pct(800, 141)} data-on={sc.a1 || undefined}>
        {RETRY_NOTES_HEAD}
        <span data-s={sc.a2 ? "ok" : undefined} data-on={sc.a2 || undefined}>
          <i>2</i> 200 · 84 ms
        </span>
      </div>
    </>
  );
}, sameScene);

function PlanNode({ n, s: state, pulse }: { n: (typeof NODES)[number]; s: NS; pulse: boolean }) {
  const x0 = n.x - n.w / 2;
  const y0 = n.y - n.h / 2;
  const tick = 6;
  const corners = [
    [x0, y0, 1, 1],
    [x0 + n.w, y0, -1, 1],
    [x0, y0 + n.h, 1, -1],
    [x0 + n.w, y0 + n.h, -1, -1],
  ];
  if (n.k === "db") {
    // A cylinder: the shape a drawing uses for a store.
    const rx = n.w / 2;
    const ry = 11;
    const top = y0 + ry;
    const bot = y0 + n.h - ry;
    const side = `M${x0} ${top} V${bot} A${rx} ${ry} 0 0 0 ${x0 + n.w} ${bot} V${top} Z`;
    return (
      <g className={s.node} data-s={state} data-k={n.k} data-pulse={pulse || undefined}>
        <ellipse cx={n.x + SHADOW[0]} cy={bot + SHADOW[1] - 6} rx={rx + 4} ry={ry + 3} className={s.shadow} />
        <rect x={x0 - 7} y={y0 - 7} width={n.w + 14} height={n.h + 14} rx="4" className={s.halo} />
        <path d={side} className={s.face} />
        <path d={side} fill="url(#be-hatch)" className={s.hatchFill} />
        <path d={`M${x0} ${top + 24} A${rx} ${ry} 0 0 0 ${x0 + n.w} ${top + 24}`} className={s.inner} />
        <path d={`M${x0} ${top + 46} A${rx} ${ry} 0 0 0 ${x0 + n.w} ${top + 46}`} className={s.inner} />
        <path d={side} className={s.rim} />
        <ellipse cx={n.x} cy={top} rx={rx} ry={ry} className={s.body} />
        <ellipse cx={n.x} cy={top} rx={rx - 8} ry={ry - 4} className={s.inner} />
      </g>
    );
  }
  return (
    <g className={s.node} data-s={state} data-k={n.k} data-pulse={pulse || undefined}>
      <rect x={x0 + SHADOW[0]} y={y0 + SHADOW[1]} width={n.w} height={n.h} rx="2" className={s.shadow} />
      <rect x={x0 - 6} y={y0 - 6} width={n.w + 12} height={n.h + 12 + DEPTH} rx="3" className={s.halo} />
      {/* The block's front face, seen because the sheet is tilted toward the viewer */}
      <path d={`M${x0} ${y0 + n.h} h${n.w} v${DEPTH} h${-n.w} Z`} className={s.face} />
      <path d={`M${x0} ${y0 + n.h + DEPTH} h${n.w}`} className={s.rim} />
      <rect x={x0} y={y0} width={n.w} height={n.h} className={s.body} />
      <rect x={x0 + 4} y={y0 + 4} width={n.w - 8} height={n.h - 8} className={s.inner} />
      {n.k === "queue" ? [1, 2, 3].map((q) => <path key={q} d={`M${x0 + (n.w / 4) * q} ${y0 + 4}v${n.h - 8}`} className={s.inner} />) : null}
      {corners.map(([cx, cy, dx, dy], k) => (
        <path key={k} d={`M${cx - dx * 4} ${cy}h${dx * (tick + 4)}M${cx} ${cy - dy * 4}v${dy * (tick + 4)}`} className={s.reg} />
      ))}
    </g>
  );
}

const PlanNodeM = memo(PlanNode);

/* ---- The light between panels ---------------------------------------------------- */

type Anchors = Partial<Record<Zone | "plan", Pt>> & { w?: number; h?: number };

function useAnchors(root: RefObject<HTMLElement | null>) {
  const [a, setA] = useState<Anchors>({});
  useEffect(() => {
    const el = root.current?.querySelector<HTMLElement>(`.${s.desk}`);
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const next: Anchors = { w: r.width, h: r.height };
      el.querySelectorAll<HTMLElement>("[data-anchor]").forEach((n) => {
        const b = n.getBoundingClientRect();
        next[n.dataset.anchor as Zone] = [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2];
      });
      setA(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [root]);
  return a;
}

function Comet({ t, anchors }: { t: T; anchors: Anchors }) {
  const prev = t.i > 0 ? zoneOf(BSTEPS[t.i - 1].focus) : null;
  const cur = zoneOf(BSTEPS[t.i].focus);
  const k = ease(span(t.p, 0, 0.26));
  const from = prev ? anchors[prev] : undefined;
  const to = anchors[cur];
  const path = useMemo(() => {
    if (!from || !to || prev === cur) return null;
    const mx = (from[0] + to[0]) / 2;
    const my = Math.min(from[1], to[1]) - Math.max(40, Math.abs(from[0] - to[0]) * 0.18);
    return { d: `M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`, from, to, c: [mx, my] as Pt };
  }, [from, to, prev, cur]);
  if (!anchors.w || !path || t.p > 0.4) return null;
  const q = (u: number): Pt => {
    const a = path.from;
    const c = path.c;
    const b = path.to;
    return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  };
  const head = q(k);
  const tail = Array.from({ length: 14 }, (_, n) => q(Math.max(0, k - 0.34 + (n * 0.34) / 13)));
  const fade = 1 - span(t.p, 0.28, 0.4);
  return (
    <svg className={s.comet} width={anchors.w} height={anchors.h} viewBox={`0 0 ${anchors.w} ${anchors.h}`} style={{ opacity: fade }}>
      <path d={path.d} className={s.cometPath} />
      <polyline points={pts(tail)} className={s.cometGlow} />
      <polyline points={pts(tail)} className={s.cometTail} />
      <circle cx={head[0]} cy={head[1]} r="26" fill="url(#be-light)" />
      <circle cx={head[0]} cy={head[1]} r="3" className={s.dot} />
      <circle cx={path.to[0]} cy={path.to[1]} r={6 + 14 * span(t.p, 0.2, 0.36)} className={s.cometRing} style={{ opacity: span(t.p, 0.2, 0.26) * (1 - span(t.p, 0.3, 0.4)) }} />
    </svg>
  );
}

/* ---- Phones: one card per step -------------------------------------------------- */

function GuideCard({ t }: { t: T }) {
  const id = BSTEPS[t.i].id;
  const logs = visibleLogs(t);
  const last = logs[logs.length - 1];
  let body: ReactNode;
  if (id === "open" || id === "write" || id === "auth") body = <EditorPanel t={t} compact />;
  else if (id === "migrate" || id === "query" || id === "row") body = <PgPanel t={t} />;
  else if (id === "request" || id === "response" || id === "tests") body = <TermPanel t={t} />;
  else if (id === "event" || id === "webhook") body = <EventsPanel t={t} />;
  else body = <Checklist t={t} />;
  return (
    <>
      <div className={s.gBody} data-id={id}>
        {body}
      </div>
      <div className={s.gLog}>{last ? <LogLine x={last} /> : <LogLine x={PRIOR} prior />}</div>
    </>
  );
}

/* ---- Memoised panels -------------------------------------------------------- */

const ExplorerM = byScene(Explorer, (t) => `${t.i > 0 || t.p >= 0.62}|${t.i === B.migrate ? "mig" : t.i === B.tests ? "test" : ""}|${at(t, "write", 0.72)}|${at(t, "migrate", 0.04)}`);
const TermPanelM = byScene(TermPanel, (t) => JSON.stringify(termLines(t)));
const PgPanelM = byScene(PgPanel, (t) => {
  const log = SQL_LOG.filter((x) => at(t, x.b, x.at));
  const fresh = log.slice(-5).map((x) => +(now(t, x.b) && t.p < x.at + 0.14));
  return `${log.length}|${fresh.join("")}|${at(t, "migrate", 0.55)}|${at(t, "row", 0.4)}|${now(t, "row")}|${now(t, "migrate") && t.p < 0.8}`;
});
const EventsPanelM = byScene(EventsPanel, (t) => (now(t, "webhook") ? `w${t.p}` : `${at(t, "event", 0.22)}|${at(t, "event", 0.7)}|${at(t, "webhook", 0.02)}|${at(t, "webhook", 0.3)}|${at(t, "webhook", 0.7)}|${at(t, "webhook", 0.86)}`));
const LogsPaneM = byScene(LogsPane, (t) => {
  const logs = visibleLogs(t);
  return `${logs.length}|${logs.slice(-5).map((x) => +(now(t, x.b) && t.p < x.at + 0.18)).join("")}`;
});
const CheckMetaM = byScene(CheckMeta, (t) => `${CHECKS.filter((c) => at(t, c.b, c.at)).length}|${at(t, "verify", 0.5)}`);
const ChecklistM = byScene(Checklist, (t) => `${t.i > 1 ? t.i : 0}|${CHECKS.map((c) => +at(t, c.b, c.at)).join("")}|${at(t, "verify", 0.5)}|${now(t, "verify") ? span(t.p, 0.45, 0.6) : ""}`);
