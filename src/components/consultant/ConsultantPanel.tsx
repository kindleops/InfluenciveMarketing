"use client";

import { useEffect, useRef } from "react";
import { ConsultantChat } from "./ConsultantChat";
import s from "./consultant.module.css";

/** The slide-over: a modal dialog with focus kept inside, Escape to close, page scroll locked. */
export default function ConsultantPanel({ initialPrompt, onClose }: { initialPrompt?: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const f = Array.from(ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), textarea, input:not([tabindex='-1'])")).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className={s.layer}>
      <button type="button" className={s.scrim} aria-label="Close the consultant" tabIndex={-1} onClick={onClose} />
      <div ref={ref} className={s.sheet} role="dialog" aria-modal="true" aria-label="Solutions consultant">
        <ConsultantChat variant="panel" initialPrompt={initialPrompt} onClose={onClose} />
      </div>
    </div>
  );
}
