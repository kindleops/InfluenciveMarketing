"use client";

/*
 * Trace waterfall · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Request spans on one time axis: nesting, a colour per service, errors and
 * retries, and a detail drawer for the selected span (timing, self time,
 * attributes, events). On narrow containers it becomes an expanding span
 * list, each span opening its details in place.
 *
 * - Data in: spans with id, parentId, name, service, start and duration in
 *   ms from the start of the trace, status and attributes.
 * - Keyboard: the waterfall is a tree grid. Up and Down move between rows,
 *   Right expands or moves to the first child, Left collapses or moves to the
 *   parent, Home and End jump, Enter or Space selects, Escape closes the
 *   drawer.
 * - Durations are always written as text; colour is never the only signal
 *   (errors are labelled and hatched, services are named on every row).
 * - Bars are placed with container units, so nothing is measured.
 * - Reduced motion: spans appear complete. Otherwise they draw in only when
 *   replayKey changes, never at load.
 */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./trace-waterfall.module.css";

export type TraceSpan = {
  id: string;
  parentId?: string | null;
  name: string;
  service: string;
  /** ms from the start of the trace. */
  start: number;
  /** ms. */
  duration: number;
  status?: "ok" | "error";
  attributes?: Record<string, string | number | boolean>;
  events?: { at: number; name: string }[];
  /** id of the failed span this one retries. */
  retryOf?: string;
};

export type TraceWaterfallProps = {
  spans: TraceSpan[];
  /** Accessible name and visible title, for example the request line. */
  title?: string;
  /** Colours and labels per service. Unlisted services get a colour from the built-in set. */
  services?: Record<string, { color?: string; label?: string }>;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (id: string | null) => void;
  /** Span ids whose children start hidden. */
  defaultCollapsed?: string[];
  /** "auto": waterfall when there is room, list below 640 px of container width. */
  layout?: "auto" | "waterfall" | "list";
  /** Change to draw the spans in again, in time order. */
  replayKey?: number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Render the reduced-motion state regardless of the visitor's setting (for previews). */
  forceReducedMotion?: boolean;
  /** Colour scheme of the built-in palette, service colours included. "dark" (the default) or "light". Every colour can still be set with the --a-trace-* variables and the services prop. */
  scheme?: "dark" | "light";
  className?: string;
};

const PALETTE = ["#8fb3c4", "#c8ad7f", "#99c290", "#d0957a", "#cfc46a", "#7fc4b3", "#b9b4aa", "#d6a3a3"];
/** The same hues, darker, for light surfaces: each keeps at least 3:1 against white. */
const PALETTE_LIGHT = ["#3f7590", "#8f6a2c", "#4d7f43", "#ad5a3a", "#7d731c", "#2c7f6e", "#6f6a60", "#a34d5c"];

