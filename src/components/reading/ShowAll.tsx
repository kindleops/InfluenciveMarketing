"use client";

import { useState } from "react";
import s from "./showall.module.css";

/*
 * A phone shows the first lines of a long table or list; this shows the rest.
 * Every line is in the HTML and the style sheet folds it, so nothing moves
 * when the script arrives and without script nothing is folded. The first new
 * line takes the focus.
 */
export function ShowAll({ label, name }: { label: string; name: string }) {
  const [open, setOpen] = useState(false);
  if (open) return null;
  return (
    <button
      type="button"
      className={s.all}
      aria-label={`${label}: ${name}`}
      onClick={(e) => {
        const long = e.currentTarget.closest(`.${s.long}`);
        long?.setAttribute("data-open", "");
        const first = long?.querySelector<HTMLElement>(`.${s.rest}`);
        const stop = first?.querySelector<HTMLElement>("a") ?? first;
        if (stop && stop === first) stop.tabIndex = -1;
        stop?.focus({ preventScroll: true });
        setOpen(true);
      }}
    >
      {label}
    </button>
  );
}
