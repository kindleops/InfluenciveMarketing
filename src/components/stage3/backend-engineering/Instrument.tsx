"use client";

import { memo, useEffect, useRef, useState } from "react";
import {
  FILES,
  INITIAL_STORE,
  PRESETS,
  SUITE,
  computeRun,
  BACKOFF_S,
  activeSpan,
  asTest,
  assertions,
  axisPos,
  clock,
  fmtSim,
  fmtWait,
  shortId,
  validate,
  type FileId,
  type PresetId,
  type Run,
  type Span,
} from "./model";
import { FLAGS } from "./engine";
import { hl } from "./highlight";
import { prefersReducedMotion, setText, useEngine, useFrame, useShown, useStepT, useTrace } from "./TraceProvider";
import s from "./instrument.module.css";

/* ---- shared helpers -------------------------------------------------------- */

const ms = (v: number) => `${v.toFixed(1)} ms`;

/**
 * Span bars fill as the clock passes them. The server render (and the first
 * paint) uses the CSS var --t, set once on the list; after that each frame
 * writes the transform of only the bars whose fill actually changed.
 */
const fillAt = new WeakMap<Element, number>();
const fillLists = new WeakMap<HTMLElement, HTMLCollectionOf<HTMLElement>>();
function paintFills(root: HTMLElement | null, t: number) {
  if (!root) return;
  let list = fillLists.get(root);
  if (!list) fillLists.set(root, (list = root.getElementsByClassName(s.fill) as HTMLCollectionOf<HTMLElement>));
  for (const el of list) {
    const start = Number(el.dataset.s);
    const dur = Number(el.dataset.d);
    const k = Math.round(Math.min(1, Math.max(0, dur > 0 ? (t - start) / dur : 1)) * 1000) / 1000;
    if (fillAt.get(el) === k) continue;
    fillAt.set(el, k);
    el.style.transform = `scaleX(${k})`;
  }
}
const statusTone = (code: number) => (code >= 400 ? s.bad : s.good);

function Panel({ title, meta, className, children, id, ref }: { title: string; meta?: React.ReactNode; className?: string; children: React.ReactNode; id?: string; ref?: React.Ref<HTMLElement> }) {
  return (
    <section ref={ref} className={`${s.panel} ${className ?? ""}`} aria-labelledby={id}>
      <header className={s.ph}>
        <h3 className={s.pt} id={id}>
          {title}
        </h3>
        {meta && <div className={s.pm}>{meta}</div>}
      </header>
      {children}
    </section>
  );
}

/* ---- the moments each panel changes at (see useStepT) ---------------------- */

const spanEdges = (run: Run) => run.spans.flatMap((sp) => [sp.start, sp.start + sp.dur]);
const failMids = (run: Run) => run.spans.filter((sp) => sp.error || sp.status === "fail").map((sp) => sp.start + sp.dur * 0.5);
const lineMarks = (run: Run) =>
  run.spans.flatMap((x) => {
    const n = x.lines?.length ?? 0;
    return Array.from({ length: n }, (_, i) => x.start + (x.dur * i) / n);
  });
const attemptEnds = (run: Run) => run.attempts.map((a) => a.start + a.dur);

const M_WATERFALL = (run: Run) => [...spanEdges(run), ...failMids(run), run.respondAt];
const M_SPANLIST = (run: Run) => [...spanEdges(run), ...run.sql.map((q) => q.at), ...run.logs.map((l) => l.at)];
const M_SOURCE = (run: Run) => [...spanEdges(run), ...failMids(run), ...lineMarks(run)];
const M_EXCHANGE = (run: Run) => [run.respondAt];
const M_DATABASE = (run: Run) => [...run.sql.map((q) => q.at), run.insert?.at ?? Infinity, ...attemptEnds(run), run.spans.find((x) => x.id === "outbox")?.start ?? Infinity];
const M_LOGS = (run: Run) => run.logs.map((l) => l.at);
const M_DELIVERIES = attemptEnds;
const M_VERIFY = (run: Run) => assertions(run).map((c) => c.at);

/* ---- command line ----------------------------------------------------------- */

const CHOICES: { id: PresetId; label: string; says: string }[] = [
  { id: "valid", label: "Valid request", says: "201, row written, webhook sent" },
  { id: "badPayload", label: "Bad payload", says: "stopped at validation" },
  { id: "noAuth", label: "Missing auth", says: "stopped before any handler code" },
  { id: "receiverDown", label: "Webhook down", says: "retried with backoff" },
];

