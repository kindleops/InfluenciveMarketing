"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ease } from "./flat";

/*
 * A figure that eases to its new value instead of jumping: the instrument's
 * counts move with the sweep that re-reads the grid. The server and the first
 * frame show the value itself; only later changes roll. Reduced motion (or a
 * hidden page) sets the value at once. Text only: no layout, no re-render.
 */
export function Roll({ v, digits = 0, ms = 900, className }: { v: number; digits?: number; ms?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(v);
  // React writes the text once; after that only this effect does.
  const [first] = useState(v);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current;
    const fmt = (x: number) => x.toFixed(digits);
    if (from === v || matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible") {
      shown.current = v;
      el.textContent = fmt(v);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      const x = from + (v - from) * ease(k);
      shown.current = x;
      el.textContent = fmt(k >= 1 ? v : x);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v, digits, ms]);
  return (
    <span ref={ref} className={className}>
      {first.toFixed(digits)}
    </span>
  );
}
