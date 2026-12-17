"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./lower.module.css";

/*
 * What an engagement covers, on one sheet in the demo's own material: an
 * area to a row (what it is for, then what it includes, as the tags the
 * work is filed under). The rows settle in as the sheet comes into view.
 */

export type Area = { title: string; text: string; items: string[] };

export function Scope({ areas, ground = "paper" }: { areas: Area[]; ground?: "paper" | "cool" }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState<"" | "waiting" | "seen">("");
  useEffect(() => {
    const el = sheet.current;
    if (!el || reduced() || el.getBoundingClientRect().top < window.innerHeight) return;
    let done = 0;
    const raf = requestAnimationFrame(() => setReveal("waiting"));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        setReveal("seen");
        done = window.setTimeout(() => setReveal(""), 900);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.clearTimeout(done);
    };
  }, []);
  return (
    <div ref={sheet} className={s.sheet} data-ground={ground} data-reveal={reveal ? "" : undefined} data-seen={reveal === "seen" ? "" : undefined}>
      <p className={s.sheetHead} aria-hidden="true">
        <span>Area</span>
        <span>What it is for</span>
        <span>What it includes</span>
      </p>
      <ul className={s.areas} role="list">
        {areas.map((a) => (
          <li key={a.title} className={s.area}>
            <h3 className={s.areaTitle}>{a.title}</h3>
            <p className={s.areaText}>{a.text}</p>
            <ul className={s.tags} role="list" aria-label={`${a.title} includes`}>
              {a.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
