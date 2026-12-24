"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Plus } from "./Plus";
import o from "./optic.module.css";

type Props = {
  id: string;
  title: string;
  /** The heading's own type. */
  className?: string;
  section?: string;
  /** Inside a room that already carries the id and the label: only the heading and its body. */
  bare?: boolean;
  children: ReactNode;
};

/**
 * A section that waits behind its heading on a phone and simply stands open
 * everywhere else. The style sheet folds it, so nothing moves when the script
 * arrives; without script it stays open, and a link to it finds it open.
 */
export function Fold({ id, title, className = "", section = "", bare, children }: Props) {
  const [open, setOpen] = useState<boolean>();

  useEffect(() => {
    const arrive = () => window.location.hash === `#${id}` && setOpen(true);
    const raf = requestAnimationFrame(arrive);
    window.addEventListener("hashchange", arrive);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", arrive);
    };
  }, [id]);

  const Tag = bare ? "div" : "section";
  return (
    <Tag {...(bare ? {} : { id, "aria-labelledby": `${id}-title` })} className={`${o.fold} ${section}`} data-open={open}>
      <div className={o.foldHead}>
        <h2 id={`${id}-title`} className={className}>
          {title}
        </h2>
        <button type="button" aria-expanded={!!open} aria-controls={`${id}-body`} aria-labelledby={`${id}-title`} onClick={() => setOpen(!open)}>
          <Plus />
        </button>
      </div>
      <div id={`${id}-body`} className={o.foldBody}>
        {children}
      </div>
    </Tag>
  );
}
