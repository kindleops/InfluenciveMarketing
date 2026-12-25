"use client";

import type { ReactNode } from "react";
import { Light } from "./Light";
import { useArrive } from "./useArrive";
import s from "./opening.module.css";

/* Both hours are here. Until they are, and if one never comes, it stays night and the note stays on. */
const lit = (el: HTMLElement) =>
  Promise.all(
    [...el.querySelectorAll<HTMLImageElement>("picture > img")].map((img) => (img.complete && img.naturalWidth > 0) || new Promise((done) => img.addEventListener("load", done, { once: true })))
  );

/*
 * The last word's picture: the opening's wall and pages once more. They
 * arrive as the page began, at night and with the office's note still on
 * them; then it is morning, and the note has been seen to. All of it was
 * read at the top of the page, so nobody hears it twice.
 */
export function Morning({ sheets, note }: { sheets: [ReactNode, ReactNode]; note: { by: string; text: string } }) {
  const { ref, mark } = useArrive<HTMLDivElement>(0.5, lit);
  return (
    <div ref={ref} {...mark} className={s.stage} aria-hidden="true" inert>
      <div className={s.scene}>
        <div className={s.hours}>
          <Light hour="night" className={s.light} />
          <Light hour="morning" className={`${s.light} ${s.dawn}`} />
        </div>
        <div className={s.sheets}>
          <div className={s.sheet} data-at="back">
            {sheets[0]}
          </div>
          <div className={s.sheet} data-at="front">
            {sheets[1]}
          </div>
          <div className={`${s.note} ${s.done}`}>
            <span className={s.noteText}>{note.text}</span>
            <span className={s.noteBy}>{note.by}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
