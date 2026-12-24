"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import s from "./brand.module.css";

/*
 * A section that waits behind its heading on a phone and simply stands open
 * everywhere else. The server sends it open, so the words are in the page
 * and readable without script. A link to the section opens it.
 */
const PHONE = "(max-width: 699px)";
const watch = (cb: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const usePhone = () =>
  useSyncExternalStore(
    watch,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );

export function Fold({ id, title, className, children }: { id: string; title: string; className?: string; children: ReactNode }) {
  const phone = usePhone();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const arrive = () => window.location.hash === `#${id}` && setOpen(true);
    const raf = requestAnimationFrame(arrive);
    window.addEventListener("hashchange", arrive);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", arrive);
    };
  }, [id]);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={s.fold} data-shut={phone && !open ? "" : undefined}>
      <h2 id={`${id}-title`} className={className}>
        {phone ? (
          <button type="button" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => setOpen(!open)}>
            {title}
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M7 1.5v11M1.5 7h11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        ) : (
          title
        )}
      </h2>
      <div id={`${id}-body`} hidden={phone && !open}>
        {children}
      </div>
    </section>
  );
}

/** Arriving on a phone, the first answer waits with the others, unless it is already being read. */
export function FirstAnswer() {
  useEffect(() => {
    if (!window.matchMedia(PHONE).matches) return;
    const first = document.querySelector<HTMLDetailsElement>("#faq details[open]");
    if (first && first.getBoundingClientRect().top > window.innerHeight) first.open = false;
  }, []);
  return null;
}
