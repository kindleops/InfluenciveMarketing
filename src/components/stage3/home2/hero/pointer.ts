"use client";

import { useEffect, useRef, type RefObject } from "react";

/* Pointer-reactive light and parallax for the heroes, without a frame loop:
   the pointer position is written to two CSS custom properties (--px, --py,
   each -1..1) on `target`, and CSS transitions do the easing. Only on a fine
   pointer and only when motion is allowed. `onMove` lets a hero mirror the
   values elsewhere (an SVG gradient, a WebGL uniform). */
export function usePointerVars(
  area: RefObject<HTMLElement | null>,
  target: RefObject<HTMLElement | null>,
  on: boolean,
  onMove?: (x: number, y: number) => void,
) {
  const cb = useRef(onMove);
  useEffect(() => {
    cb.current = onMove;
  });
  useEffect(() => {
    const el = area.current;
    const t = target.current;
    if (!el || !t || !on) return;
    if (!matchMedia("(pointer: fine)").matches) return;
    const set = (x: number, y: number) => {
      t.style.setProperty("--px", x.toFixed(3));
      t.style.setProperty("--py", y.toFixed(3));
      cb.current?.(x, y);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      set(x, y);
    };
    const leave = () => set(0, 0);
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      set(0, 0);
    };
  }, [area, target, on]);
}
