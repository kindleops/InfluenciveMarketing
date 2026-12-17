"use client";

import { useEffect, useRef, useState } from "react";

/* Shared by the console's acts and the live check. */

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Dispatched on window with an act (0, 1 or 2) as detail: the console opens that act. */
export const ACT_EVENT = "seo-console:act";
export const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

/**
 * A number that runs to its new value (ease-out, about 420ms), only ever
 * toward it. A leaf of its own, so a count re-renders nothing else.
 */
export function Count({ value, format = (n: number) => String(Math.round(n)), ms = 420 }: { value: number; format?: (n: number) => string; ms?: number }) {
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  useEffect(() => {
    const from = at.current;
    if (from === value) return;
    let raf = 0;
    if (reduced()) {
      at.current = value;
      raf = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const v = from + (value - from) * (1 - Math.pow(1 - p, 3));
      at.current = p === 1 ? value : v;
      setShown(at.current);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format(shown)}</>;
}
