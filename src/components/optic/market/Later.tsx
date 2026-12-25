"use client";

import { useEffect, useState, type ReactNode } from "react";

/** A picture from further down the page. It comes with the first scroll, so that the opening is all that loads by itself. */
export function Later({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(false);
  useEffect(() => {
    const come = () => setNow(true);
    /* A page restored half way down fires no scroll of its own in every browser. */
    if (window.scrollY > 0) return void requestAnimationFrame(come);
    window.addEventListener("scroll", come, { once: true, passive: true });
    return () => window.removeEventListener("scroll", come);
  }, []);
  return now ? children : <noscript>{children}</noscript>;
}
