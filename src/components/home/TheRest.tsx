"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Plus } from "@/components/optic/Plus";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./record.module.css";

/**
 * The record around its parts. On a phone two of them wait behind one button,
 * so the page stays a reasonable length in the hand; the words are in the page
 * either way, and from a tablet up everything stands open.
 */
export function Record({ label, font, children }: { label: string; font: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  /** Where the button stood when it was pressed. */
  const pressed = useRef<number | null>(null);

  /* What opens lies above the button, so the page goes to where it begins. What closes leaves the button under the finger. */
  useLayoutEffect(() => {
    const was = pressed.current;
    if (was === null) return;
    pressed.current = null;
    if (open) root.current!.querySelector("[data-later]")!.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    else window.scrollBy({ top: button.current!.getBoundingClientRect().top - was, behavior: "instant" });
  }, [open]);

  return (
    <article ref={root} className={`${font} ${s.record}`} aria-label={label} data-open={open || undefined}>
      {children}
      <button
        ref={button}
        type="button"
        className={s.more}
        aria-expanded={open}
        onClick={() => {
          pressed.current = button.current!.getBoundingClientRect().top;
          setOpen(!open);
        }}
      >
        {open ? "Show less of the record" : "Show the draft and the tests too"}
        <Plus />
      </button>
    </article>
  );
}
