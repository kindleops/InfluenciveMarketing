"use client";

import { useEffect, useMemo, useState, type ReactNode, type RefObject } from "react";
import { useLive, useTimeline, ease, span } from "../live/hooks";
import { Transport, Synthetic } from "../live/Controls";
import { CodeLines, Paint, plan, still, typed, type View } from "./code";
import { B, BSTEPS, CHECKS, EXEC, LOGS, MIGRATION, NEW_ROW, OLD_ROWS, ROUTE_0, ROUTE_1, SQL_LOG, TERM_REQ, TERM_RES, TEST, TESTS, TEST_LINES, type PanelId } from "./beData";
import s from "./be.module.css";

/*
 * Back end, traced. One operation, POST /v1/refunds, followed through every
 * layer it touches: the handler is opened and one line is written, a
 * migration adds the column that line needs, the request is sent, the
 * caller is authenticated, the order is locked, the rows are written, an
 * event goes through the outbox to a queue, the webhook fails once and is
 * retried, the tests run and the operation is verified. A light travels the
 * execution path and between the panels so the eye follows the operation.
 */

type T = { i: number; p: number };
const at = ({ i, p }: T, b: string, x: number) => i > B[b] || (i === B[b] && p >= x);
const now = ({ i }: T, b: string) => i === B[b];

