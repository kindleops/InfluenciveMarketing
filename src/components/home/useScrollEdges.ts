"use client";

import { useEffect, type RefObject } from "react";

/**
 * Marks a sideways-scrolling strip with `data-edge-start` / `data-edge-end`
 * while there is more to see in that direction, so its CSS can fade that
 * edge instead of cutting a label in half. Writes the attributes directly
 * (no re-render) on scroll and on resize.
 */
export function useScrollEdges(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      el.toggleAttribute("data-edge-start", el.scrollLeft > 2);
      el.toggleAttribute("data-edge-end", el.scrollLeft < max - 2);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [ref]);
}
