"use client";

import { useEffect, useState } from "react";
import o from "@/components/optic/optic.module.css";
import s from "./lower.module.css";

/*
 * A checklist that keeps its ticks on this device. The list is in the HTML
 * and is native checkboxes; script only remembers and counts.
 */
export function Checklist({ items, storageKey, label, done, wide }: { items: string[]; storageKey: string; label?: string; done: string; wide?: boolean }) {
  const [ticked, setTicked] = useState<boolean[]>(() => items.map(() => false));
  // In a hand the list begins with four lines; the rest come on request.
  const [all, setAll] = useState(items.length < 6);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`decisions:${storageKey}`) ?? "null");
      if (Array.isArray(saved) && saved.length === items.length) {
        const raf = requestAnimationFrame(() => setTicked(saved.map(Boolean)));
        return () => cancelAnimationFrame(raf);
      }
    } catch {}
  }, [storageKey, items.length]);
  const flip = (i: number) =>
    setTicked((t) => {
      const next = t.map((v, j) => (j === i ? !v : v));
      try {
        localStorage.setItem(`decisions:${storageKey}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  return (
    <div className={s.check}>
      <div className={s.checkHead}>
        {label && <h3 className={o.sub}>{label}</h3>}
        <p className={`${o.small} ${o.num}`} aria-live="polite">
          {ticked.filter(Boolean).length} of {items.length} {done}
        </p>
      </div>
      <ul role="list" data-wide={wide ? "" : undefined} data-short={all ? undefined : ""}>
        {items.map((it, i) => (
          <li key={it}>
            <label>
              <input type="checkbox" checked={ticked[i]} onChange={() => flip(i)} />
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.4 6.4 5 8.8l4.7-5.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{it}</span>
            </label>
          </li>
        ))}
      </ul>
      {!all && (
        <button
          type="button"
          className={s.showAll}
          onClick={(e) => {
            const fifth = e.currentTarget.parentElement?.querySelectorAll("input")[4];
            setAll(true);
            requestAnimationFrame(() => fifth?.focus());
          }}
        >
          Show all {items.length}
        </button>
      )}
    </div>
  );
}
