"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A row that can be swiped where it is wider than the screen. The keyboard can reach it only then. */
export function Pages({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const seen = new ResizeObserver(() => setWide(el.scrollWidth > el.clientWidth + 1));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} role={wide ? "group" : undefined} aria-label={wide ? label : undefined} tabIndex={wide ? 0 : undefined}>
      {children}
    </div>
  );
}