function CommandLine() {
  const e = useEngine();
  const preset = useTrace((x) => x.preset);
  const playing = useTrace((x) => x.playing);
  const auto = useTrace((x) => x.auto);
  const history = useTrace((x) => x.history);
  const canReplay = useTrace((x) => x.canReplay);
  const run = useTrace((x) => x.run);
  const responded = useTrace((x) => x.t >= x.run.respondAt);
  const interacted = useTrace((x) => x.interacted);
  const group = useRef<HTMLDivElement>(null);
  // One concise announcement, only for runs the visitor started; the page's own
  // cycling through scenarios stays silent.
  const announce = interacted && !auto && responded ? `${run.label}: ${run.status} ${run.statusText} after ${ms(run.respondAt)}` : "";

  const pick = (id: PresetId) => e.choose(id, prefersReducedMotion());
  const onKey = (ev: React.KeyboardEvent) => {
    const i = CHOICES.findIndex((c) => c.id === preset);
    let n = -1;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") n = (Math.max(0, i) + 1) % CHOICES.length;
    if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") n = (Math.max(0, i) - 1 + CHOICES.length) % CHOICES.length;
    if (n >= 0) {
      ev.preventDefault();
      pick(CHOICES[n].id);
      group.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[n]?.focus();
    }
  };

  return (
    <div className={s.command}>
      <ol className={s.history} aria-label="Earlier requests">
        {history.slice(-3).map((h) => (
          <li key={h.requestId}>
            <span className={s.prompt} aria-hidden="true">
              $
            </span>
            <span className={s.hCmd}>send {h.flag}</span>
            <span className={`${s.hStatus} ${statusTone(h.status)}`}>{h.status}</span>
            <span className={s.hMs}>{ms(h.ms)}</span>
            <span className={s.hId}>{h.requestId}</span>
          </li>
        ))}
      </ol>
      <div className={s.cmdRow}>
        <p className={s.cmdText}>
          <span className={s.prompt} aria-hidden="true">
            $
          </span>{" "}
          send <span className={s.cmdPath}>POST /v1/service-requests</span>{" "}
          <span className={s.cmdFlag}>{preset === "custom" ? "--body edited" : FLAGS[preset]}</span>
          <span className={`${s.cmdResult} ${responded ? statusTone(run.status) : s.pending}`}>
            {responded ? `${run.status} ${run.statusText}` : "in flight"}
          </span>
        </p>
        <div className={s.cmdCtl}>
          {canReplay && (
            <button type="button" className={s.ghost} onClick={() => e.choose("duplicate", prefersReducedMotion())}>
              Send again, same key
            </button>
          )}
          <button type="button" className={s.play} onClick={() => e.toggle()} aria-label={playing ? "Pause the simulation" : "Play the simulation"}>
            <span className={playing ? s.icoPause : s.icoPlay} aria-hidden="true" />
            {playing ? "Pause" : "Play"}
          </button>
        </div>
      </div>
      <div className={s.choices} role="radiogroup" aria-label="Scenario: choosing one sends the request now" ref={group} onKeyDown={onKey}>
        {CHOICES.map((c) => {
          const on = preset === c.id;
          const none = !CHOICES.some((x) => x.id === preset);
          return (
            <button key={c.id} type="button" role="radio" aria-checked={on} tabIndex={on || (none && c.id === "valid") ? 0 : -1} className={`${s.choice} ${on ? s.on : ""}`} onClick={() => pick(c.id)}>
              <span className={s.cFlag}>{FLAGS[c.id]}</span>
              <span className={s.cLabel}>{c.label}</span>
              <span className={s.cSays}>{c.says}</span>
            </button>
          );
        })}
      </div>
      <p className={s.vh} role="status">
        {announce}
      </p>
      <p className={s.autoNote}>{auto ? "Running each scenario in turn. Choose one to take over." : "Simulated · example data · nothing leaves this page"}</p>
    </div>
  );
}

/* ---- trace waterfall --------------------------------------------------------- */

/** A valid run, to name the spans a stopped request never reached. */
const REFERENCE = computeRun(PRESETS[0].inputs, INITIAL_STORE);

function spanClass(sp: Span) {
  return `${s.bar} ${sp.status === "fail" ? s.barFail : sp.status === "replay" ? s.barReplay : ""} ${sp.async ? s.barAsync : ""}`;
}

