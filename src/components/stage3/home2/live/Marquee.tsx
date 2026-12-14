"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* The "Built with" strip. It scrolls only while on screen and not paused, and
   offers a pause button so it meets WCAG 2.2.2 (moving content over five
   seconds must be stoppable). Under reduced motion the CSS shows a still list. */
export function Marquee({ className, buttonClassName, children }: { className: string; buttonClassName: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <div ref={ref} className={className} data-run={(visible && !paused) || undefined}>
        {children}
      </div>
      <button type="button" className={buttonClassName} onClick={() => setPaused((v) => !v)}>
        {paused ? "Play" : "Pause"}
        <span className="sr-only"> the technology list</span>
      </button>
    </>
  );
}
