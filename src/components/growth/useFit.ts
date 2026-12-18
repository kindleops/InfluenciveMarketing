"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Scales a fixed-size drawing (a page at its design width and height) to
 * whatever box holds it, keeping its proportions: sets --fit on the box.
 * Until it measures, the stylesheet's own --fit stands.
 */
export function useFit<T extends HTMLElement>(w: number, h: number) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const k = Math.min(el.clientWidth / w, el.clientHeight / h);
      if (k > 0) el.style.setProperty("--fit", k.toFixed(4));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);
  return ref;
}