export function BackEndTrace() {
  const { ref, active, reduced } = useLive<HTMLElement>(1.5);
  const tl = useTimeline(BSTEPS, { active, reduced });
  const t: T = { i: tl.i, p: tl.p };
  const step = BSTEPS[tl.i];
  const anchors = useAnchors(ref);

  return (
    <figure ref={ref} className={s.root} data-active={active || undefined} aria-labelledby="be-name" aria-describedby="be-sum">
      <figcaption className={s.sr}>
        <span id="be-name">Back-end trace of one refund request</span>
        <span id="be-sum">
          One operation, a refund of 4200 against order ord_7Q2K9, followed through a fictional service. The handler is opened and a reason field is added; a migration adds the matching column; the request is sent with its token redacted; the caller is authenticated; the order is locked and the refund row written; a refund.created event goes through an outbox to a queue; the response returns 201; the webhook fails once with 503 and succeeds on retry; five tests pass; and a checklist verifies each effect. Use the controls to step through.
        </span>
      </figcaption>

      {/* Desktop and tablet: the whole system at once */}
      <div className={s.desk} aria-hidden="true">
        <div className={s.topRow}>
          <section className={s.panel} data-focus={step.focus === "check" ? "" : undefined} data-kind="iso">
            <PanelHead id="iso" title="Execution path" meta="POST /v1/refunds · lumen" />
            <IsoPath t={t} />
          </section>
          <section className={s.panel} data-focus={step.focus === "check" || undefined}>
            <PanelHead id="check" title="Verification" meta={<CheckMeta t={t} />} />
            <Checklist t={t} />
          </section>
        </div>
        <div className={s.grid}>
          <section className={`${s.panel} ${s.gEditor}`} data-focus={step.focus === "editor" || undefined}>
            <PanelHead id="editor" title="Editor" meta={editorMeta(t)} />
            <EditorPanel t={t} />
          </section>
          <section className={`${s.panel} ${s.gTerm}`} data-focus={step.focus === "term" || undefined}>
            <PanelHead id="term" title="Terminal" meta="zsh · local" />
            <TermPanel t={t} />
          </section>
          <section className={`${s.panel} ${s.gEvents}`} data-focus={step.focus === "events" || undefined}>
            <PanelHead id="events" title="Events and webhooks" meta="outbox → queue → worker" />
            <EventsPanel t={t} />
          </section>
          <section className={`${s.panel} ${s.gPg}`} data-focus={step.focus === "pg" || undefined}>
            <PanelHead id="pg" title="Postgres" meta="lumen_dev" />
            <PgPanel t={t} />
          </section>
          <section className={`${s.panel} ${s.gLogs}`}>
            <PanelHead id="logs" title="Logs" meta="structured · newest last" />
            <LogsPanel t={t} />
          </section>
        </div>
        <Comet t={t} anchors={anchors} />
      </div>

      {/* Phones: a guided vertical sequence */}
      <ol className={s.guide} aria-label="Steps of the refund request">
        <span className={s.rail} aria-hidden="true">
          <i style={{ transform: `translateY(${tl.i * 52 + 22}px)` }} />
        </span>
        {BSTEPS.map((x, k) => (
          <li key={x.id} data-on={k === tl.i || undefined} data-done={k < tl.i || undefined}>
            <button type="button" className={s.gBtn} onClick={() => tl.go(k)} aria-current={k === tl.i ? "step" : undefined}>
              <span className={s.gN}>{String(k + 1).padStart(2, "0")}</span>
              <span className={s.gL}>{x.label}</span>
              <span className={s.gNote}>{x.note}</span>
            </button>
            {k === tl.i ? (
              <div className={s.gCard} aria-hidden="true">
                <GuideCard t={t} />
              </div>
            ) : null}
          </li>
        ))}
      </ol>

      <div className={s.foot}>
        <Transport label="Back-end trace" i={tl.i} n={BSTEPS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={step.label} />
        <Synthetic>Illustrative trace · fictional service, identifiers and timings · not a live system</Synthetic>
      </div>
    </figure>
  );
}

/* ---- Panel chrome ------------------------------------------------------------ */

function PanelHead({ id, title, meta }: { id: PanelId | "iso"; title: string; meta?: ReactNode }) {
  return (
    <header className={s.ph}>
      <span className={s.anchor} data-anchor={id} />
      <b>{title}</b>
      {meta ? <span className={s.pm}>{meta}</span> : null}
    </header>
  );
}

function editorMeta(t: T) {
  if (t.i === B.migrate) return "db/migrations/0042_refund_reason.sql";
  if (t.i === B.tests) return "test/refunds.test.ts";
  if (t.i === 0 && t.p < 0.6) return "⌘P";
  return "src/api/refunds/route.ts";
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
    lines = p >= 0.6 ? still(ROUTE_0) : [];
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
    { k: "route.ts", on: i !== B.migrate && i !== B.tests, show: i > 0 || p >= 0.6 },
    { k: "0042_refund_reason.sql", on: i === B.migrate, show: i >= B.migrate },
    { k: "refunds.test.ts", on: i === B.tests, show: i >= B.tests },
  ];
  const authCard = i === B.auth && p >= 0.3;
  return (
    <div className={s.editor} data-compact={compact || undefined}>
      <div className={s.tabs}>
        {tabs.filter((x) => x.show).map((x) => (
          <span key={x.k} data-on={x.on || undefined}>
            {x.k}
          </span>
        ))}
      </div>
      <div className={s.codeWrap}>
        <div className={s.follow} style={{ ["--cl" as string]: cur, ["--n" as string]: lines.length }}>
          <CodeLines lines={lines} lang={lang} caretLine={i === B.open && p < 0.6 ? -1 : cur} />
          {authCard ? (
            <div className={s.hover} style={{ top: 10 + 11 * 20 + 2, opacity: span(p, 0.3, 0.4) }}>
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
        {i === B.open && p < 0.66 ? <Palette p={p} /> : null}
      </div>
    </div>
  );
}

function Palette({ p }: { p: number }) {
  const query = "refunds route";
  const n = Math.round(span(p, 0.1, 0.38) * query.length);
  const results = [
    ["route.ts", "src/api/refunds"],
    ["refunds.test.ts", "test"],
    ["refund.ts", "src/domain"],
  ];
  return (
    <div className={s.palette} style={{ opacity: span(p, 0.02, 0.08) * (1 - span(p, 0.6, 0.66)), transform: `translate(-50%, ${(1 - span(p, 0.02, 0.1)) * -6}px)` }}>
      <div className={s.palIn}>
        <span className={s.palK}>⌘P</span>
        <span>
          {query.slice(0, n)}
          <span className={s.palCaret} />
        </span>
      </div>
      {n > 3
        ? results.map(([f, d], k) => (
            <div key={f} className={s.palRow} data-on={k === 0 || undefined} data-press={(k === 0 && p >= 0.52) || undefined}>
              <b>{f}</b>
              <span>{d}</span>
            </div>
          ))
        : null}
    </div>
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
  if (i === B.open || (i === B.write && out.length === 0)) out.push({ text: "$ ", kind: "cmd" });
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
        <div className={s.qIn}>
          {log.length === 0 ? <div className={s.qEmpty}>No statements yet</div> : null}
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
            <div key={r.id} className={s.tr} style={{ transform: `translateY(${inserted ? 0 : -24}px)` }}>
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
      <div className={s.dvHead}>
        <span>Deliveries</span>
        <span className={s.mono}>POST lumen-ops.example/hooks/refunds</span>
      </div>
      <div className={s.dv} data-on={a1 || undefined}>
        <span className={s.dvN}>1</span>
        <span className={s.dvBar}>
          <i style={{ transform: `scaleX(${wh ? span(p, 0.02, 0.3) : a1done ? 1 : 0})` }} data-s={a1done ? "err" : undefined} />
        </span>
        <span className={s.dvRes} data-s={a1done ? "err" : undefined}>
          {a1done ? "503 · 312 ms" : a1 ? "sending" : relayed ? "queued" : ""}
        </span>
      </div>
      <div className={s.dvBack} data-on={a1done || undefined}>
        <span>backoff</span>
        <span className={s.dvBar}>
          <i style={{ transform: `scaleX(${back})` }} />
        </span>
        <span className={s.mono}>{a1done && !a2 ? `retry in ${(2 * (1 - back)).toFixed(1)} s` : a1done ? "2 s" : ""}</span>
      </div>
      <div className={s.dv} data-on={a2 || undefined}>
        <span className={s.dvN}>2</span>
        <span className={s.dvBar}>
          <i style={{ transform: `scaleX(${wh ? span(p, 0.7, 0.86) : a2done ? 1 : 0})` }} data-s={a2done ? "ok" : undefined} />
        </span>
        <span className={s.dvRes} data-s={a2done ? "ok" : undefined}>
          {a2done ? "200 · 84 ms" : a2 ? "sending" : ""}
        </span>
      </div>
      <div className={s.sig} data-on={a2done || undefined}>
        x-signature: t=1797336273,v1=5e0c…a91f · receiver verified
      </div>
    </div>
  );
}

/* ---- Logs ------------------------------------------------------------------------ */

function visibleLogs(t: T) {
  return LOGS.filter((x) => at(t, x.b, x.at));
}

function LogsPanel({ t }: { t: T }) {
  const logs = visibleLogs(t);
  return (
    <div className={s.logs}>
      <div className={s.logIn}>
        {logs.map((x) => (
          <LogLine key={x.t + x.msg} x={x} fresh={now(t, x.b) && t.p < x.at + 0.16} />
        ))}
      </div>
    </div>
  );
}

function LogLine({ x, fresh }: { x: (typeof LOGS)[number]; fresh?: boolean }) {
  return (
    <div className={s.log} data-lvl={x.lvl} data-fresh={fresh || undefined}>
      <span className={s.lt}>{x.t.slice(6)}</span>
      <span className={s.lv}>{x.lvl}</span>
      <span className={s.lm}>{x.msg}</span>
      <span className={s.lk}>{x.kv}</span>
    </div>
  );
}

/* ---- Verification ---------------------------------------------------------------- */

function CheckMeta({ t }: { t: T }) {
  const n = CHECKS.filter((c) => at(t, c.b, c.at)).length;
  const verified = at(t, "verify", 0.5);
  return (
    <span className={s.vMeta} data-ok={verified || undefined}>
      {verified ? "Verified · trc_5d0e9a7b" : `${n} of ${CHECKS.length}`}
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
            <span className={s.ckI}>{ok ? <Tick /> : null}</span>
            <span className={s.ckK}>{c.k}</span>
            <span className={s.ckV}>{c.v}</span>
          </div>
        );
      })}
      <div className={s.seal} style={{ opacity: now(t, "verify") ? span(t.p, 0.45, 0.6) : verified ? 1 : 0 }}>
        <Tick /> Operation verified · 11 spans · 201 in 17 ms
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

