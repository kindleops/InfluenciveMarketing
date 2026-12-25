"use client";

import { useState, type ReactNode } from "react";
import { Plus } from "@/components/optic/Plus";
import s from "./lower.module.css";

/**
 * A secondary list under its heading. On a phone it waits behind that
 * heading; everywhere else, and without script, it simply stands open.
 */
export function Tuck({ id, title, level: Tag = "h3", className, children }: { id: string; title: string; level?: "h2" | "h3"; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={s.tuck} data-open={open ? "" : undefined}>
      <div className={s.tuckHead}>
        <Tag id={`${id}-title`} className={className}>
          {title}
        </Tag>
        <button type="button" aria-expanded={open} aria-controls={`${id}-body`} aria-labelledby={`${id}-title`} onClick={() => setOpen(!open)}>
          <Plus />
        </button>
      </div>
      <div id={`${id}-body`} className={s.tuckBody}>
        {children}
      </div>
    </div>
  );
}
