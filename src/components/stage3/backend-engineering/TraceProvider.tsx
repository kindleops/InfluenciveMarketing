"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { CONSTRUCT_MS, Engine } from "./engine";
import type { Run } from "./model";
import s from "./trace.module.css";

const Ctx = createContext<Engine | null>(null);

export function useEngine(): Engine {
  const e = useContext(Ctx);
  if (!e) throw new Error("useEngine outside TraceProvider");
  return e;
}

const noop = () => {};
const never = () => noop;

/**
 * Subscribe to a primitive (or stable reference) derived from the engine.
 * With `enabled` false the component stops listening (it is hidden or off
 * screen); it reads fresh values again the moment it is re-enabled.
 */
export function useTrace<T>(select: (e: Engine) => T, enabled = true): T {
  const e = useEngine();
  const get = () => select(e);
  return useSyncExternalStore(enabled ? e.subscribe : never, get, get);
}

/**
 * Run a DOM-writing callback on every frame, once on mount and after every
 * React render (so a render never leaves stale text behind for a frame).
 */
export function useFrame(fn: (e: Engine) => void, enabled = true) {
  const e = useEngine();
  const ref = useRef(fn);
  useLayoutEffect(() => {
    ref.current = fn;
    if (enabled) fn(e);
  });
  useEffect(() => (enabled ? e.onFrame((x) => ref.current(x)) : undefined), [e, enabled]);
}

/**
 * Whether an element is rendered and near the viewport. Components that are
 * display:none (the other breakpoint's composition) or scrolled away stop
 * re-rendering on the clock.
 */
export function useShown<E extends Element>(): [(el: E | null) => void, boolean] {
  const [shown, setShown] = useState(true);
  const io = useRef<IntersectionObserver | null>(null);
  const ref = useCallback((el: E | null) => {
    io.current?.disconnect();
    io.current = null;
    if (!el) return;
    io.current = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { rootMargin: "120px" });
    io.current.observe(el);
  }, []);
  useEffect(() => () => io.current?.disconnect(), []);
  return [ref, shown];
}

/* ---- stepped time -----------------------------------------------------------
 * A panel only changes when the clock crosses one of the moments it compares
 * against (a span starts, a log line is written, the response is sent). Each
 * panel lists those moments for a run; `useStepT` then returns a time that is
 * constant between two moments and on the same side of every one of them as
 * the real clock, so the panel re-renders only when what it shows changes.
 * Continuous readouts are written per frame with `useFrame` instead.
 */
type MarkFn = (run: Run) => number[];
const markCache = new WeakMap<MarkFn, WeakMap<Run, number[]>>();

function marksOf(fn: MarkFn, run: Run): number[] {
  let byRun = markCache.get(fn);
  if (!byRun) markCache.set(fn, (byRun = new WeakMap()));
  let m = byRun.get(run);
  if (!m) {
    const raw = fn(run).filter((v) => Number.isFinite(v) && v > 0 && v < run.end);
    m = [0, ...[...new Set(raw)].sort((a, b) => a - b), run.end];
    byRun.set(run, m);
  }
  return m;
}

/** A representative time for the interval of marks that contains `t`. */
export function stepT(fn: MarkFn, run: Run, t: number): number {
  const m = marksOf(fn, run);
  if (t >= m[m.length - 1]) return m[m.length - 1];
  let lo = 0;
  let hi = m.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (m[mid] <= t) lo = mid;
    else hi = mid;
  }
  return (m[lo] + m[hi]) / 2;
}

export function useStepT(fn: MarkFn, enabled = true): number {
  return useTrace((e) => stepT(fn, e.run, e.t), enabled);
}

/** Replace a text readout in place (no new text node, no layout churn). */
export function setText(el: HTMLElement | SVGElement | null, text: string) {
  if (!el) return;
  const n = el.firstChild;
  if (n && n.nodeType === 3 && !n.nextSibling) {
    if (n.nodeValue !== text) n.nodeValue = text;
  } else el.textContent = text;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Wraps the opening drawing and the instrument so both read one clock. The
 * clock pauses when the tab is hidden or the region is off screen, and does
 * not autoplay under reduced motion (the finished state is shown instead).
 */
export function TraceProvider({ children }: { children: React.ReactNode }) {
  const [engine] = useState(() => new Engine());
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    engine.attach();
    // The clock runs only while the drawing or the instrument is on screen.
    const live = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) live.set(entry.target, entry.isIntersecting);
        engine.setOnscreen([...live.values()].some(Boolean));
      },
      { rootMargin: "80px" },
    );
    el.querySelectorAll("[data-trace-live]").forEach((n) => io.observe(n));
    const vis = () => engine.setVisibility(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    if (prefersReducedMotion()) {
      engine.settleAtEnd();
    } else {
      engine.start(CONSTRUCT_MS);
    }
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      engine.dispose();
    };
  }, [engine]);

  return (
    <Ctx.Provider value={engine}>
      <div ref={root} className={s.root}>
        {children}
      </div>
    </Ctx.Provider>
  );
}
