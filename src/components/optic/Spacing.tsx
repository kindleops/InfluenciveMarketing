"use client";

import { useEffect, useRef } from "react";
import o from "./optic.module.css";

/**
 * Some type here is fitted to the screen to the last letter: a title as long
 * as its page, a figure as wide as the phone. A reader who sets their own
 * letter spacing makes it longer than that. These two letters, which nobody
 * sees, feel it, and the page marks itself: --loose in optic.module.css
 * takes the fitted sizes down, and the lines that were kept whole may break.
 */
export function Spacing() {
  const probe = useRef<HTMLElement>(null);
  useEffect(() => {
    const e = probe.current!;
    const feel = new ResizeObserver(() => e.parentElement?.toggleAttribute("data-spaced", parseFloat(getComputedStyle(e).letterSpacing) > 0.5));
    feel.observe(e);
    return () => feel.disconnect();
  }, []);
  return (
    <i ref={probe} className={o.probe} aria-hidden="true">
      mm
    </i>
  );
}
