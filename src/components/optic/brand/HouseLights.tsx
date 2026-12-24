"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { Lamp } from "./Lamp";
import { Photo } from "./Photo";
import { PROGRAM, developed } from "./shots";
import s from "./brand.module.css";

/*
 * Photograph 3, and the page's last word. The mark is pressed into the paper
 * without ink. Under the house lights the cover looks blank; when they go
 * down, one low lamp is left and the string stands out of the paper.
 *
 * `--brand-house` is the level of the house lights, 1 to 0. They go down once, when
 * the picture is first seen, and after that the dimmer is the visitor's.
 * Without script, and under reduced motion, they are already down.
 */
export function HouseLights({ alt, children }: { alt: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const dimmer = useRef<HTMLInputElement>(null);
  const held = useRef(false);

  const put = useCallback((level: number, ms: number) => {
    root.current?.style.setProperty("--brand-house", level.toFixed(2));
    root.current?.style.setProperty("--glide", `${ms}ms`);
    if (dimmer.current) dimmer.current.value = String(Math.round(level * 100));
  }, []);

  useEffect(() => {
    const el = root.current?.querySelector(`.${CSS.escape(s.picture)}`);
    if (!el || prefersReducedMotion()) return;
    let timer = 0;
    let gone = false;
    put(1, 0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio < 0.55) return;
        io.disconnect();
        developed(el).then(() => {
          if (!gone) timer = window.setTimeout(() => !held.current && put(0, 2600), 900);
        });
      },
      { threshold: [0, 0.55, 1] },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [put]);

  return (
    <div ref={root} className={s.hall} style={{ "--brand-house": 0 } as CSSProperties} data-light-stage="hall">
      <div className={s.picture}>
        <Photo shot={PROGRAM} alt={alt} />
        <div className={s.flat}>
          <Photo shot={PROGRAM} light="flat" />
        </div>
        <div className={s.rake}>
          <Photo shot={PROGRAM} light="rake" />
        </div>
      </div>
      <Lamp
        ref={dimmer}
        label="House lights"
        shown
        min={0}
        max={100}
        defaultValue={0}
        onChange={(e) => {
          held.current = true;
          put(+e.target.value / 100, 160);
        }}
      />
      {children}
    </div>
  );
}
