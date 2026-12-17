"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./page.module.css";

/*
 * What an engagement covers, set as one sheet of the hero product's paper:
 * an area to a row (what it is for, then what it includes). The rows settle
 * in as the sheet comes into view; pointing at a row lifts it. Everything is
 * in the server HTML.
 */

export type Area = { title: string; text: string; items: string[] };

/**
 * `sheet` sets the areas as rows of the product's paper; `specimen` as a
 * numbered specimen sheet (branding); `contents` as a publication's
 * contents page (content marketing).
 */
export type ScopeVariant = "sheet" | "specimen" | "contents";

export function Scope({ areas, label, variant = "sheet" }: { areas: Area[]; label: string; variant?: ScopeVariant }) {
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
  if (variant !== "sheet") {
    const num = (i: number) => String(i + 1).padStart(2, "0");
    return (
      <div
        ref={sheet}
        className={variant === "specimen" ? s.specimen : s.contents}
        data-reveal={reveal ? "" : undefined}
        data-seen={reveal === "seen" ? "" : undefined}
      >
        <p className={s.variantHead} aria-hidden="true">
          <span>{label}</span>
          <span>{variant === "specimen" ? `${areas.length} parts` : "Contents"}</span>
        </p>
        <ol className={s.variantList} role="list">
          {areas.map((a, i) => (
            <li key={a.title} className={s.entry}>
              <span className={s.entryNum} aria-hidden="true">
                {num(i)}
              </span>
              <h3 className={s.entryTitle}>{a.title}</h3>
              <p className={s.entryText}>{a.text}</p>
              {variant === "specimen" ? (
                <ul className={s.tags} role="list">
                  {a.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : (
                <p className={s.entryList}>{a.items.join("\u00a0· ")}</p>
              )}
            </li>
          ))}
        </ol>
      </div>
    );
  }
  return (
    <div ref={sheet} className={s.sheet} data-reveal={reveal ? "" : undefined} data-seen={reveal === "seen" ? "" : undefined}>
      <p className={s.sheetHead} aria-hidden="true">
        <span>{label}</span>
        <span>What it is for</span>
        <span>What it includes</span>
      </p>
      <ul className={s.areas} role="list">
        {areas.map((a) => (
          <li key={a.title} className={s.area}>
            <h3 className={s.areaTitle}>{a.title}</h3>
            <p className={s.areaText}>{a.text}</p>
            <p className={s.areaList}>{a.items.join("\u00a0· ")}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Under the sheet: who the work is not for. Links are optional, one per line. */
export function Fit({ items }: { items: { text: string; link?: { label: string; href: string; after?: string } }[] }) {
  return (
    <div className={s.fit}>
      <h3 className={s.fitTitle}>Not the right fit if you want</h3>
      <ul className={s.fitList} role="list">
        {items.map((i) => (
          <li key={i.text}>
            {i.text}
            {i.link && (
              <>
                {" "}
                <Link href={i.link.href}>{i.link.label}</Link>
                {i.link.after ?? "."}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
