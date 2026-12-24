"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { curly } from "./typeset";
import s from "./reading.module.css";

/*
 * The contents of a long page, in the sheet's margin: the section being read
 * is marked, and a hairline under the list fills as the reader goes. On a
 * phone the same links fold into one row at the top of the text.
 */
export function Toc({ label, items }: { label: string; items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [read, setRead] = useState(0);

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    if (!heads.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.28;
      let current = heads[0].id;
      for (const h of heads) if (h.getBoundingClientRect().top <= line) current = h.id;
      setActive(current);
      const sheet = heads[0].closest("[data-sheet]") as HTMLElement | null;
      if (sheet) {
        const r = sheet.getBoundingClientRect();
        const p = (window.innerHeight * 0.5 - r.top) / Math.max(1, r.height);
        setRead(Math.min(1, Math.max(0, p)));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items]);

  return (
    <>
      <nav className={s.toc} aria-label={label}>
        <p className={s.tocLabel}>{label}</p>
        <ol className={s.tocList} role="list">
          {items.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
                {curly(i.label)}
              </a>
            </li>
          ))}
        </ol>
        <div className={s.tocProgress} aria-hidden="true" style={{ "--read": read } as CSSProperties}>
          <i />
        </div>
      </nav>
      <details className={s.tocPhone}>
        <summary>
          {label}
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <ol role="list">
          {items.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`}>{curly(i.label)}</a>
            </li>
          ))}
        </ol>
      </details>
    </>
  );
}
