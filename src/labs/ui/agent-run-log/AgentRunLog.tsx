"use client";

/*
 * Agent run log · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A structured work log for an AI agent run, built for scanning rather than
 * chat: the plan, tool calls (name, arguments, result, duration, status),
 * citations such as [S1] linked to a sources list, redacted spans, failures
 * and retries, and approval requests inline.
 *
 * Data in, nothing hidden: pass an array of typed steps and re-render as the
 * run grows. Text supports two marks: [S1] cites source S1, and {{label}}
 * shows a redacted value by its label (for example {{email address}}).
 *
 * Accessibility:
 * - Each step is a list item with a heading ("05 Tool call policy.search
 *   Failed 3.0 s"), so screen readers can move step by step.
 * - Streaming is announced in whole sentences and finished steps, through one
 *   polite live region, never token by token. Steps already present when the
 *   log mounts are not announced.
 * - "Pause updates" (a toggle button, aria-pressed; its name stays the same)
 *   freezes what is shown and announced; new steps are held and counted
 *   until you press it again.
 * - Reduced motion: no typing effect. A step that is still being written
 *   shows "Writing…" and then appears whole.
 * - Focus is never dropped: if the control that had focus inside a step is
 *   removed (an approval answered, say), focus moves to that step's heading,
 *   which states its new status.
 */

import { Fragment, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./agent-run-log.module.css";

export type RunSource = { id: string; title: string; detail?: string; href?: string };

type Base = { id: string };
export type PlanStep = Base & { type: "plan"; title?: string; items: string[] };
export type MessageStep = Base & { type: "message" | "answer"; text: string; streaming?: boolean };
export type ToolStep = Base & {
  type: "tool";
  name: string;
  args?: unknown;
  result?: unknown;
  status: "running" | "ok" | "error";
  durationMs?: number;
  error?: string;
  attempt?: number;
  maxAttempts?: number;
  /** id of the failed step this one retries. */
  retryOf?: string;
};
export type ApprovalStep = Base & { type: "approval"; title: string; detail?: string; status: "waiting" | "approved" | "declined" };
export type RunStep = PlanStep | MessageStep | ToolStep | ApprovalStep;
export type StepType = RunStep["type"];

export type AgentRunLogProps = {
  steps: RunStep[];
  sources?: RunSource[];
  /** Accessible name and visible title of the log. */
  title?: string;
  /** Overall state, shown as text in the header. */
  status?: "running" | "waiting" | "done" | "failed";
  /** Render an approval step yourself, for example with an approval gate. */
  renderApproval?: (step: ApprovalStep) => ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Step types shown at first. All by default. */
  defaultFilter?: StepType[];
  /** Render the reduced-motion state regardless of the visitor's setting (for previews). */
  forceReducedMotion?: boolean;
  /** Colour scheme of the built-in palette. "dark" (the default) or "light". Every colour can still be set with the --a-log-* variables. */
  scheme?: "dark" | "light";
  className?: string;
};

const TYPES: { t: StepType; label: string }[] = [
  { t: "plan", label: "Plan" },
  { t: "tool", label: "Tool calls" },
  { t: "message", label: "Messages" },
  { t: "approval", label: "Approvals" },
  { t: "answer", label: "Answer" },
];
const KIND: Record<StepType, string> = { plan: "Plan", tool: "Tool call", message: "Message", approval: "Approval", answer: "Answer" };
const RUN: Record<NonNullable<AgentRunLogProps["status"]>, string> = { running: "Running", waiting: "Waiting for a person", done: "Finished", failed: "Stopped with an error" };

export const formatMs = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
const num = (i: number) => String(i + 1).padStart(2, "0");

function stepStatus(st: RunStep): string {
  if (st.type === "tool") return st.status === "running" ? "Running" : st.status === "ok" ? "OK" : "Failed";
  if (st.type === "approval") return st.status === "waiting" ? "Waiting for a person" : st.status === "approved" ? "Approved" : "Declined";
  if (st.type !== "plan" && st.streaming) return "Writing";
  return "";
}

/* ---- text: [S1] citations and {{label}} redactions --------------------------- */

const MARKS = /(\[S\d+\]|\{\{[^}]+\}\})/;

function Redacted({ label }: { label: string }) {
  return (
    <span className={s.redact}>
      <span aria-hidden="true">{label}</span>
      <span className={s.sr}>{`${label}, redacted`}</span>
    </span>
  );
}

