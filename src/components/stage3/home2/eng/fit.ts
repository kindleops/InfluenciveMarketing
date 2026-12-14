"use client";

import { useEffect, useRef } from "react";

/**
 * Scales a fixed-size mock (a device frame) to the width it is given, by
 * writing `--k` on the element. No React state, so no re-render on resize.
 */
export function useFit<T extends HTMLElement = HTMLDivElement>(native: number, max = 1) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = (w: number) => el.style.setProperty("--k", String(Math.min(max, w / native)));
    set(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => set(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [native, max]);
  return ref;
}
