"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { register } from "./scheduler";
import { subscribe } from "./clock";

/* ---- Reduced motion ------------------------------------------------------
   The server snapshot is "reduced", so the first paint of every demo is its
   designed still state (poster first). Motion begins only after hydration,
   and only when the visitor has not asked for less of it. */
const RM = "(prefers-reduced-motion: reduce)";
function subRM(cb: () => void) {
  const m = matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
let rmQuery: MediaQueryList | null = null;
const rmNow = () => (rmQuery ??= matchMedia(RM)).matches;
export function useReducedMotion() {
  return useSyncExternalStore(subRM, rmNow, () => true);
}

/* ---- Visibility scheduling ---------------------------------------------- */
/** `active` is true only while this demo is among the most visible on the page. */
export function useLive<T extends Element = HTMLDivElement>(weight = 1) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return register(el, setVisible, weight);
  }, [weight]);
  return { ref, active: visible && !reduced, visible, reduced };
}

/** Runs cb(dt) on the shared clock while `on`. */
export function useFrame(on: boolean, cb: (dt: number) => void, fps = 30) {
  const fn = useRef(cb);
  useEffect(() => {
    fn.current = cb;
  });
  useEffect(() => {
    if (!on) return;
    return subscribe((dt) => fn.current(dt), fps);
  }, [on, fps]);
}

/* ---- Timelines -----------------------------------------------------------
   A demo is a list of beats. The timeline plays them while the demo is
   active, holds at the end and loops. Under reduced motion it never advances
   on its own: it rests on the designed still beat, and the visitor steps
   through with the controls. Components render purely from (i, p). */
export type Beat = { id: string; dur: number };

export function useTimeline(beats: readonly Beat[], o: { active: boolean; reduced: boolean; loop?: boolean; still?: number; hold?: number; fps?: number }) {
  const { active, reduced, loop = true, hold = 2.4, fps = 30 } = o;
  const still = o.still ?? beats.length - 1;
  const starts = useMemo(() => beats.reduce<number[]>((acc, _, i) => [...acc, i ? acc[i - 1] + beats[i - 1].dur : 0], []), [beats]);
  const total = starts.length ? starts[starts.length - 1] + beats[beats.length - 1].dur : 0;
  const [pos, setPos] = useState(() => (starts[still] ?? 0) + (beats[still]?.dur ?? 0) - 0.0001);
  const [playing, setPlaying] = useState(true);
  const started = useRef(false);

  // On first activation with motion allowed, start from the top.
  useEffect(() => {
    if (active && !reduced && !started.current) {
      started.current = true;
      setPos(0);
    }
  }, [active, reduced]);

  const posRef = useRef(pos);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);
  useFrame(active && playing && !reduced, (dt) => {
    let n = posRef.current + dt;
    if (n >= total + hold) {
      if (loop) n = 0;
      else {
        n = total - 0.0001;
        setPlaying(false);
      }
    }
    posRef.current = n;
    setPos(n);
  }, fps);

  const clamped = Math.min(pos, total - 0.0001);
  let i = 0;
  while (i < beats.length - 1 && clamped >= starts[i + 1]) i++;
  const p = beats.length ? Math.min(1, Math.max(0, (clamped - starts[i]) / beats[i].dur)) : 0;

  const go = useCallback((k: number) => {
    const j = (k + beats.length) % beats.length;
    // Stepping lands on the end of a beat so the step is fully shown.
    started.current = true; // a visitor's choice must survive first activation
    setPos(starts[j] + beats[j].dur - 0.0001);
    setPlaying(false);
  }, [beats, starts]);
  const replay = useCallback(() => {
    // Under reduced motion there is no playback, so land on the first beat
    // fully shown rather than its empty opening frame.
    setPos(reduced ? starts[0] + beats[0].dur - 0.0001 : 0);
    setPlaying(true);
  }, [reduced, starts, beats]);
  const toggle = useCallback(() => setPlaying((v) => !v), []);

  return { i, p, t: clamped, total, playing: playing && !reduced, canPlay: !reduced, go, next: () => go(i + 1), prev: () => go(i - 1), replay, toggle, done: pos >= total };
}

/** A smooth 0..1 easing for in-beat progress. */
export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
/** Progress of a sub-window [a, b] inside a beat's 0..1. */
export const span = (p: number, a: number, b: number) => (p <= a ? 0 : p >= b ? 1 : (p - a) / (b - a));
