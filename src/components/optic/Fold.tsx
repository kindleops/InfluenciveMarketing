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

/* Runs while the page is being read, before the section is first drawn, so a direct link does not push the page about. */
const arrive = (id: string) => `location.hash==="#${id}"&&(document.currentScript.parentNode.dataset.open="true")`;

/**
 * A section that waits behind its heading on a phone and simply stands open
 * everywhere else. The style sheet folds it, so nothing moves when the script
 * arrives; without script it stays open, and a link to it finds it open.
 */
export function Fold({ id, title, className = "", section = "", bare, children }: Props) {
  const [open, setOpen] = useState<boolean>();

  useEffect(() => {
    const named = () => window.location.hash === `#${id}` && setOpen(true);
    const raf = requestAnimationFrame(named);
    window.addEventListener("hashchange", named);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", named);
    };
  }, [id]);

  const Tag = bare ? "div" : "section";
  return (
    <Tag {...(bare ? {} : { id, "aria-labelledby": `${id}-title` })} className={`${o.fold} ${section}`} data-open={open} suppressHydrationWarning>
      <div className={o.foldHead}>
        <h2 id={`${id}-title`} className={className}>
          {title}
        </h2>
        <button type="button" aria-expanded={!!open} aria-controls={`${id}-body`} aria-labelledby={`${id}-title`} onClick={() => setOpen(!open)}>
          <Plus />
        </button>
      </div>
      {/* React renders no running script on a client-side visit; there the effect above opens the section. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: arrive(id) }}
      />
      <div id={`${id}-body`} className={o.foldBody}>
        <div>{children}</div>
      </div>
    </Tag>
  );
}