function Waterfall() {
  const e = useEngine();
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const t = useStepT(M_WATERFALL, on);
  const shown = run.spans.filter((sp) => sp.start <= t);
  const active = activeSpan(run, t);
  const wf = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [t0] = useState(() => e.t);

  useFrame((x) => {
    const p = axisPos(x.run, x.t) * 100;
    paintFills(wf.current, x.t);
    if (head.current) head.current.style.left = `${p}%`;
    setText(label.current, fmtSim(x.t));
  }, on);

  // Axis ticks inside each window.
  const ticks: { pos: number; text: string }[] = [];
  run.windows.forEach((w, wi) => {
    if (wi === 0) for (let v = 0; v <= w.to - (run.windows.length > 1 ? 5 : 0); v += 10) ticks.push({ pos: axisPos(run, v), text: `${v}` });
  });
  const breaks = run.windows.slice(1).map((w, i) => ({ pos: (axisPos(run, run.windows[i].to) + axisPos(run, w.from)) / 2, text: `+${fmtWait(BACKOFF_S[i])}` }));

  const seekTo = (sp: Span) => e.seek(sp.start + sp.dur * 0.98);
  const onAxis = (ev: React.MouseEvent<HTMLDivElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const k = (ev.clientX - r.left) / r.width;
    // invert axisPos by search
    let lo = 0;
    let hi = run.end;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (axisPos(run, mid) < k) lo = mid;
      else hi = mid;
    }
    e.seek(lo);
  };
  const onKey = (ev: React.KeyboardEvent) => {
    const marks = [...new Set(run.spans.flatMap((sp) => [sp.start, sp.start + sp.dur]))].sort((a, b) => a - b);
    if (ev.key === "ArrowRight") {
      ev.preventDefault();
      e.seek(marks.find((m) => m > e.t + 0.05) ?? run.end);
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      e.seek([...marks].reverse().find((m) => m < e.t - 0.05) ?? 0);
    }
  };

  return (
    <Panel
      ref={panel}
      title="Trace"
      id="be-trace"
      className={s.trace}
      meta={
        <>
          <span className={s.mono}>{run.requestId}</span>
          <span>{run.spans.length} spans</span>
          {t >= run.end && <span className={s.mono}>run total {fmtSim(run.end)}</span>}
          <span className={s.mono}>
            traceparent 00-{run.request.headers.find((h) => h[0] === "traceparent")?.[1].slice(3, 11)}…
          </span>
        </>
      }
    >
      <div className={s.wf} onKeyDown={onKey} ref={wf} style={{ ["--t" as string]: t0 }}>
        <div className={s.wfHead} aria-hidden="true">
          <span className={s.wfName}>Span</span>
          <div className={s.axis} onClick={onAxis}>
            {ticks.map((k) => (
              <span key={k.text} className={s.tick} style={{ left: `${k.pos * 100}%` }}>
                {k.text}
                {k.text === "60" || (run.windows.length > 1 && k.text === "50") ? " ms" : ""}
              </span>
            ))}
            {breaks.map((b) => (
              <span key={b.text} className={s.brk} style={{ left: `${b.pos * 100}%` }}>
                {b.text}
              </span>
            ))}
          </div>
        </div>
        <div className={s.wfBody}>
          <ol className={s.rows} aria-label="Spans in this request">
            {shown.map((sp) => {
              const L = axisPos(run, sp.start) * 100;
              const W = Math.max(0.35, (axisPos(run, sp.start + sp.dur) - axisPos(run, sp.start)) * 100);
              const running = sp === active && t < sp.start + sp.dur;
              return (
                <li key={sp.id} className={`${s.row} ${sp === active ? s.rowOn : ""}`}>
                  <button type="button" className={s.rowBtn} onClick={() => seekTo(sp)} aria-label={`${sp.name}, ${ms(sp.dur)}, ${sp.status === "fail" ? "failed" : "ok"}. Inspect.`}>
                    <span className={s.wfName} style={{ paddingLeft: `${sp.depth * 16}px` }}>
                      {sp.async && <span className={s.asyncMark}>after response</span>}
                      {sp.name}
                    </span>
                    <span className={s.lane}>
                      <span className={spanClass(sp)} style={{ left: `${L}%`, width: `${W}%`, ["--s" as string]: sp.start, ["--d" as string]: sp.dur }}>
                        <span className={`${s.fill} ${running ? s.fillRun : ""}`} data-s={sp.start} data-d={sp.dur} />
                      </span>
                      {sp.status === "fail" && <span className={s.cutGlyph} style={{ left: `calc(${L + W}% + 2px)` }} aria-hidden="true" />}
                      <span className={`${s.dur} ${sp.status === "fail" ? s.bad : ""}`} style={{ left: `calc(${L + W}% + ${sp.status === "fail" ? 20 : 8}px)` }}>
                        {ms(sp.dur)}
                        {sp.error && t >= sp.start + sp.dur * 0.5 ? <span className={s.durErr}> {sp.error.text}</span> : null}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
            {!run.insert &&
              t >= run.respondAt &&
              REFERENCE.spans
                .filter((r) => !run.spans.some((x) => x.id === r.id) && !r.id.startsWith("respond"))
                .map((r) => (
                  <li key={`ghost-${r.id}`} className={s.ghostRow}>
                    <span className={s.wfName} style={{ paddingLeft: `${r.depth * 16}px` }}>
                      {r.name}
                    </span>
                    <span className={s.ghostNote}>not reached</span>
                  </li>
                ))}
          </ol>
          <div className={s.wfOverlay} aria-hidden="true">
            <span className={s.respMark} style={{ left: `${axisPos(run, run.respondAt) * 100}%` }} data-on={t >= run.respondAt ? "1" : "0"}>
              <span>
                {run.status} sent · {ms(run.respondAt)}
              </span>
            </span>
            {breaks.map((b) => (
              <span key={b.text} className={s.brkLine} style={{ left: `${b.pos * 100}%` }} />
            ))}
            <div className={s.head} ref={head}>
              <span ref={label} className={s.headLabel} />
            </div>
          </div>
        </div>
        <p className={s.wfHint}>Select a span, or click the axis, to stop the clock there. Arrow keys step between span edges.</p>
      </div>
    </Panel>
  );
}

/* ---- phone: spans as an expanding list ----------------------------------------- */

function SpanList() {
  const e = useEngine();
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const t = useStepT(M_SPANLIST, on);
  const list = useRef<HTMLOListElement>(null);
  const [t0] = useState(() => e.t);
  useFrame((x) => paintFills(list.current, x.t), on);
  const [open, setOpen] = useState<string | null>(null);
  const active = activeSpan(run, t);
  const shown = run.spans.filter((sp) => sp.start <= t);
  const expanded = open ?? (t < run.end ? active.id : null);
  return (
    <Panel ref={panel} title="Trace" id="be-trace-m" className={s.spanList} meta={<span className={s.mono}>{run.requestId}</span>}>
      <ol className={s.sl} ref={list} style={{ ["--t" as string]: t0 }}>
        {shown.map((sp) => {
          const isOpen = expanded === sp.id;
          const src = sp.file ? FILES[sp.file].code.split("\n") : [];
          const sql = run.sql.filter((q) => q.span === sp.id && q.at <= t);
          const logs = run.logs.filter((l) => l.span === sp.id && l.at <= t);
          return (
            <li key={sp.id} className={`${s.sli} ${sp === active ? s.rowOn : ""}`}>
              <button
                type="button"
                className={s.slBtn}
                aria-expanded={isOpen}
                onClick={() => {
                  setOpen(isOpen ? "" : sp.id);
                  e.seek(sp.start + sp.dur * 0.98);
                }}
              >
                <span className={s.slName} style={{ paddingLeft: `${sp.depth * 12}px` }}>
                  {sp.name}
                </span>
                <span className={`${s.slDur} ${sp.status === "fail" ? s.bad : ""}`}>{ms(sp.dur)}</span>
                <span className={s.slTrack}>
                  <span className={spanClass(sp)} style={{ left: `${axisPos(run, sp.start) * 100}%`, width: `${Math.max(1.2, (axisPos(run, sp.start + sp.dur) - axisPos(run, sp.start)) * 100)}%`, ["--s" as string]: sp.start, ["--d" as string]: sp.dur }}>
                    <span className={s.fill} data-s={sp.start} data-d={sp.dur} />
                  </span>
                </span>
              </button>
              {isOpen && (
                <div className={s.slMore}>
                  <p className={s.slNote}>{sp.note}</p>
                  {sp.error && <p className={s.diag}>{sp.error.text}</p>}
                  {sp.file && sp.lines && (
                    <pre className={s.slCode} tabIndex={0}>
                      <span className={s.slFile}>{FILES[sp.file].name}</span>
                      {sp.lines.map((n) => {
                        const raw = src[n - 1] ?? "";
                        const base = Math.min(...sp.lines!.map((m) => src[m - 1] ?? "").filter((l) => l.trim()).map((l) => l.search(/\S/)));
                        const indent = Math.max(0, raw.search(/\S|$/) - base);
                        return (
                          <span key={n} className={`${s.slLine} ${s.slSrc} ${sp.error?.line === n ? s.lineFail : ""}`}>
                            <span className={s.ln}>{n}</span>
                            <span style={indent ? { paddingLeft: `${indent}ch` } : undefined}>{hl(raw.trim(), "ts")}</span>
                          </span>
                        );
                      })}
                    </pre>
                  )}
                  {sql.map((q, i) => (
                    <pre key={i} className={`${s.slSql} ${q.tone === "fail" ? s.bad : ""}`} tabIndex={0}>
                      {q.text.split("\n").map((l, j) => (
                        <span key={j} className={s.slLine}>
                          {hl(l, "sql")}
                        </span>
                      ))}
                    </pre>
                  ))}
                  {logs.map((l, i) => (
                    <p key={i} className={`${s.slLog} ${l.level !== "INFO" ? s.bad : ""}`}>
                      {l.level} {l.scope} {l.msg}
                    </p>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

/* ---- call stack ----------------------------------------------------------------
 * The source, read as a debugger's call stack rather than an editor: one frame
 * per span that ran code, nested as the trace nests them, each showing only the
 * lines that executed, with their timings, the line running now and the line
 * that failed. (The homepage's back-end section shows the same kind of service
 * as a file tree and an open file; this page shows where the request went.)
 */

const lineCache = new Map<FileId, string[]>();
const linesOf = (f: FileId) => lineCache.get(f) ?? lineCache.set(f, FILES[f].code.split("\n")).get(f)!;

/** One executed line; memoised so a step of the clock re-renders only the lines that changed. */
const StackLine = memo(function StackLine({ file, n, indent, cur, timing, fail }: { file: FileId; n: number; indent: number; cur: boolean; timing?: string; fail?: string }) {
  return (
    <span className={`${s.cl} ${s.ran} ${cur ? s.cur : ""} ${fail ? s.lineFail : ""}`}>
      <span className={s.cln} data-n={n} aria-hidden="true" />
      <span className={s.clt} style={indent ? { paddingLeft: `${indent}ch` } : undefined}>
        {hl(linesOf(file)[n - 1]?.trim() ?? "", "ts")}
      </span>
      {timing ? <span className={s.timing}>{timing}</span> : null}
      {fail && <span className={s.diagInline}>{fail}</span>}
    </span>
  );
});

function Stack() {
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const t = useStepT(M_SOURCE, on);
  const frames = run.spans.filter((x) => x.file && x.lines?.length && x.start <= t);
  const scroller = useAutoscroll(frames.length + run.requestId);
  const top = frames[frames.length - 1];
  const files = [...new Set(frames.map((x) => x.file!))];
  return (
    <Panel
      ref={panel}
      title="Call stack"
      id="be-source"
      className={s.source}
      meta={
        <>
          <span>{frames.length} {frames.length === 1 ? "frame" : "frames"} with code</span>
          {top && <span className={s.mono}>now in {FILES[top.file!].name}</span>}
        </>
      }
    >
      <p className={s.stack} aria-label="Files this request has run through">
        {files.map((f, i) => (
          <span key={f} className={top?.file === f ? s.stackOn : undefined}>
            {i > 0 && <span className={s.stackSep}>→</span>}
            {FILES[f].name}
          </span>
        ))}
      </p>
      <div className={s.frames} ref={scroller} role="group" tabIndex={0} aria-label="Code each span ran, in order; the lines that executed only">
        {frames.length === 0 && <p className={s.dim}>The edge has not handed the request to any code yet.</p>}
        {frames.map((sp) => {
          // A frame shows its own lines: where it was entered, then whatever
          // its child spans (the statements inside a transaction) did not run.
          const inner = new Set(run.spans.filter((c) => c.depth === sp.depth + 1 && c.file === sp.file && c.start >= sp.start && c.start < sp.start + sp.dur).flatMap((c) => c.lines ?? []));
          const own = sp.lines!.filter((l, i) => i === 0 || !inner.has(l));
          const n = sp.lines!.length;
          const running = t >= sp.start && t < sp.start + sp.dur;
          const done = sp.lines!.filter((l, i) => own.includes(l) && t >= sp.start + (sp.dur * i) / n);
          const cur = running ? sp.lines![Math.min(n - 1, Math.floor(((t - sp.start) / sp.dur) * n))] : -1;
          const failed = sp.error && t >= sp.start + sp.dur * 0.5 ? sp.error : undefined;
          const src = linesOf(sp.file!);
          const base = Math.min(...sp.lines!.map((m) => src[m - 1] ?? "").filter((l) => l.trim()).map((l) => l.search(/\S/)));
          return (
            <div key={sp.id} className={`${s.frame} ${running ? s.frameOn : ""} ${sp.status === "fail" ? s.frameFail : ""}`} style={{ marginLeft: `${Math.min(sp.depth, 2) * 14}px` }}>
              <p className={s.frameHead}>
                <span className={s.frameName}>{sp.name}</span>
                <span className={s.mono}>
                  {FILES[sp.file!].name}:{Math.min(...sp.lines!)}
                  {n > 1 ? `–${Math.max(...sp.lines!)}` : ""}
                </span>
                <span className={`${s.mono} ${s.frameMs}`}>{running ? "running" : ms(sp.dur)}</span>
              </p>
              <pre className={s.code}>
                <code>
                  {done.map((l) => {
                    const raw = src[l - 1] ?? "";
                    return <StackLine key={l} file={sp.file!} n={l} indent={Math.max(0, raw.search(/\S|$/) - base)} cur={l === cur} timing={sp.timing?.[l]} fail={failed?.line === l ? failed.text : undefined} />;
                  })}
                </code>
              </pre>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

/* ---- HTTP exchange ------------------------------------------------------------ */

function Exchange() {
  const e = useEngine();
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const body = useTrace((x) => x.body, on);
  const t = useStepT(M_EXCHANGE, on);
  const responded = t >= run.respondAt;
  const wait = useRef<HTMLSpanElement>(null);
  useFrame((x) => {
    setText(wait.current, `${Math.min(x.t, x.run.respondAt).toFixed(1)} ms`);
  }, on);
  const v = validate(body);
  const edited = body !== run.inputs.body;
  const hint = v.kind === "ok" ? "Schema v3 · valid" : v.kind === "malformed" ? `Not JSON · ${v.message}` : Object.entries(v.errors).map(([k, m]) => `${k}: ${m[0]}`).join(" · ");
  return (
    <Panel ref={panel} title="HTTP exchange" id="be-http" className={s.http} meta={<span className={s.mono}>HTTP/2 · TLS 1.3</span>}>
      <div className={s.req}>
        <p className={s.reqLine}>
          <span className={s.method}>POST</span> /v1/service-requests
        </p>
        <dl className={s.headers}>
          {run.request.headers.map(([k, val]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{k === "traceparent" ? `${val.slice(0, 22)}…` : val}</dd>
            </div>
          ))}
          {run.inputs.auth === "none" && (
            <div className={s.missing}>
              <dt>authorization</dt>
              <dd>not sent</dd>
            </div>
          )}
        </dl>
        <label className={s.bodyLabel} htmlFor="be-body">
          Request body <span>edit it, then send</span>
        </label>
        <textarea id="be-body" className={s.body} value={body} spellCheck={false} rows={6} onFocus={() => e.takeOver()} onChange={(ev) => e.setBody(ev.target.value)} />
        <div className={s.bodyBar}>
          <span className={`${s.hint} ${v.kind === "ok" ? s.good : s.bad}`}>{hint}</span>
          <button type="button" className={s.ghost} onClick={() => e.restoreBody()} disabled={!edited}>
            Undo edits
          </button>
          <button type="button" className={s.send} onClick={() => e.sendBody(prefersReducedMotion())}>
            Send
          </button>
        </div>
      </div>
      <div className={s.res}>
        {responded ? (
          <>
            <p className={`${s.resLine} ${statusTone(run.status)}`}>
              <span className={s.code3}>{run.status}</span> {run.statusText}
              <span className={s.resAt}>{ms(run.respondAt)}</span>
            </p>
            <dl className={s.headers}>
              {run.response.headers.map(([k, val]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
            </dl>
            <pre className={s.json}>
              {run.response.body.split("\n").map((l, i) => (
                <span key={i} className={s.jl}>
                  {hl(l, "json")}
                </span>
              ))}
            </pre>
          </>
        ) : (
          <p className={s.awaiting}>
            Awaiting response <span ref={wait} className={s.mono}>{Math.min(t, run.respondAt).toFixed(1)} ms</span>
          </p>
        )}
      </div>
    </Panel>
  );
}

/* ---- database ------------------------------------------------------------------ */

function useAutoscroll(dep: unknown) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [dep]);
  return ref;
}

function Database() {
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const rows = useTrace((x) => x.rows, on);
  const runIndex = useTrace((x) => x.store.runIndex, on);
  const t = useStepT(M_DATABASE, on);
  const sql = run.sql.filter((q) => q.at <= t);
  const statements = sql.filter((q) => !q.text.startsWith("--")).length;
  const scroller = useAutoscroll(sql.length + run.requestId);
  const fresh = run.insert && t >= run.insert.at ? run.insert.row : null;
  const table = (fresh ? [fresh, ...rows] : rows).slice(0, 5);
  const attemptsSeen = run.attempts.filter((a) => t >= a.start + a.dur);
  const delivered = attemptsSeen.find((a) => a.ok);
  const outboxVisible = run.outboxId && run.insert && t >= (run.spans.find((x) => x.id === "outbox")?.start ?? Infinity);
  return (
    <Panel ref={panel} title="Database" id="be-db" className={s.db} meta={<span className={s.mono}>postgres 16 · {statements} {statements === 1 ? "statement" : "statements"}</span>}>
      <div className={s.sql} ref={scroller} role="group" tabIndex={0} aria-label="SQL statements for this request">
        {sql.length === 0 && <p className={s.dim}>No statements yet.</p>}
        {sql.map((q, i) => (
          <div key={i} className={`${s.stmt} ${i === sql.length - 1 ? s.stmtOn : ""} ${q.tone === "fail" ? s.stmtFail : ""}`}>
            <pre>
              {q.text.split("\n").map((l, j) => (
                <span key={j} className={s.jl}>
                  {hl(l, "sql")}
                </span>
              ))}
            </pre>
            <span className={s.stmtMeta}>{q.meta}</span>
          </div>
        ))}
      </div>
      <div className={s.tableWrap}>
        <p className={s.tName}>
          service_requests <span>newest first</span>
        </p>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">id</th>
              <th scope="col">subject</th>
              <th scope="col">priority</th>
              <th scope="col">created_at</th>
            </tr>
          </thead>
          <tbody>
            {table.map((r) => (
              <tr key={r.id} className={fresh && r.id === fresh.id ? s.fresh : undefined}>
                <td className={s.mono}>{shortId(r.id)}</td>
                <td>{r.subject}</td>
                <td>{r.priority}</td>
                <td className={s.mono}>{r.created.slice(0, 8)}</td>
              </tr>
            ))}
            {/* Pad to five rows so the panel keeps its height when the new row lands. */}
            {Array.from({ length: Math.max(0, 5 - table.length) }, (_, i) => (
              <tr key={`pad-${i}`} aria-hidden="true">
                <td colSpan={4}>&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={s.tName}>
          outbox <span>this request</span>
        </p>
        {outboxVisible ? (
          <p className={s.outbox}>
            <span className={s.mono}>#{run.outboxId}</span> service_request.created · attempts <b className={attemptsSeen.length > 1 ? s.bad : undefined}>{attemptsSeen.length}</b> · delivered_at{" "}
            <b className={delivered ? s.good : s.dim}>{delivered ? clock(runIndex, delivered.start + delivered.dur).slice(0, 8) : "null"}</b>
          </p>
        ) : (
          <p className={s.outbox}>
            <span className={s.dim}>{run.insert ? "not written yet" : "no row: nothing was committed"}</span>
          </p>
        )}
      </div>
    </Panel>
  );
}

/* ---- logs ------------------------------------------------------------------------ */

function Logs() {
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const runIndex = useTrace((x) => x.store.runIndex, on);
  const t = useStepT(M_LOGS, on);
  const logs = run.logs.filter((l) => l.at <= t);
  const scroller = useAutoscroll(logs.length + run.requestId);
  return (
    <Panel ref={panel} title="Logs" id="be-logs" className={s.logs} meta={<span>structured, one line per event</span>}>
      {/* Not role=log: the panel refills itself on every run, so it would never stop announcing. */}
      <div className={s.logBody} ref={scroller} role="group" tabIndex={0} aria-label="Log lines for this request">
        {logs.length === 0 && <p className={s.dim}>No lines yet for {run.requestId}.</p>}
        {logs.map((l, i) => (
          <p key={i} className={`${s.log} ${l.level !== "INFO" ? s.logWarn : ""}`}>
            <span className={s.logT}>{clock(runIndex, l.at)}</span>
            <span className={s.logL}>{l.level}</span>
            <span className={s.logS}>{l.scope}</span>
            <span className={s.logM}>{l.msg}</span>
          </p>
        ))}
      </div>
    </Panel>
  );
}

/* ---- deliveries ------------------------------------------------------------------- */

function Deliveries() {
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const t = useStepT(M_DELIVERIES, on);
  const fill = useRef<HTMLSpanElement>(null);
  const SCALE = 180; // seconds shown on the true-scale ruler
  const first = run.attempts[0];
  useFrame((x) => {
    const at = x.run.attempts;
    if (!fill.current || !at.length) return;
    const sec = Math.max(0, (x.t - at[0].start) / 1000);
    fill.current.style.width = `${Math.min(1, sec / SCALE) * 100}%`;
  }, on);
  if (!first) {
    return (
      <Panel ref={panel} title="Webhook deliveries" id="be-hooks" className={s.hooks}>
        <p className={s.noEvent}>No event was committed, so there is nothing to deliver. The partner is never told about a request that does not exist.</p>
        <p className={s.policy}>
          Policy when one is: signed with HMAC-SHA256, retried after {BACKOFF_S.map(fmtWait).join(", ")}, then parked for a person.
        </p>
      </Panel>
    );
  }
  const seen = run.attempts.filter((a) => t >= a.start + a.dur);
  const last = seen[seen.length - 1];
  return (
    <Panel ref={panel} title="Webhook deliveries" id="be-hooks" className={s.hooks} meta={<span className={s.mono}>POST hooks.example.com/dispatch</span>}>
      <div className={s.ruler} aria-label="Delivery attempts on a true time scale">
        <span className={s.rulerFill} ref={fill} />
        {[0, 30, 60, 90, 120, 150, 180].map((v) => (
          <span key={v} className={s.rTick} style={{ left: `${(v / SCALE) * 100}%` }}>
            {v}
            {v === 180 ? " s" : ""}
          </span>
        ))}
        {run.attempts.map((a) => {
          const sec = (a.start - first.start) / 1000;
          const vis = t >= a.start + a.dur;
          return (
            <span key={a.n} className={`${s.att} ${a.ok ? s.attOk : s.attFail}`} style={{ left: `${(sec / SCALE) * 100}%`, opacity: vis ? 1 : 0.18 }}>
              <span>{vis ? a.status : "·"}</span>
            </span>
          );
        })}
        {run.attempts.length === 1 &&
          [BACKOFF_S[0], BACKOFF_S[0] + BACKOFF_S[1]].map((sec, i) => (
            <span key={sec} className={s.ghostAtt} style={{ left: `${(sec / SCALE) * 100}%` }}>
              <span>retry {i + 1}</span>
            </span>
          ))}
        {run.attempts.slice(0, -1).map((a, i) => {
          const s0 = (a.start - first.start) / 1000;
          const s1 = (run.attempts[i + 1].start - first.start) / 1000;
          return (
            <span key={a.n} className={s.gap} style={{ left: `${(s0 / SCALE) * 100}%`, width: `${((s1 - s0) / SCALE) * 100}%` }}>
              {fmtWait(BACKOFF_S[i])}
            </span>
          );
        })}
      </div>
      <ol className={s.attempts}>
        {run.attempts.map((a) => {
          const vis = t >= a.start + a.dur;
          return (
            <li key={a.n} className={vis ? (a.ok ? s.good : s.bad) : s.dim}>
              <span>attempt {a.n}</span>
              <span className={s.mono}>{vis ? `${a.status} · ${ms(a.dur)}` : "scheduled"}</span>
              <span className={s.mono}>{a.waitAfter ? `then wait ${fmtWait(a.waitAfter / 1000)}` : vis && a.ok ? "delivered" : ""}</span>
            </li>
          );
        })}
      </ol>
      {run.attempts.length === 1 && <p className={s.policy}>Retries only if an attempt fails: after {BACKOFF_S.map(fmtWait).join(", ")}, then parked for a person.</p>}
      {last && (
        <p className={s.sig}>
          x-signature: <span className={s.mono}>{last.sig}</span>
        </p>
      )}
    </Panel>
  );
}

/* ---- verification ------------------------------------------------------------------ */

function Verification() {
  const [panel, on] = useShown<HTMLElement>();
  const run = useTrace((x) => x.run, on);
  const done = useTrace((x) => x.done, on);
  const t = useStepT(M_VERIFY, on);
  const checks = assertions(run);
  const test = asTest(run);
  return (
    <Panel ref={panel} title="Verification" id="be-verify" className={s.verify} meta={<span>every run is checked against the contract and the invariants</span>}>
      <div className={s.vGrid}>
        <div>
          <p className={s.vHead}>This exchange</p>
          <ul className={s.checks}>
            {checks.map((c) => {
              const ok = t >= c.at;
              return (
                <li key={c.text} className={ok ? s.checkOk : s.checkWait}>
                  <span className={s.checkMark} aria-hidden="true">
                    {ok ? "✓" : "·"}
                  </span>
                  {c.text}
                  <span className={s.vh}>{ok ? " (passed)" : " (pending)"}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <p className={s.vHead}>Pinned as a regression test</p>
          <pre className={`${s.testCode} ${done ? s.testDone : ""}`} tabIndex={0} aria-label="Regression test for this scenario">
            {test.split("\n").map((l, i) => (
              <span key={i} className={s.jl}>
                {hl(l, "ts")}
              </span>
            ))}
          </pre>
        </div>
        <div>
          <p className={s.vHead}>Contract suite · service-requests</p>
          <ul className={s.suite}>
            {SUITE.map((c) => {
              const hit = c.matches(run);
              return (
                <li key={c.name} className={hit ? s.suiteHit : undefined}>
                  <span className={s.checkMark}>✓</span>
                  <span>{c.name}</span>
                  <span className={s.mono}>{c.ms} ms</span>
                </li>
              );
            })}
          </ul>
          <p className={s.gates}>
            <span>
              <b className={s.good}>✓</b> types <span className={s.mono}>tsc --noEmit</span>
            </span>
            <span>
              <b className={s.good}>✓</b> migration <span className={s.mono}>0007</span> reversible
            </span>
            <span>
              <b className={s.good}>✓</b> OpenAPI diff, no breaking change
            </span>
          </p>
        </div>
      </div>
    </Panel>
  );
}

/* ---- the instrument -------------------------------------------------------------- */

export function Instrument() {
  return (
    <div className={s.instrument}>
      <CommandLine />
      <Waterfall />
      <SpanList />
      <div className={s.mid}>
        <Stack />
        <Exchange />
        <Database />
      </div>
      <div className={s.low}>
        <Logs />
        <Deliveries />
      </div>
      <Verification />
    </div>
  );
}
