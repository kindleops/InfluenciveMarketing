"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/*
 * Plays a chapter's entrance once. The server renders the finished frame;
 * after hydration, an element still below the fold is armed (data-arm: CSS
 * takes its strokes away, never its words), and once about `amount` of it is on screen (or
 * it has been scrolled past) it is marked data-in and CSS plays the
 * entrance. With reduced motion, or without script, nothing is set and the
 * finished frame simply shows. An element already on screen at hydration
 * keeps its finished frame too, so nothing on screen jumps back to its start.
 */
export function InView({
  as: Tag = "div",
  className,
  children,
  amount = 0.4,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  /** The share of the element on screen that starts the entrance. */
  amount?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"rest" | "arm" | "in">("rest");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.88) return;
    const raf = requestAnimationFrame(() => setState("arm"));
    // Starts once `amount` of it is on screen (less for an element taller than
    // the screen), or once it has been scrolled past: a jump down the page
    // never leaves anything armed.
    let tick = 0;
    const check = () => {
      tick = 0;
      const b = el.getBoundingClientRect();
      const need = Math.min(b.height * amount, window.innerHeight * 0.55);
      if (b.top <= window.innerHeight - need) {
        setState("in");
        stop();
      }
    };
    const onScroll = () => {
      if (!tick) tick = requestAnimationFrame(check);
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(tick);
      stop();
    };
  }, [amount]);
  return (
    <Tag
      ref={ref}
      className={className}
      data-arm={state === "arm" ? "" : undefined}
      data-in={state === "in" ? "" : undefined}
    >
      {children}
    </Tag>
  );
}
