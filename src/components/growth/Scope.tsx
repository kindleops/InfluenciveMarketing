"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import { Mark, type MarkName } from "./Mark";
import s from "./page.module.css";

export type Area = { title: string; text: string; tools: { mark: MarkName; name: string }[]; items: string[] };

/*
 * What an engagement covers, on one light sheet: an area to a row, what it
 * is for, the tools it runs in (their marks, named for screen readers),
 * and what it includes. The rows settle in once as the sheet comes into
 * view; a row lifts under the pointer.
 */
export function Scope({ areas }: { areas: Area[] }) {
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
    <div ref={sheet} className={s.sheet} data-reveal={reveal ? "" : undefined} data-seen={reveal === "seen" ? "" : undefined}>
      <p className={s.sheetHead} aria-hidden="true">
        <span>Area</span>
        <span>What it is for</span>
        <span>Where it runs</span>
        <span>What it includes</span>
      </p>
      <ul className={s.areas} role="list">
        {areas.map((a) => (
          <li key={a.title} className={s.area}>
            <h3 className={s.areaTitle}>{a.title}</h3>
            <p className={s.areaText}>{a.text}</p>
            <p className={s.areaTools}>
              {a.tools.map((t) => (
                <span key={t.name} className={s.tool} title={t.name}>
                  <Mark name={t.mark} size={15} label={t.name} />
                  <span>{t.name}</span>
                </span>
              ))}
            </p>
            <p className={s.areaList}>{a.items.join("\u00a0· ")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
