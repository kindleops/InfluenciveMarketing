"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { developed } from "./shots";
import s from "./brand.module.css";

/*
 * The deck light. It comes on once, a moment after the picture can be seen:
 * both pictures are decoded first, so it never lights an empty frame. Without
 * script, and under reduced motion, it is simply on (brand.module.css).
 */
export function Flood({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    let timer = 0;
    let gone = false;
    const picture = root.current?.parentElement;
    if (!picture) return;
    developed(picture).then(() => {
      if (!gone) timer = window.setTimeout(() => setLit(true), 850);
    });
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={root} className={s.flood} data-lit={lit ? "" : undefined}>
      {children}
    </div>
  );
}