/* ---- The execution path, in isometric ----------------------------------------- */

type Pt = [number, number];
const CC = Math.cos(Math.PI / 6);
const iso = (x: number, y: number, z = 0): Pt => [(x - y) * CC, (x + y) * 0.5 - z];
const pts = (l: Pt[]) => l.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
function box(g: Pt, a: number, b: number, h: number, z0 = 0) {
  const P = (x: number, y: number, z: number): Pt => {
    const o = iso(x, y, z + z0);
    return [g[0] + o[0], g[1] + o[1]];
  };
  const A = a / 2;
  const Bb = b / 2;
  return {
    top: [P(-A, -Bb, h), P(A, -Bb, h), P(A, Bb, h), P(-A, Bb, h)],
    right: [P(A, -Bb, 0), P(A, Bb, 0), P(A, Bb, h), P(A, -Bb, h)],
    left: [P(-A, Bb, 0), P(A, Bb, 0), P(A, Bb, h), P(-A, Bb, h)],
    P,
  };
}

type NodeK = "slab" | "box" | "db" | "queue" | "cube";
const NODES: { id: string; label: string; sub: string; done: string; x: number; y: number; k: NodeK }[] = [
  { id: "client", label: "Client", sub: "http", done: "201 · 17 ms", x: 46, y: 96, k: "slab" },
  { id: "api", label: "API", sub: "route.ts", done: "route.ts", x: 150, y: 96, k: "box" },
  { id: "auth", label: "Auth", sub: "requireScope", done: "4.1 ms", x: 254, y: 96, k: "box" },
  { id: "pg", label: "Postgres", sub: "refunds", done: "6 statements", x: 366, y: 118, k: "db" },
  { id: "outbox", label: "Outbox", sub: "same commit", done: "evt_9H4TQ", x: 472, y: 162, k: "box" },
  { id: "queue", label: "Queue", sub: "refunds.events", done: "partition 2", x: 582, y: 162, k: "queue" },
  { id: "worker", label: "Worker", sub: "deliver()", done: "attempt 2", x: 690, y: 162, k: "box" },
  { id: "hook", label: "Merchant", sub: "webhook", done: "200 · 84 ms", x: 790, y: 104, k: "cube" },
];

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

