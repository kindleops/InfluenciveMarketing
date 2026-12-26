"use client";

import { createContext, use, useEffect, useRef, useState } from "react";

/* Shared by the console's acts and the live check. */

export const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A tool cut by the edge of the screen comes into view whole when its visitor chooses something in it. */
export function showWhole(el: HTMLElement | null) {
  const r = el?.getBoundingClientRect();
  if (!el || !r || r.height > innerHeight || (r.top >= -2 && r.bottom <= innerHeight + 2)) return;
  el.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
}
export const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

/**
 * A number that runs to its new value (ease-out, about 420ms), only ever
 * toward it. With `hold` (a film paused), a run under way stops where it
 * is and carries on when the hold lifts; a new value set while held (a
 * visitor stepping the film) lands at once.
 */
export function useTween(value: number, ms = 420, hold = false) {
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  const target = useRef(value);
  useEffect(() => {
    const from = at.current;
    const changed = target.current !== value;
    target.current = value;
    if (from === value) return;
    let raf = 0;
    if (hold && !changed) return;
    if (reduced() || hold) {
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
  }, [value, ms, hold]);
  return shown;
}

/** True inside a film the visitor has paused: every figure in it stops where it is, not only the next beat. */
export const Held = createContext(false);

/** A tweened number as a leaf of its own, so a count re-renders nothing else. */
export function Count({ value, format = (n: number) => String(Math.round(n)), ms = 420 }: { value: number; format?: (n: number) => string; ms?: number }) {
  return <>{format(useTween(value, ms, use(Held)))}</>;
}
