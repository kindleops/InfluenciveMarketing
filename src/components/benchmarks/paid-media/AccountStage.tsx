"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./account.module.css";

/*
 * Stages the monthly account on the desk: last month's sheet under this
 * month's, and, the first time the pair is seen, this month's sheet settles
 * into place while the platforms' claim shrinks to what the orders show.
 * Plays once; reduced motion and no scripting show the settled state.
 */
export function AccountStage({ under, children }: { under: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Reduced motion: the stylesheet shows the settled state; nothing to play.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setSeen(true);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={s.stage} data-seen={seen ? "" : undefined}>
      <div className={s.under} aria-hidden="true">
        {under}
      </div>
      {children}
    </div>
  );
}
