"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { Photo } from "./Photo";
import { PROGRAM, developed } from "./shots";
import s from "./brand.module.css";

/*
 * Photograph 3, behind the page's last word. The mark is pressed into the
 * paper without ink. Under the house lights the cover looks blank; when they
 * go down, one low lamp is left and the string stands out of the paper.
 *
 * `--brand-house` is the level of the house lights, 1 to 0. They go down once,
 * when the picture is first seen, and stay down. Without script, under reduced
 * motion, and for a reader who is already here when the script arrives, they
 * are down from the start.
 */
export function HouseLights({ alt }: { alt: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let timer = 0;
    let gone = false;
    let up = false;
    const put = (level: number, ms: number) => {
      el.style.setProperty("--brand-house", String(level));
      el.style.setProperty("--glide", `${ms}ms`);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!up) {
          if (e.isIntersecting) return io.disconnect();
          up = true;
          return put(1, 0);
        }
        if (e.intersectionRatio < 0.55) return;
        io.disconnect();
        developed(el).then(() => {
          if (!gone) timer = window.setTimeout(() => put(0, 2600), 900);
        });
      },
      { threshold: [0, 0.55, 1] },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      window.clearTimeout(timer);
      put(0, 0);
    };
  }, []);

  return (
    <div ref={root} className={`${s.picture} ${s.house}`} style={{ "--brand-house": 0 } as CSSProperties} data-light-stage="hall">
      <Photo shot={PROGRAM} alt={alt} />
      <div className={s.flat}>
        <Photo shot={PROGRAM} light="flat" />
      </div>
      <div className={s.rake}>
        <Photo shot={PROGRAM} light="rake" />
      </div>
    </div>
  );
}
