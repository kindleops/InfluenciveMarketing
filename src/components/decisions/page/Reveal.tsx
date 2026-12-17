"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/*
 * Marks its element data-in once it is on screen, for the lower sections'
 * entry motion (opacity and 8px, staggered by --i in CSS). Server-rendered
 * visible: the attribute data-wait is only set after hydration, so without
 * script, and with reduced motion, everything simply shows.
 */
export function Reveal({ as: Tag = "div", className, children, threshold = 0.2 }: { as?: ElementType; className?: string; children: ReactNode; threshold?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"none" | "wait" | "in">("none");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9) return;
    const raf = requestAnimationFrame(() => setState("wait"));
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [threshold]);
  return (
    <Tag ref={ref} className={className} data-reveal="" data-wait={state === "wait" ? "" : undefined} data-in={state === "in" ? "" : undefined}>
      {children}
    </Tag>
  );
}