function Rich({ text, sources, base }: { text: string; sources: RunSource[]; base: string }) {
  return (
    <>
      {text.split(MARKS).map((part, k) => {
        if (/^\[S\d+\]$/.test(part)) {
          const id = part.slice(1, -1);
          const src = sources.find((x) => x.id === id);
          return src ? (
            <a key={k} className={s.cite} href={`#${base}-${id}`}>
              {id}
              <span className={s.sr}>{`, source: ${src.title}`}</span>
            </a>
          ) : (
            <span key={k} className={s.cite}>
              {id}
            </span>
          );
        }
        if (part.startsWith("{{")) return <Redacted key={k} label={part.slice(2, -2).trim()} />;
        return <Fragment key={k}>{part}</Fragment>;
      })}
    </>
  );
}

/** JSON with keys, strings, numbers and literals marked; redactions shown as blocks. */
function Data({ value, label }: { value: unknown; label: string }) {
  // Short values stay on one line; longer ones are indented.
  const flat = typeof value === "string" ? value : JSON.stringify(value, null, 1).replace(/\n\s*/g, " ");
  const text = flat.length <= 76 || typeof value === "string" ? flat : JSON.stringify(value, null, 2);
  const out: ReactNode[] = [];
  const re = /"(?:\\.|[^"\\])*"(\s*:)?|-?\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b/g;
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const tok = m[0];
    const kind = m[1] ? "k" : tok.startsWith('"') ? "s" : /\d/.test(tok) ? "n" : "l";
    const red = kind === "s" && /^"\{\{[^}]+\}\}"$/.test(tok);
    out.push(
      red ? (
        <Redacted key={k++} label={tok.slice(3, -3).trim()} />
      ) : (
        <span key={k++} data-j={kind}>
          {tok}
        </span>
      ),
    );
    last = i + tok.length;
  }
  out.push(text.slice(last));
  return (
    <div className={s.data}>
      <p className={s.dataLabel}>{label}</p>
      <pre className={s.code}>
        <code>{out}</code>
      </pre>
    </div>
  );
}

/* ---- announcements ------------------------------------------------------------ */

const plain = (t: string, sources: RunSource[]) =>
  t.replace(/\{\{([^}]+)\}\}/g, "$1, redacted").replace(/\s*\[(S\d+)\]/g, (_m, id: string) => ` (source: ${sources.find((x) => x.id === id)?.title ?? id})`);
