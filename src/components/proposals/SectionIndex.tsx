"use client";

import { useEffect, useState } from "react";
import s from "./document.module.css";

type IndexPart = { id: string; label: string; sections: { id: string; label: string }[] };

/**
 * Sticky contents for the proposal (desktop). Plain anchor links that work
 * without JavaScript; with it, the section in view is marked as current.
 */
export function SectionIndex({ parts }: { parts: IndexPart[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const ids = parts.flatMap((p) => p.sections.map((x) => x.id));
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = ids.find((id) => seen.get(id));
        if (first) setActive(first);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [parts]);

  return (
    <nav className={s.index} aria-label="Proposal sections" data-noprint="">
      <p className={s.indexTitle}>Contents</p>
      <ol role="list">
        {parts.map((p, pi) => (
          <li key={p.id}>
            <a href={`#part-${p.id}`} className={s.indexPart}>
              <span aria-hidden="true">{String(pi + 1).padStart(2, "0")}</span>
              {p.label}
            </a>
            <ol role="list">
              {p.sections.map((x) => (
                <li key={x.id}>
                  <a href={`#${x.id}`} className={s.indexLink} aria-current={active === x.id ? "location" : undefined}>
                    {x.label}
                  </a>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}
