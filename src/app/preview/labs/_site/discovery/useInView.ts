"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on screen or near it (rootMargin). Live previews
 * mount when this turns true; animated ones unmount when it turns false again,
 * so nothing off screen schedules frames or holds a GPU context.
 * `once` keeps it true after the first entry (for interactive, idle previews
 * whose state should survive scrolling away).
 */
export function useInView(ref: RefObject<Element | null>, { rootMargin = "200px 0px", once = false }: { rootMargin?: string; once?: boolean } = {}): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting && once) io.disconnect();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, once]);
  return inView;
}
