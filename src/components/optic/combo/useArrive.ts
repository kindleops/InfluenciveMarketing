"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

export type Arrival = "rest" | "arm" | "in";

/*
 * An object's one entrance. The server draws it finished. After hydration,
 * an object still below the fold is armed (its first frame), and marked in
 * once enough of it is on screen or it has been scrolled past, so a jump
 * down the page leaves nothing waiting. With reduced motion, or without
 * script, it is never armed and the finished frame simply shows. A film that
 * ends on another picture passes `ready`, and keeps its first frame until then.
 */
export function useArrive<T extends HTMLElement>(share = 0.42, ready?: (el: T) => Promise<unknown>) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<Arrival>("rest");
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.88) return;
    let tick = 0;
    const arm = requestAnimationFrame(() => setState("arm"));
    const check = () => {
      tick = 0;
      const b = el.getBoundingClientRect();
      if (b.top > window.innerHeight - Math.min(b.height * share, window.innerHeight * 0.55)) return;
      stop();
      if (ready) void ready(el).then(() => setState("in"));
      else setState("in");
    };
    const queue = () => {
      if (!tick) tick = requestAnimationFrame(check);
    };
    const stop = () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    return () => {
      cancelAnimationFrame(arm);
      cancelAnimationFrame(tick);
      stop();
    };
  }, [share, ready]);
  return { ref, state, mark: { "data-arm": state === "arm" ? "" : undefined, "data-in": state === "in" ? "" : undefined } };
}