const stop = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`);

/** Whole sentences in text[from:], and where they end. */
function sentences(text: string, from: number, done: boolean): [string, number] {
  if (done) return [text.slice(from).trim(), text.length];
  const re = /[.!?](?=\s|$)(?:\s+)/g;
  re.lastIndex = from;
  let end = from;
  for (let m = re.exec(text); m; m = re.exec(text)) end = m.index + m[0].length;
  return [text.slice(from, end).trim(), end];
}

/* ---- component ---------------------------------------------------------------- */

export function AgentRunLog({
  steps,
  sources = [],
  title = "Agent run",
  status,
  renderApproval,
  headingLevel = 3,
  defaultFilter,
  forceReducedMotion = false,
  scheme = "dark",
  className,
}: AgentRunLogProps) {
  const reduced = usePrefersReducedMotion() || forceReducedMotion;
  const base = useId().replace(/[^\w-]/g, "");
  const [held, setHeld] = useState<RunStep[] | null>(null);
  const [show, setShow] = useState<StepType[]>(defaultFilter ?? TYPES.map((x) => x.t));
  const [say, setSay] = useState("");
  const shown = held ?? steps;
  const H = `h${headingLevel}` as "h3";
  const Hs = `h${Math.min(6, headingLevel + 1)}` as "h4";
  const H2 = `h${Math.min(6, headingLevel + 2)}` as "h5";

  // The last focused element inside a step, and that step. When a re-render
  // removes it (an approval control replaced by its outcome), focus would fall
  // to the page; send it to the step's heading instead.
  const lastFocus = useRef<{ el: Element; step: string } | null>(null);
  useEffect(() => {
    const f = lastFocus.current;
    if (!f || f.el.isConnected) return;
    lastFocus.current = null;
    const active = document.activeElement;
    if (active && active !== document.body && active.isConnected) return;
    const head = document.getElementById(`${base}-head-${f.step}`) ?? document.getElementById(`${base}-t`);
    if (!head) return;
    head.tabIndex = -1;
    head.focus();
  });

  // What has been announced, per step: [status text, characters of text].
  const told = useRef<Map<string, [string, number]> | null>(null);
  useEffect(() => {
    const first = told.current === null;
    const map = (told.current ??= new Map());
    const lines: string[] = [];
    // Forget steps that left (a restarted run), so they are announced again when they return.
    const ids = new Set(shown.map((st) => st.id));
    for (const k of map.keys()) if (!ids.has(k)) map.delete(k);
    shown.forEach((st, i) => {
      let prev = map.get(st.id);
      if (prev && (st.type === "message" || st.type === "answer") && st.text.length < prev[1]) prev = undefined;
      const stat = stepStatus(st);
      const text = st.type === "message" || st.type === "answer" ? st.text : "";
      if (first) {
        map.set(st.id, [stat, text.length]);
        return;
      }
      const label = `Step ${i + 1}`;
      if (st.type === "message" || st.type === "answer") {
        const [line, end] = sentences(text, prev?.[1] ?? 0, !st.streaming);
        if (line) lines.push(`${prev?.[1] ? "" : `${label}, ${KIND[st.type].toLowerCase()}: `}${plain(line, sources)}`);
        map.set(st.id, [stat, end]);
        return;
      }
      if (prev && prev[0] === stat) return;
      map.set(st.id, [stat, 0]);
      if (st.type === "plan") lines.push(`${label}, plan with ${st.items.length} parts.`);
      else if (st.type === "approval") lines.push(st.status === "waiting" ? `${label}: approval needed. ${stop(st.title)}` : `${label}: ${stat.toLowerCase()}.`);
      else if (st.type !== "tool") return;
      else if (st.status === "ok") lines.push(`${label}, ${st.name} finished in ${formatMs(st.durationMs ?? 0)}.`);
      else if (st.status === "error") lines.push(stop(`${label}, ${st.name} failed${st.durationMs ? ` after ${formatMs(st.durationMs)}` : ""}${st.error ? `: ${st.error}` : ""}`));
    });
    if (lines.length) setSay(lines.join(" "));
  }, [shown, sources]);

  const pause = () => {
    if (held) {
      const added = steps.length - held.length;
      // Mark everything as told, and summarise instead of reading the backlog.
      for (const st of steps) told.current?.set(st.id, [stepStatus(st), st.type === "message" || st.type === "answer" ? st.text.length : 0]);
      setHeld(null);
      setSay(added > 0 ? `Resumed. ${added} new step${added === 1 ? "" : "s"} shown.` : "Resumed.");
    } else {
      setHeld(steps);
      setSay("Paused. New steps are held until you resume.");
    }
  };

  const counts = useMemo(() => {
    const c: Partial<Record<StepType, number>> = {};
    for (const st of shown) c[st.type] = (c[st.type] ?? 0) + 1;
    return c;
  }, [shown]);
  const failures = shown.filter((x) => x.type === "tool" && x.status === "error").length;
  const index = useMemo(() => new Map(shown.map((st, i) => [st.id, i])), [shown]);
  const pending = held ? steps.length - held.length + steps.filter((x, i) => held[i] && x !== held[i]).length : 0;

  return (
    <section
      className={[s.root, className].filter(Boolean).join(" ")}
      aria-labelledby={`${base}-t`}
      data-reduced={reduced ? "" : undefined}
      data-scheme={scheme}
      onFocus={(e) => {
        const step = (e.target as Element).closest<HTMLElement>("[data-step]")?.dataset.step;
        lastFocus.current = step ? { el: e.target, step } : null;
      }}
      onBlur={(e) => {
        // Focus moved on to something else outside the log: nothing to restore.
        const next = e.relatedTarget as Node | null;
        if (next && !e.currentTarget.contains(next)) lastFocus.current = null;
      }}
    >
      <header className={s.head}>
        <H id={`${base}-t`} className={s.title}>
          {title}
        </H>
        <p className={s.meta}>
          {status ? <span className={s.runState} data-run={status}>{RUN[status]}</span> : null}
          <span>
            {shown.length} step{shown.length === 1 ? "" : "s"}
          </span>
          {failures ? (
            <span>
              {failures} failed call{failures === 1 ? "" : "s"}
            </span>
          ) : null}
        </p>
        <div className={s.tools}>
          <div className={s.filters} role="group" aria-label="Show step types">
            {TYPES.filter((x) => counts[x.t] || show.includes(x.t)).map((x) => (
              <button
                key={x.t}
                type="button"
                className={s.filter}
                aria-pressed={show.includes(x.t)}
                onClick={() => setShow((v) => (v.includes(x.t) ? v.filter((y) => y !== x.t) : [...v, x.t]))}
              >
                {x.label} <span className={s.count}>{counts[x.t] ?? 0}</span>
              </button>
            ))}
          </div>
          <button type="button" className={s.pause} aria-pressed={Boolean(held)} onClick={pause}>
            Pause updates
          </button>
        </div>
        {held ? (
          <p className={s.heldNote}>
            Paused. {pending > 0 ? `${pending} update${pending === 1 ? "" : "s"} held.` : "Nothing new yet."}
          </p>
        ) : null}
      </header>

      <ol className={s.steps}>
        {shown.map((st, i) => {
          if (!show.includes(st.type)) return null;
          const stat = stepStatus(st);
          const tone = st.type === "tool" ? st.status : st.type === "approval" ? st.status : "ok";
          const hideText = reduced && (st.type === "message" || st.type === "answer") && st.streaming;
          return (
            <li key={st.id} id={`${base}-step-${st.id}`} className={s.step} data-type={st.type} data-tone={tone} data-step={st.id}>
              <Hs id={`${base}-head-${st.id}`} className={s.stepHead}>
                <span className={s.n}>{num(i)}</span>
                <span className={s.kind}>{KIND[st.type]}</span>
                {st.type === "tool" ? <span className={s.name}>{st.name}</span> : null}
                {st.type === "plan" && st.title ? <span className={s.label}>{st.title}</span> : null}
                {stat ? <span className={s.stat}>{stat}</span> : null}
                {st.type === "tool" && st.durationMs !== undefined ? <span className={s.dur}>{formatMs(st.durationMs)}</span> : null}
              </Hs>

              <div className={s.body}>
                {st.type === "plan" ? (
                  <ol className={s.plan}>
                    {st.items.map((it, k) => (
                      <li key={k}>
                        <Rich text={it} sources={sources} base={base} />
                      </li>
                    ))}
                  </ol>
                ) : null}

                {st.type === "message" || st.type === "answer" ? (
                  hideText ? (
                    <p className={s.writing}>Writing… it appears here when complete.</p>
                  ) : (
                    <p className={st.type === "answer" ? s.answer : s.text}>
                      <Rich text={st.text} sources={sources} base={base} />
                      {st.streaming && !reduced ? <span className={s.caret} aria-hidden="true" /> : null}
                    </p>
                  )
                ) : null}

                {st.type === "tool" ? (
                  <>
                    {st.attempt || st.retryOf ? (
                      <p className={s.attempt}>
                        {st.attempt ? `Attempt ${st.attempt}${st.maxAttempts ? ` of ${st.maxAttempts}` : ""}` : null}
                        {st.retryOf && index.has(st.retryOf) ? (
                          <>
                            {st.attempt ? " · " : null}retries <a href={`#${base}-step-${st.retryOf}`}>step {num(index.get(st.retryOf)!)}</a>
                          </>
                        ) : null}
                      </p>
                    ) : null}
                    {st.args !== undefined ? <Data value={st.args} label="Arguments" /> : null}
                    {st.status === "error" && st.error ? <p className={s.error}>{st.error}</p> : null}
                    {st.result !== undefined ? <Data value={st.result} label="Result" /> : null}
                  </>
                ) : null}

                {st.type === "approval" ? (
                  renderApproval ? (
                    <div className={s.approval}>{renderApproval(st)}</div>
                  ) : (
                    <div className={s.approval}>
                      <H2 className={s.approvalTitle}>{st.title}</H2>
                      {st.detail ? <p className={s.text}>{st.detail}</p> : null}
                    </div>
                  )
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {sources.length ? (
        <div className={s.sources}>
          <Hs className={s.sourcesTitle}>Sources</Hs>
          <ol>
            {sources.map((x) => (
              <li key={x.id} id={`${base}-${x.id}`}>
                <span className={s.cite}>{x.id}</span> {x.href ? <a href={x.href}>{x.title}</a> : x.title}
                {x.detail ? <span className={s.detail}> · {x.detail}</span> : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <p className={s.sr} role="status" aria-live="polite">
        {say}
      </p>
    </section>
  );
}
