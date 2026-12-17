"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { reduced } from "./film";
import s from "./lower.module.css";

/*
 * The company pages' lower run, each part a composed object rather than a
 * stack of cards:
 *   Sheet   a ruled sheet of the products' paper, a row per item, settling
 *           in as it is seen; rows that link answer the pointer.
 *   Track   a sequence of steps on one line that draws itself when seen;
 *           a step can be opened on its own.
 *   Asks    a buyer's words on one side, where we would start on the other,
 *           switched by the words themselves.
 * Every word is in the server HTML; the motion only reveals.
 */

/** Marks the element once it is seen (a third of it in view), unless it already is or motion is reduced. */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<"" | "waiting" | "seen">("");
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    const raf = requestAnimationFrame(() => setState("waiting"));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        setState("seen");
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);
  return [ref, state] as const;
}

export type SheetRow = { title: string; text: ReactNode; more?: ReactNode; href?: string; cta?: string };

export function Sheet({ columns, rows, foot }: { columns: [string, string, string?]; rows: SheetRow[]; foot?: ReactNode }) {
  const [ref, state] = useSeen<HTMLDivElement>();
  const three = columns.length === 3 && !!columns[2];
  return (
    <div ref={ref} className={s.sheet} data-three={three || undefined} data-reveal={state ? "" : undefined} data-seen={state === "seen" ? "" : undefined}>
      <p className={s.sheetHead} aria-hidden="true">
        {columns.filter(Boolean).map((c) => (
          <span key={c}>{c}</span>
        ))}
      </p>
      <ul className={s.rows} role="list">
        {rows.map((r, i) => (
          <li key={r.title} className={s.row} style={{ "--i": i } as CSSProperties}>
            <h3 className={s.rowTitle}>{r.href ? <Link href={r.href}>{r.title}</Link> : r.title}</h3>
            <p className={s.rowText}>{r.text}</p>
            {three && <p className={s.rowMore}>{r.more}</p>}
            {r.href && (
              <span className={s.rowGo} aria-hidden="true">
                {r.cta ?? "Open"}
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                  <path d="M1 7h11.2M7.6 2.2 12.4 7l-4.8 4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </li>
        ))}
      </ul>
      {foot && <p className={s.sheetFoot}>{foot}</p>}
    </div>
  );
}

export function Track({ steps, label }: { steps: { title: string; detail: string }[]; label: string }) {
  const [ref, state] = useSeen<HTMLOListElement>();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol ref={ref} className={s.track} aria-label={label} tabIndex={0} data-reveal={state ? "" : undefined} data-seen={state === "seen" ? "" : undefined} style={{ "--n": steps.length } as CSSProperties}>
      {steps.map((x, i) => (
        <li key={x.title} className={s.step} data-open={open === i || undefined} style={{ "--i": i } as CSSProperties} onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen(null)}>
          <span className={s.node} aria-hidden="true" />
          <h3 className={s.stepTitle}>{x.title}</h3>
          <p className={s.stepText}>{x.detail}</p>
        </li>
      ))}
    </ol>
  );
}

export function Asks({ items, label = "Where we would start" }: { items: { q: string; a: string }[]; label?: string }) {
  const [on, setOn] = useState(0);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const pick = (i: number) => {
    if (i === on) return;
    setOn(i);
    if (!reduced()) panel.current?.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
  };
  return (
    <div className={s.asks}>
      <div className={s.askList} role="tablist" aria-label="What buyers tell us" aria-orientation="vertical">
        {items.map((x, i) => (
          <button
            key={x.q}
            type="button"
            role="tab"
            id={`${id}-t${i}`}
            aria-selected={on === i}
            aria-controls={`${id}-p${i}`}
            tabIndex={on === i ? 0 : -1}
            className={s.ask}
            onClick={() => pick(i)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (on + d + items.length) % items.length;
              pick(n);
              (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
            }}
          >
            “{x.q}”
          </button>
        ))}
      </div>
      <div ref={panel} className={s.answer}>
        {items.map((x, i) => (
          <div key={x.q} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={on !== i}>
            <p className={s.answerLabel}>{label}</p>
            <p className={s.answerText}>{x.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