function IsoPath({ t }: { t: T }) {
  const st = nodeStates(t);
  const lt = light(t);
  const lit = (a: number, b: number) => st[a] === "done" && (st[b] === "done" || st[b] === "active");
  const pos = lt ? alongNodes(lt.path, lt.k) : null;
  const trail = lt ? [0.16, 0.12, 0.08, 0.04, 0].map((d) => alongNodes(lt.path, Math.max(0, lt.k - d))) : [];
  const migrating = t.i === B.migrate;
  return (
    <div className={s.iso}>
      <svg viewBox="0 0 860 222" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="be-glow">
            <stop offset="0" stopColor="#8fa8ff" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#2f5bff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#2f5bff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="be-glow-err">
            <stop offset="0" stopColor="#ff8a70" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#e2492b" stopOpacity="0.35" />
            <stop offset="1" stopColor="#e2492b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="be-glow-ok">
            <stop offset="0" stopColor="#7fe0b2" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#22a36a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#22a36a" stopOpacity="0" />
          </radialGradient>
        </defs>
        {NODES.slice(1).map((n, k) => {
          const a = NODES[k];
          const async = k >= 3;
          return <line key={n.id} x1={a.x} y1={a.y} x2={n.x} y2={n.y} className={s.edge} data-async={async || undefined} data-lit={lit(k, k + 1) || undefined} />;
        })}
        {NODES.map((n, k) => (
          <IsoNode key={n.id} n={n} s={st[k]} pulse={(migrating && k === 3) || (t.i === B.row && k === 3)} />
        ))}
        {lt && pos ? (
          <g>
            <polyline points={pts(trail)} className={s.trail} data-tone={lt.tone} />
            <circle cx={pos[0]} cy={pos[1]} r="24" fill={`url(#be-glow${lt.tone === "err" ? "-err" : lt.tone === "ok" ? "-ok" : ""})`} />
            <circle cx={pos[0]} cy={pos[1]} r="4" className={s.dot} />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

function IsoNode({ n, s: state, pulse }: { n: (typeof NODES)[number]; s: NS; pulse: boolean }) {
  const g: Pt = [n.x, n.y];
  const faces: { top: Pt[]; right: Pt[]; left: Pt[] }[] = [];
  let foot = 16;
  if (n.k === "slab") {
    faces.push(box(g, 40, 28, 7));
    faces.push(box(g, 22, 3, 18, 7));
    foot = 17;
  } else if (n.k === "box") faces.push(box(g, 28, 28, 24));
  else if (n.k === "db") {
    [0, 11, 22].forEach((z) => faces.push(box(g, 36, 36, 8, z)));
    foot = 18;
  } else if (n.k === "queue") {
    faces.push(box(g, 62, 22, 12));
    foot = 21;
  } else faces.push(box(g, 30, 30, 30));
  const yLab = n.y + foot + 16;
  return (
    <g className={s.node} data-s={state} data-k={n.k} data-pulse={pulse || undefined}>
      <ellipse cx={n.x} cy={n.y + 2} rx="34" ry="17" className={s.halo} />
      {faces.map((f, k) => (
        <g key={k}>
          <polygon points={pts(f.left)} className={s.fl} />
          <polygon points={pts(f.right)} className={s.fr} />
          <polygon points={pts(f.top)} className={s.ft} />
        </g>
      ))}
      {n.k === "queue"
        ? [-15, 0, 15].map((x) => {
            const b = box(g, 62, 22, 12);
            return <line key={x} x1={b.P(x, -11, 12)[0]} y1={b.P(x, -11, 12)[1]} x2={b.P(x, 11, 12)[0]} y2={b.P(x, 11, 12)[1]} className={s.seg} />;
          })
        : null}
      <text x={n.x} y={yLab} className={s.nl}>
        {n.label}
      </text>
      <text x={n.x} y={yLab + 15} className={s.ns}>
        {state === "done" ? n.done : state === "err" ? "503 · retrying" : n.sub}
      </text>
    </g>
  );
}

/* ---- The light between panels ---------------------------------------------------- */

type Anchors = Partial<Record<PanelId, Pt>> & { w?: number; h?: number };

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
        next[n.dataset.anchor as PanelId] = [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2];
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
  const prev = t.i > 0 ? BSTEPS[t.i - 1].focus : null;
  const cur = BSTEPS[t.i].focus;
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
      <circle cx={head[0]} cy={head[1]} r="30" fill="url(#be-glow)" />
      <circle cx={head[0]} cy={head[1]} r="4" className={s.dot} />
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
      <div className={s.gLog}>{last ? <LogLine x={last} /> : <span className={s.qEmpty}>No log lines yet</span>}</div>
    </>
  );
}