/** Duration as text: "0.4 ms", "42 ms", "1.24 s". */
export function formatDuration(ms: number) {
  if (ms === 0) return "0 ms";
  if (ms < 1) return `${ms.toFixed(1)} ms`;
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10000 ? 2 : 1)} s`;
}

function niceStep(total: number) {
  const raw = total / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= raw) ?? raw;
}

type Row = TraceSpan & { depth: number; kids: string[]; self: number; pos: number; size: number };

function useTree(spans: TraceSpan[]) {
  return useMemo(() => {
    const byId = new Map(spans.map((x) => [x.id, x]));
    const kids = new Map<string, TraceSpan[]>();
    const roots: TraceSpan[] = [];
    for (const x of spans) {
      if (x.parentId && byId.has(x.parentId)) kids.set(x.parentId, [...(kids.get(x.parentId) ?? []), x]);
      else roots.push(x);
    }
    const t0 = Math.min(...spans.map((x) => x.start));
    const t1 = Math.max(...spans.map((x) => x.start + x.duration));
    const rows: Row[] = [];
    const walk = (list: TraceSpan[], depth: number) => {
      const sorted = [...list].sort((a, b) => a.start - b.start);
      sorted.forEach((x, i) => {
        const ch = (kids.get(x.id) ?? []).sort((a, b) => a.start - b.start);
        // Self time: the span's duration minus the union of its children's time inside it.
        let covered = 0;
        let edge = x.start;
        for (const c of ch) {
          const a = Math.max(edge, c.start);
          const b = Math.min(x.start + x.duration, c.start + c.duration);
          if (b > a) covered += b - a;
          edge = Math.max(edge, b);
        }
        rows.push({ ...x, depth, kids: ch.map((c) => c.id), self: Math.max(0, x.duration - covered), pos: i + 1, size: sorted.length });
        walk(ch, depth + 1);
      });
    };
    walk(roots, 1);
    return { rows, byId, t0, total: Math.max(1, t1 - t0) };
  }, [spans]);
}

export function TraceWaterfall({
  spans,
  title = "Trace",
  services = {},
  selectedId,
  defaultSelectedId = null,
  onSelect,
  defaultCollapsed = [],
  layout = "auto",
  replayKey = 0,
  headingLevel = 3,
  forceReducedMotion = false,
  scheme = "dark",
  className,
}: TraceWaterfallProps) {
  const reduced = usePrefersReducedMotion() || forceReducedMotion;
  const base = useId().replace(/[^\w-]/g, "");
  const { rows, byId, t0, total } = useTree(spans);
  const [inner, setInner] = useState<string | null>(defaultSelectedId);
  const selected = selectedId === undefined ? inner : selectedId;
  const [collapsed, setCollapsed] = useState(() => new Set(defaultCollapsed));
  const [focusId, setFocusId] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const H = `h${headingLevel}` as "h3";
  const Hd = `h${Math.min(6, headingLevel + 1)}` as "h4";

  const select = (id: string | null) => {
    if (selectedId === undefined) setInner(id);
    onSelect?.(id);
  };

  // Service colours, in order of first appearance.
  const colour = useMemo(() => {
    const m = new Map<string, string>();
    const set = scheme === "light" ? PALETTE_LIGHT : PALETTE;
    for (const r of rows) if (!m.has(r.service)) m.set(r.service, services[r.service]?.color ?? set[m.size % set.length]);
    return m;
  }, [rows, services, scheme]);
  const label = (svc: string) => services[svc]?.label ?? svc;

  // Rows hidden under a collapsed ancestor.
  const visible = useMemo(() => {
    const out: Row[] = [];
    let hideBelow = Infinity;
    for (const r of rows) {
      if (r.depth > hideBelow) continue;
      hideBelow = Infinity;
      out.push(r);
      if (collapsed.has(r.id) && r.kids.length) hideBelow = r.depth;
    }
    return out;
  }, [rows, collapsed]);

  const active = focusId && visible.some((r) => r.id === focusId) ? focusId : (visible.find((r) => r.id === selected)?.id ?? visible[0]?.id);
  const rowId = (id: string) => `${base}-row-${id}`;

  // Keep DOM focus on the roving row after keyboard moves.
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current || !active) return;
    moved.current = false;
    document.getElementById(rowId(active))?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const toggle = (id: string, open?: boolean) =>
    setCollapsed((c) => {
      const n = new Set(c);
      if (open ?? n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = visible.findIndex((r) => r.id === active);
    const r = visible[i];
    if (!r) return;
    let next: string | undefined;
    switch (e.key) {
      case "ArrowDown":
        next = visible[i + 1]?.id;
        break;
      case "ArrowUp":
        next = visible[i - 1]?.id;
        break;
      case "Home":
        next = visible[0].id;
        break;
      case "End":
        next = visible[visible.length - 1].id;
        break;
      case "ArrowRight":
        if (r.kids.length && collapsed.has(r.id)) toggle(r.id, true);
        else if (r.kids.length) next = r.kids[0];
        break;
      case "ArrowLeft":
        if (r.kids.length && !collapsed.has(r.id)) toggle(r.id, false);
        else if (r.parentId && byId.has(r.parentId)) next = r.parentId;
        break;
      case "Enter":
      case " ":
        select(selected === r.id ? null : r.id);
        break;
      case "Escape":
        if (!selected) return;
        select(null);
        break;
      default:
        return;
    }
    e.preventDefault();
    if (next) {
      moved.current = true;
      setFocusId(next);
    }
  };

  // Axis ticks.
  const step = niceStep(total);
  const ticks: number[] = [];
  // The last label would run past the axis, so ticks stop short of the end.
  for (let v = 0; v <= total * 0.9; v += step) ticks.push(v);
  const frac = (ms: number) => (ms / total).toFixed(5);

  const sel = selected ? rows.find((r) => r.id === selected) : undefined;
  const retriedBy = (id: string) => rows.find((r) => r.retryOf === id);

  const details = (r: Row) => {
    const parent = r.parentId ? byId.get(r.parentId) : undefined;
    const retry = retriedBy(r.id);
    const retried = r.retryOf ? byId.get(r.retryOf) : undefined;
    const link = (x: TraceSpan) => (
      <button type="button" className={s.link} onClick={() => select(x.id)}>
        {x.name}
      </button>
    );
    return (
      <>
        <dl className={s.facts}>
          <dt>Service</dt>
          <dd>{label(r.service)}</dd>
          <dt>Status</dt>
          <dd className={r.status === "error" ? s.bad : undefined}>{r.status === "error" ? "Error" : "OK"}</dd>
          <dt>Starts at</dt>
          <dd className={s.val}>+{formatDuration(r.start - t0)}</dd>
          <dt>Duration</dt>
          <dd className={s.val}>{formatDuration(r.duration)}</dd>
          <dt>Self time</dt>
          <dd className={s.val}>{formatDuration(r.self)}</dd>
          {parent ? (
            <>
              <dt>Parent</dt>
              <dd>{link(parent)}</dd>
            </>
          ) : null}
          {retried ? (
            <>
              <dt>Retries</dt>
              <dd>{link(retried)}</dd>
            </>
          ) : null}
          {retry ? (
            <>
              <dt>Retried by</dt>
              <dd>{link(retry)}</dd>
            </>
          ) : null}
        </dl>
        {r.attributes && Object.keys(r.attributes).length ? (
          <>
            <Hd className={s.sub}>Attributes</Hd>
            <dl className={s.attrs}>
              {Object.entries(r.attributes).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{String(v)}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
        {r.events?.length ? (
          <>
            <Hd className={s.sub}>Events</Hd>
            <ul className={s.events}>
              {r.events.map((ev, k) => (
                <li key={k}>
                  <span className={s.val}>+{formatDuration(ev.at - t0)}</span> {ev.name}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </>
    );
  };

  const bar = (r: Row) => (
    <span
      className={s.bar}
      data-error={r.status === "error" ? "" : undefined}
      style={{ "--s": frac(r.start - t0), "--d": frac(r.duration), "--c": colour.get(r.service) } as CSSProperties}
    />
  );
  const errors = rows.filter((r) => r.status === "error").length;

  return (
    <section
      className={[s.root, className].filter(Boolean).join(" ")}
      aria-labelledby={`${base}-t`}
      data-layout={layout}
      data-scheme={scheme}
      data-draw={replayKey > 0 && !reduced ? replayKey % 2 : undefined}
      data-reduced={reduced ? "" : undefined}
    >
      <header className={s.head}>
        <H id={`${base}-t`} className={s.title}>
          {title}
        </H>
        <p className={s.meta}>
          <span className={s.val}>{formatDuration(total)}</span>
          <span>
            {rows.length} spans · {colour.size} services
          </span>
          {errors ? (
            <span className={s.bad}>
              {errors} error{errors === 1 ? "" : "s"}
            </span>
          ) : null}
        </p>
        <ul className={s.legend} aria-label="Services">
          {[...colour].map(([svc, c]) => (
            <li key={svc}>
              <span className={s.swatch} style={{ background: c }} aria-hidden="true" />
              {label(svc)}
            </li>
          ))}
        </ul>
      </header>

      <div className={s.wide} data-open={sel ? "" : undefined}>
        <div ref={grid} role="treegrid" aria-label={`${title}: spans on a time axis`} aria-colcount={3} aria-rowcount={visible.length + 1} className={s.grid} onKeyDown={onKey}>
          <div role="rowgroup" className={s.headRow}>
            <div role="row" aria-rowindex={1} className={s.row}>
              <span role="columnheader" className={s.nameCell}>
                Span
              </span>
              <span role="columnheader" className={s.axis} style={{ "--tick": frac(step) } as CSSProperties}>
                <span className={s.sr}>Timeline, 0 to {formatDuration(total)}</span>
                {ticks.map((v) => (
                  <span key={v} className={s.tick} style={{ "--s": frac(v) } as CSSProperties} aria-hidden="true">
                    {formatDuration(v)}
                  </span>
                ))}
              </span>
              <span role="columnheader" className={s.durCell}>
                Duration
              </span>
            </div>
          </div>
          <div role="rowgroup">
            {visible.map((r, i) => {
              const hasKids = r.kids.length > 0;
              const open = hasKids && !collapsed.has(r.id);
              return (
                <div
                  key={r.id}
                  id={rowId(r.id)}
                  role="row"
                  aria-rowindex={i + 2}
                  aria-level={r.depth}
                  aria-posinset={r.pos}
                  aria-setsize={r.size}
                  aria-expanded={hasKids ? open : undefined}
                  aria-selected={selected === r.id}
                  tabIndex={r.id === active ? 0 : -1}
                  className={s.row}
                  data-error={r.status === "error" ? "" : undefined}
                  onClick={() => {
                    setFocusId(r.id);
                    select(selected === r.id ? null : r.id);
                  }}
                  style={{ "--i": frac(r.start - t0) } as CSSProperties}
                >
                  <span role="gridcell" className={s.nameCell} style={{ paddingLeft: `${(r.depth - 1) * 14 + 6}px` }}>
                    {hasKids ? (
                      <span
                        className={s.twisty}
                        data-open={open ? "" : undefined}
                        aria-hidden="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFocusId(r.id);
                          toggle(r.id);
                        }}
                      />
                    ) : (
                      <span className={s.leaf} aria-hidden="true" />
                    )}
                    <span className={s.swatch} style={{ background: colour.get(r.service) }} aria-hidden="true" />
                    {r.status === "error" ? <span className={`${s.flag} ${s.badTag}`}>Error</span> : null}
                    {r.retryOf ? <span className={`${s.flag} ${s.retryTag}`}>Retry</span> : null}
                    <span className={s.spanName}>
                      {r.name}
                      <span className={s.svc}> {label(r.service)}</span>
                    </span>
                  </span>
                  <span role="gridcell" className={s.lane} style={{ "--tick": frac(step) } as CSSProperties}>
                    {bar(r)}
                    <span className={s.sr}>starts at +{formatDuration(r.start - t0)}</span>
                  </span>
                  <span role="gridcell" className={`${s.durCell} ${s.val}`}>
                    {formatDuration(r.duration)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {sel ? (
          <div className={s.drawer} role="region" aria-labelledby={`${base}-d`}>
            <div className={s.drawerHead}>
              <Hd id={`${base}-d`} className={s.drawerTitle}>
                <span className={s.swatch} style={{ background: colour.get(sel.service) }} aria-hidden="true" />
                {sel.name}
              </Hd>
              <button
                type="button"
                className={s.close}
                onClick={() => {
                  select(null);
                  moved.current = true;
                  setFocusId(sel.id);
                  document.getElementById(rowId(sel.id))?.focus();
                }}
              >
                Close
              </button>
            </div>
            {details(sel)}
          </div>
        ) : null}
      </div>

      {/* Phone and narrow containers: spans as an expanding list. */}
      <ol className={s.list} aria-label={`${title}: spans`}>
        {rows.map((r) => {
          const open = selected === r.id;
          return (
            <li key={r.id} className={s.item} data-error={r.status === "error" ? "" : undefined} style={{ "--depth": r.depth - 1, "--i": frac(r.start - t0) } as CSSProperties}>
              <button type="button" className={s.itemBtn} aria-expanded={open} aria-controls={`${base}-li-${r.id}`} onClick={() => select(open ? null : r.id)}>
                <span className={s.itemTop}>
                  <span className={s.swatch} style={{ background: colour.get(r.service) }} aria-hidden="true" />
                  <span className={s.spanName}>{r.name}</span>
                  <span className={s.val}>{formatDuration(r.duration)}</span>
                </span>
                <span className={s.itemSub}>
                  {label(r.service)} · +{formatDuration(r.start - t0)}
                  {r.status === "error" ? <span className={s.badTag}> · Error</span> : null}
                  {r.retryOf ? <span className={s.retryTag}> · Retry</span> : null}
                </span>
                <span className={s.track} aria-hidden="true">
                  {bar(r)}
                </span>
              </button>
              <div id={`${base}-li-${r.id}`} className={s.itemMore} hidden={!open}>
                {open ? details(r) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
