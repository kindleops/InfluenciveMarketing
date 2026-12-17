"use client";

import { useEffect, useRef, useState } from "react";

/*
 * An artefact below the fold that plays once when it is seen: "armed" while
 * it waits off screen, "seen" once it comes into view. Already on screen at
 * load (a deep link, a short window), or with reduced motion, it stays at
 * "rest" and is simply there; without script it is there too.
 */
export function useEntry<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<"rest" | "armed" | "seen">("rest");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setState("seen");
        io.disconnect();
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, state] as const;
}
