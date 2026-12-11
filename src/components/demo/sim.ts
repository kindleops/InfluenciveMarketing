"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/*
 * The clock behind every service demonstration: a fixed list of steps, each
 * with a duration, played in order. Deterministic: no network, no randomness,
 * no model calls. The same visitor action always produces the same result.
 *
 *   - The server renders the finished state, so the page reads correctly
 *     without JavaScript and before hydration.
 *   - The first time the demo scrolls into view it rewinds and plays once.
 *   - It freezes while off screen or in a background tab and resumes after.
 *   - Reduced motion: it never plays on its own; steps change only when the
 *     visitor moves them, and each step shows its finished state.
 */

export type Step = { id: string; label: string; ms: number };

export type Sim = {
  /** Attach to the demo's outer element (in-view detection). */
  ref: (el: HTMLElement | null) => void;
  index: number;
  count: number;
  /** 0..1 through the current step (always 1 under reduced motion or when paused on a jump). */
  progress: number;
  playing: boolean;
  /** At the last step, finished. */
  done: boolean;
  reduced: boolean;
  step: Step;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  replay: () => void;
  go: (i: number) => void;
  next: () => void;
  prev: () => void;
  /** Has step `i` happened yet (fully, or is it the current one)? */
  reached: (i: number) => boolean;
};

const prefersReduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useSimulation(steps: Step[], opts: { autoplay?: boolean } = {}): Sim {
  const last = steps.length - 1;
  const [index, setIndex] = useState(last);
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);
  const [near, setNear] = useState(false);
  const [node, setNode] = useState<HTMLElement | null>(null);
  const started = useRef(false);
  const elapsed = useRef(0);
  const state = useRef({ index: last, playing: false });
  state.current = { index, playing };

  useEffect(() => {
    setReduced(prefersReduced());
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);

  // The observer lives in an effect keyed on the element, so a remount
  // (StrictMode, fast refresh, a parent re-keying) always gets a live one.
  const ref = useCallback((el: HTMLElement | null) => setNode(el), []);
  useEffect(() => {
    if (!node || typeof IntersectionObserver !== "function") return;
    // "In view" = a third of the demo is visible, or, for a demo taller than
    // the screen (stacked phone layouts), it fills a good part of the screen.
    const io = new IntersectionObserver(
      ([e]) => setInView(e.isIntersecting && (e.intersectionRatio >= 0.3 || e.intersectionRect.height >= window.innerHeight * 0.4)),
      { threshold: [0, 0.1, 0.2, 0.3, 0.45, 0.6] },
    );
    io.observe(node);
    // "Near" = within a screen's reach but not necessarily visible: the demo
    // rewinds here, off screen, so the swap from the finished state to the
    // first step never moves anything the visitor is looking at.
    const nr = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "0px 0px 400px 0px" });
    nr.observe(node);
    return () => {
      io.disconnect();
      nr.disconnect();
    };
  }, [node]);

  // First time near: rewind (off screen). First time in view: play.
  // Reduced motion or autoplay off: neither; the finished state stays.
  const rewound = useRef(false);
  useEffect(() => {
    if (started.current || rewound.current || reduced || opts.autoplay === false) return;
    if (!near && !inView) return;
    rewound.current = true;
    elapsed.current = 0;
    setIndex(0);
    setProgress(0);
  }, [near, inView, reduced, opts.autoplay]);
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    if (reduced || opts.autoplay === false || !rewound.current) return;
    setPlaying(true);
  }, [inView, reduced, opts.autoplay]);

  // The clock: runs only while playing, in view and the tab is visible.
  useEffect(() => {
    if (!playing || !inView || reduced) return;
    let raf = 0;
    let prev = performance.now();
    let shown = -1;
    const tick = (t: number) => {
      // rAF timestamps are frame-start times and can precede the
      // performance.now() read above: never let time run backwards.
      const dt = Math.max(0, Math.min(t - prev, 100));
      prev = t;
      const i = state.current.index;
      const dur = steps[i]?.ms ?? 1000;
      elapsed.current += dt;
      if (elapsed.current >= dur) {
        if (i >= last) {
          setProgress(1);
          setPlaying(false);
          return;
        }
        elapsed.current = 0;
        shown = -1;
        setIndex(i + 1);
        setProgress(0);
      } else {
        const p = Math.max(0, Math.min(1, elapsed.current / dur));
        // ~20 updates a second is enough for typing and bars.
        if (p - shown >= 0.05) {
          shown = p;
          setProgress(p);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, reduced, steps, last]);

  const go = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(last, i));
      started.current = true;
      elapsed.current = 0;
      setPlaying(false);
      setIndex(n);
      setProgress(1);
    },
    [last],
  );

  const play = useCallback(() => {
    started.current = true;
    if (prefersReduced()) return;
    if (state.current.index >= last && !state.current.playing) {
      elapsed.current = 0;
      setIndex(0);
      setProgress(0);
    }
    setPlaying(true);
  }, [last]);
  const pause = useCallback(() => setPlaying(false), []);
  const replay = useCallback(() => {
    started.current = true;
    elapsed.current = 0;
    setIndex(0);
    setProgress(prefersReduced() ? 1 : 0);
    setPlaying(!prefersReduced());
  }, []);

  const done = index === last && progress >= 1 && !playing;
  return {
    ref,
    index,
    count: steps.length,
    progress: reduced ? 1 : progress,
    playing,
    done,
    reduced,
    step: steps[index],
    play,
    pause,
    toggle: () => (playing ? pause() : play()),
    replay,
    go,
    next: () => go(index + 1),
    prev: () => go(index - 1),
    reached: (i: number) => i <= index,
  };
}

/** How many of `total` items are visible at progress `p` within a step (typing, streaming lines). */
export const portion = (total: number, p: number) => Math.max(0, Math.min(total, Math.round(total * p)));
