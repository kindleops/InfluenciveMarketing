"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import s from "./bench.module.css";

/*
 * The bench: one sheet of the products' paper with a short index of choices
 * on one side and the chosen piece laid out on the other. Choosing swaps the
 * piece in place; the arrow keys move along the index. Every piece is in the
 * server HTML (the others are hidden), so it reads and indexes in full.
 */

export type BenchItem = {
  key: string;
  /** The choice, as it reads in the index. */
  name: string;
  /** One line under the choice in the index (wide screens only). */
  note?: string;
  /** The piece shown when this choice is made. */
  panel: ReactNode;
};

export function Bench({ label, items, initial = 0, flip = false }: { label: string; items: BenchItem[]; initial?: number; /** The index on the right. */ flip?: boolean }) {
  const [at, setAt] = useState(initial);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : d ? (at + d + items.length) % items.length : -1;
    if (to < 0) return;
    e.preventDefault();
    setAt(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className={s.bench} data-flip={flip || undefined}>
      <div className={s.index} role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKey}>
        {items.map((it, i) => (
          <button
            key={it.key}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-t-${i}`}
            aria-selected={i === at}
            aria-controls={`${id}-p-${i}`}
            tabIndex={i === at ? 0 : -1}
            className={s.choice}
            onClick={() => setAt(i)}
          >
            <span className={s.name}>{it.name}</span>
            {it.note && <span className={s.note}>{it.note}</span>}
          </button>
        ))}
      </div>
      {items.map((it, i) => (
        <div key={it.key} role="tabpanel" id={`${id}-p-${i}`} aria-labelledby={`${id}-t-${i}`} hidden={i !== at} className={s.panel} tabIndex={0}>
          {it.panel}
        </div>
      ))}
    </div>
  );
}

/** A closing line in a bench piece, set off by a hairline: how it is done, or how it was checked. */
export function BenchNote({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className={s.how}>
      <b>{label}</b> {children}
    </p>
  );
}
