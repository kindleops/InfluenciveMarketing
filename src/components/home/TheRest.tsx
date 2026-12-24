"use client";

import { useState, type ReactNode } from "react";
import { Plus } from "@/components/optic/Plus";
import s from "./record.module.css";

/**
 * The record around its parts. On a phone two of them wait behind one button,
 * so the page stays a reasonable length in the hand; the words are in the page
 * either way, and from a tablet up everything stands open.
 */
export function Record({ label, font, children }: { label: string; font: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <article className={`${font} ${s.record}`} aria-label={label} data-open={open || undefined}>
      {children}
      <button type="button" className={s.more} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Show less of the record" : "Show the draft and the tests too"}
        <Plus />
      </button>
    </article>
  );
}
