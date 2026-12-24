"use client";

import { prefersReducedMotion } from "@/lib/motion";
import { useEffect, useRef } from "react";
import { FIELDS, LINKS, MAKES, money, snap, type Key } from "./model";
import { useNumbers } from "./Numbers";
import { Sentence, Track } from "./Rate";
import s from "./dock.module.css";

/*
 * On a phone a rate opens here, under the thumb: the number, its line, and
 * the answer it moves. The page rolls so the figure being changed stays in
 * sight above it. It closes when the reader is done or has read on.
 */
export function Dock({ open, onClose }: { open: number | null; onClose: () => void }) {
  const { v, chain, slide } = useNumbers();
  const root = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (open === null) return;
    const dock = root.current!;
    const chainEl = document.getElementById("chain")!;
    const row = chainEl.querySelectorAll<HTMLElement>("ol > li")[open];
    dock.focus({ preventScroll: true });
    const r = row.getBoundingClientRect();
    const floor = window.innerHeight - dock.offsetHeight - 28;
    const by = r.bottom > floor ? r.bottom - floor : r.top < 80 ? r.top - 80 : 0;
    if (by) window.scrollBy({ top: by, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && close.current(), { rootMargin: "-80px 0px -200px" });
    io.observe(chainEl);
    return () => io.disconnect();
  }, [open]);

  if (open === null) return null;
  const keys: Key[] = MAKES[open] ?? ["deal"];
  const last = LINKS[LINKS.length - 1];
  return (
    <div
      ref={root}
      className={s.dock}
      role="group"
      aria-label={keys.map((k) => FIELDS[k].label).join(" and ")}
      tabIndex={-1}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <button type="button" className={s.done} onClick={onClose}>
        Done
      </button>
      {keys.map((k) => (
        <div key={k} className={s.rate} data-money={FIELDS[k].money ? "" : undefined}>
          <Sentence k={k} className={s.field} />
          <div className={s.line}>
            <button type="button" className={s.nudge} aria-label={`${FIELDS[k].label}, less`} onClick={() => slide(k, snap(k, v[k] - FIELDS[k].step))}>
              <svg viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 7h10" />
              </svg>
            </button>
            <Track k={k} full={k === "conversion" ? FIELDS.conversion.max : 100} className={s.track} />
            <button type="button" className={s.nudge} aria-label={`${FIELDS[k].label}, more`} onClick={() => slide(k, snap(k, v[k] + FIELDS[k].step))}>
              <svg viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 7h10M7 2v10" />
              </svg>
            </button>
          </div>
        </div>
      ))}
      <p className={s.answer}>
        {last.name} <b>{money(last.key, chain[last.key])}</b>
      </p>
    </div>
  );
}
