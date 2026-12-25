"use client";

import { useState } from "react";
import { Plus } from "./Plus";
import o from "./optic.module.css";

/*
 * Two buttons that open what the page already holds. The words are in the
 * HTML and the style sheet hides them, so without script they simply show.
 */

/** On a phone an area of the work is one line; this opens the text under it. */
export function AreaButton({ title, open: first }: { title: string; open?: boolean }) {
  const [open, setOpen] = useState(!!first);
  return (
    <button
      type="button"
      className={o.areaButton}
      aria-expanded={open}
      aria-label={title}
      onClick={(e) => {
        const on = !open;
        e.currentTarget.parentElement?.toggleAttribute("data-open", on);
        setOpen(on);
      }}
    >
      <Plus />
    </button>
  );
}

/** The links of a group past its first two lines. The first of them takes the focus when they come. */
export function More({ count, of }: { count: number; of: string }) {
  const [open, setOpen] = useState(false);
  if (open) return null;
  return (
    <li className={o.moreLinks}>
      <button
        type="button"
        aria-label={`${of}: ${count} more`}
        onClick={(e) => {
          const list = e.currentTarget.closest("ul");
          list?.setAttribute("data-open", "");
          list?.querySelector<HTMLElement>("[data-rest] a")?.focus();
          setOpen(true);
        }}
      >
        {count} more
      </button>
    </li>
  );
}
