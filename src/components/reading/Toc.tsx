"use client";

import { useEffect, useRef, useState } from "react";
import { curly } from "./typeset";
import s from "./reading.module.css";

/*
 * The contents of a long page, as plain text beside it. The chapter being
 * read is in full ink; the list steps aside while something is set across
 * the whole page (data-wide). On a phone the same links wait behind one line
 * at the top of the text.
 */
export function Toc({ label, items }: { label: string; items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const [aside, setAside] = useState(false);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((x): x is HTMLElement => !!x);
    const wide = [...document.querySelectorAll<HTMLElement>("[data-sheet] [data-wide]")];
    if (!heads.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.32;
      let current = heads[0].id;
      for (const h of heads) if (h.getBoundingClientRect().top <= line) current = h.id;
      setActive(current);
      const box = nav.current?.getBoundingClientRect();
      if (!box?.height) return;
      setAside(
        wide.some((w) => {
          const r = w.getBoundingClientRect();
          return r.top < box.bottom + 24 && r.bottom > box.top - 24;
        }),
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items]);

  const links = (
    <ol role="list">
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
            {curly(i.label)}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <div className={s.side}>
        <nav ref={nav} className={s.toc} aria-label={label} data-aside={aside ? "" : undefined}>
          {links}
        </nav>
      </div>
      <details className={s.tocPhone}>
        <summary>
          {label}
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        {links}
      </details>
    </>
  );
}
