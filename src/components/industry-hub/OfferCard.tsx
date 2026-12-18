"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./hub.module.css";
import hp from "./premium.module.css";

/*
 * The offer's menu card, alive in two small ways.
 *
 *  - Entry: when the card first comes into view, its courses are set down
 *    one after another, 55ms apart. A card already on screen at load, or
 *    a visitor who prefers reduced motion, simply sees it there; without
 *    script it is there too.
 *  - A pointer or focus on a service lights the services shown with it in
 *    the map above, and the card's foot names that moment, with a button
 *    that takes the visitor to it (the map listens for "hub:show").
 */

export type OfferWhere = Record<string, { id: string; label: string }>;
export const HUB_SHOW = "hub:show";

export function OfferCard({ where, children }: { where: OfferWhere; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [entry, setEntry] = useState<"rest" | "armed" | "seen">("rest");
  const [hint, setHint] = useState<{ name: string; id: string; label: string } | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setEntry("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setEntry("seen");
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The services that share the named moment are lit together.
  useEffect(() => {
    root.current?.querySelectorAll<HTMLElement>("a[data-moment]").forEach((a) => {
      a.toggleAttribute("data-lit", hint !== null && a.dataset.moment === hint.id);
    });
  }, [hint]);

  const read = (t: EventTarget) => {
    const a = (t as HTMLElement).closest?.<HTMLElement>("a[data-service]");
    const w = a?.dataset.service ? where[a.dataset.service] : undefined;
    if (a && w) setHint({ name: a.textContent?.trim() ?? "", ...w });
  };

  const show = () => window.dispatchEvent(new CustomEvent(HUB_SHOW, { detail: { id: hint?.id } }));

  return (
    <div ref={root} className={`${s.card} ${hp.card}`} data-spot="" data-entry={entry} onPointerOver={(e) => read(e.target)} onFocus={(e) => read(e.target)}>
      {children}
      <div className={s.cardFoot}>
        <p className={s.cardHint}>
          {hint ? (
            <>
              {hint.name}: at work in the map above, in <b>{hint.label}</b>.
            </>
          ) : (
            "Every course is at work in the map above."
          )}
        </p>
        <button type="button" className={s.cardShow} onClick={show}>
          {hint ? `Show ${hint.label}` : "Back to the map"}
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 11V1.8M1.8 6 6 1.8 10.2 6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
