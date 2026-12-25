"use client";

import { useId, useState, type ReactNode } from "react";
import o from "../optic.module.css";
import r from "./rest.module.css";

/** The rest of a text. It stands open; on a phone it waits behind one line. Without script it is open there too. */
export function Rest({ className = "", more = "Read the rest", flat, children }: { className?: string; more?: string; /** Off a phone its children stand in the parent’s own layout. */ flat?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`${className} ${r.rest}`} data-open={open || undefined} data-flat={flat || undefined}>
      <button type="button" className={o.link} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? "Show less" : more}
      </button>
      <div id={id} data-rest="">{children}</div>
    </div>
  );
}
