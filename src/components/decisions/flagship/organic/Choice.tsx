"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import s from "./organic.module.css";

/*
 * A radio group drawn as ruled lines, with a bead in the chosen one: one tab
 * stop, arrow keys move and choose, Home and End jump.
 */
export function Choice<K extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { key: K; label: ReactNode; sub?: ReactNode; aside?: ReactNode }[];
  value: K;
  onChange: (k: K) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent) => {
    const i = options.findIndex((o) => o.key === value);
    let n = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % options.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + options.length) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].key);
    ref.current?.querySelectorAll<HTMLElement>("[role=radio]")[n]?.focus();
  };
  return (
    <div ref={ref} role="radiogroup" aria-label={label} className={s.choice} onKeyDown={move}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button key={String(o.key)} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} className={s.opt} onClick={() => onChange(o.key)}>
            <span className={s.bead} aria-hidden="true" />
            <span className={s.optMain}>
              <span className={s.optLabel}>{o.label}</span>
              {o.sub ? <span className={s.optSub}>{o.sub}</span> : null}
            </span>
            {o.aside != null ? <span className={s.optAside}>{o.aside}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
