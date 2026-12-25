"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import s from "./handed.module.css";

/*
 * What a client is handed: the names in large type, and beside them the thing
 * itself on one sheet of paper, one at a time. On a phone each name opens over
 * its own sheet. Everything is in the HTML; without script it is all open.
 */
export type Piece = { key: string; title: string; text: string; piece: ReactNode };

export function Handed({ pieces }: { pieces: readonly Piece[] }) {
  const [at, setAt] = useState(0);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const from = useRef<number | null>(null);

  /* A sheet that closes above the finger must not carry the name away from under it. */
  useLayoutEffect(() => {
    const top = names.current[at]?.getBoundingClientRect().top;
    if (from.current !== null && top !== undefined && Math.abs(top - from.current) > 1) window.scrollBy({ top: top - from.current, behavior: "instant" });
    from.current = null;
  }, [at]);

  return (
    <ul className={s.handed} role="list">
      {pieces.map((p, i) => (
        <li key={p.key} data-on={at === i ? "" : undefined}>
          <h3>
            <button
              ref={(el) => {
                names.current[i] = el;
              }}
              type="button"
              aria-expanded={at === i}
              aria-controls={`handed-${p.key}`}
              onClick={(e) => {
                from.current = e.currentTarget.getBoundingClientRect().top;
                setAt(i);
              }}
            >
              {p.title}
              <svg viewBox="0 0 14 14" aria-hidden="true">
                <path d="M7 1v12M1 7h12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </h3>
          <div id={`handed-${p.key}`} className={s.sheet} data-piece={p.key}>
            <div className={s.piece}>{p.piece}</div>
            <p>{p.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
