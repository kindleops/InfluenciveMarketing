"use client";

import { useEffect, type RefObject } from "react";

/* Keeps the diorama inside its stage. The rig's natural span (three panes,
   the widest camera move and the pointer's full parallax, at scale 1) is
   `span` px; the stage's width sets the scale through --k, so no pane is
   ever cropped by the stage, whatever the viewport. Writes a CSS property
   only: no React render. Phones keep their own composition (CSS). */
export function useStageFit(stage: RefObject<HTMLElement | null>, span: number, max = 1.16, phone = "(max-width: 760px)") {
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const mq = matchMedia(phone);
    const fit = () => {
      if (mq.matches) {
        el.style.removeProperty("--k");
        return;
      }
      const usable = el.clientWidth * 0.96; // the stage's edge fade takes 2% a side
      // stacked layouts never grow past natural size, so the room keeps its height
      const cap = matchMedia("(max-width: 1439px)").matches ? 1 : max;
      el.style.setProperty("--k", Math.max(0.5, Math.min(cap, usable / span)).toFixed(3));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    mq.addEventListener("change", fit);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", fit);
    };
  }, [stage, span, max, phone]);
}
