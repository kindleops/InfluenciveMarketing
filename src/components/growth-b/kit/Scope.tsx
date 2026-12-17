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
 * ruled specimen sheet (branding); `contents` as a publication's
 * contents page (content marketing); `workflow` as a CRM workflow's chain
 * of actions (marketing automation); `board` as a publishing tool's
 * planning board, its columns named by `columns` (social media).
 */
export type ScopeVariant = "sheet" | "specimen" | "contents" | "workflow" | "board";

/* Workflow action glyphs, in the order of the automation page's areas:
   records, routing, scoring, a model step, review, alerts. */
const GLYPHS = [
  "M5 6.5c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5v11c0 1.4-3.1 2.5-7 2.5s-7-1.1-7-2.5zM5 6.5C5 7.9 8.1 9 12 9s7-1.1 7-2.5M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5",
  "M4 12h6l4-6h6M10 12l4 6h6M17 3l3 3-3 3M17 15l3 3-3 3",
  "M4 17a8 8 0 0 1 16 0M12 17l4-5",
  "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  "M5 12.5l4.5 4.5L19 7.5",
  "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
];

export function Scope({
  areas,
  label,
  variant = "sheet",
  columns = [],
}: {
  areas: Area[];
  label: string;
  variant?: ScopeVariant;
  columns?: string[];
}) {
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
  const revealAttrs = { "data-reveal": reveal ? "" : undefined, "data-seen": reveal === "seen" ? "" : undefined };
  const tags = (a: Area) => (
    <ul className={s.tags} role="list">
      {a.items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
  if (variant === "workflow") {
    return (
      <div ref={sheet} className={s.workflow} {...revealAttrs}>
        <p className={s.variantHead} aria-hidden="true">
          <span>{label}</span>
          <span>{areas.length} actions</span>
        </p>
        <ol className={s.variantList} role="list">
          {areas.map((a, i) => (
            <li key={a.title} className={s.entry}>
              <span className={s.glyph} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d={GLYPHS[i % GLYPHS.length]} />
                </svg>
              </span>
              <h3 className={s.entryTitle}>{a.title}</h3>
              <p className={s.entryText}>{a.text}</p>
              {tags(a)}
            </li>
          ))}
        </ol>
      </div>
    );
  }
  if (variant === "board") {
    const per = Math.ceil(areas.length / Math.max(1, columns.length));
    return (
      <div ref={sheet} className={s.board} {...revealAttrs}>
        {columns.map((c, ci) => (
          <section key={c} className={s.column}>
            <p className={s.columnHead}>
              <span>{c}</span>
            </p>
            <ul className={s.variantList} role="list">
              {areas.slice(ci * per, ci * per + per).map((a) => (
                <li key={a.title} className={s.entry}>
                  <h3 className={s.entryTitle}>{a.title}</h3>
                  <span className={s.cardColumn} aria-hidden="true">
                    {c}
                  </span>
                  <p className={s.entryText}>{a.text}</p>
                  {tags(a)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }
  if (variant !== "sheet") {
    return (
      <div ref={sheet} className={variant === "specimen" ? s.specimen : s.contents} {...revealAttrs}>
        <p className={s.variantHead} aria-hidden="true">
          <span>{label}</span>
          <span>{variant === "specimen" ? `${areas.length} parts` : "Contents"}</span>
        </p>
        <ol className={s.variantList} role="list">
          {areas.map((a) => (
            <li key={a.title} className={s.entry}>
              <h3 className={s.entryTitle}>{a.title}</h3>
              <p className={s.entryText}>{a.text}</p>
              {variant === "specimen" ? (
                tags(a)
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
