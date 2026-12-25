"use client";

import { useEffect, useRef } from "react";
import { ConsultantChat } from "./ConsultantChat";
import s from "./consultant.module.css";

/** The drawer: one sheet of smoked glass, a modal dialog with focus kept inside, Escape to close, page scroll locked. On a phone it ends above the keyboard. */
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
    const view = window.visualViewport;
    const fit = () => {
      ref.current?.style.setProperty("--view-h", `${view!.height}px`);
      ref.current?.style.setProperty("--view-top", `${view!.offsetTop}px`);
    };
    if (view) {
      fit();
      view.addEventListener("resize", fit);
      view.addEventListener("scroll", fit);
    }
    return () => {
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className={s.layer} data-lenis-prevent="">
      <button type="button" className={s.scrim} aria-label="Close the consultant" tabIndex={-1} onClick={onClose} />
      <div ref={ref} className={`glass ${s.sheet}`} data-level="3" data-liquid="deep" role="dialog" aria-modal="true" aria-label="Solutions consultant" tabIndex={-1}>
        <ConsultantChat variant="panel" initialPrompt={initialPrompt} onClose={onClose} />
      </div>
    </div>
  );
}
