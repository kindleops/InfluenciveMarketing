"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import o from "@/components/optic/optic.module.css";
import s from "./hub.module.css";

/*
 * The offer's index, alive in two small ways.
 *
 *  - Entry: when it first comes into view, its stages are set down one after
 *    another, 55ms apart. An index already on screen at load, or a visitor who
 *    prefers reduced motion, simply sees it there; without script it is there
 *    too.
 *  - A pointer or focus on a service lights the services shown with it in
 *    the map above, and the foot names that moment, with a button that takes
 *    the visitor to it (the map listens for "hub:show").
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
    <div ref={root} className={s.index} data-entry={entry} data-held={hint ? "" : undefined} onPointerOver={(e) => read(e.target)} onFocus={(e) => read(e.target)}>
      {children}
      <div className={s.foot}>
        <p className={o.body}>{hint ? `${hint.name} is at work at the top of the page, under ${hint.label}.` : null}</p>
        <button type="button" className={`${o.link} ${s.show}`} onClick={show}>
          {hint ? `Show ${hint.label}` : "Back to the services at work"}
        </button>
      </div>
    </div>
  );
}
