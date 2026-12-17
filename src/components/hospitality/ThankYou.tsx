"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { heldStay, longDate } from "./stay";
import s from "./close.module.css";

/*
 * The last thing the house sends: Wrenmoor House's thank-you after the stay
 * (a fictional hotel and guest), drafted from the same guest record and
 * waiting for a signature. It reads the stay the booking example holds, so
 * the nights and the send date agree with the hero.
 *
 * Staged once when first seen: the envelope, then the letter settling onto
 * it under the lamp. Signing writes the name in. Without scripting, with
 * reduced motion, or when it is already in view at load, everything is
 * simply there and signing shows the name at once.
 */

const WORDS = ["no", "one night", "two nights", "three nights", "four nights", "five nights", "six nights", "seven nights"];

export function ThankYou() {
  const stay = useSyncExternalStore(heldStay.subscribe, heldStay.get, heldStay.server);
  const [signed, setSigned] = useState(false);
  const [stage, setStage] = useState<"rest" | "armed" | "seen">("rest");
  const root = useRef<HTMLElement>(null);
  const sendOn = longDate(stay.arrive + stay.nights + 1);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setStage("seen");
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    const frame = requestAnimationFrame(() => setStage((now) => (now === "rest" ? "armed" : now)));
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <article ref={root} className={s.desk} data-stage={stage} aria-label="Example: a thank-you letter from Wrenmoor House">
      <div className={s.envelope} aria-hidden="true">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none">
          <path d="M0.5 0.5 L50 34 L99.5 0.5" fill="none" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <div className={s.letter} data-signed={signed ? "" : undefined}>
        <header className={s.head}>
          <p className={s.mark}>Wrenmoor House</p>
          <p className={s.when}>After the stay, to send {sendOn}</p>
        </header>
        <div className={s.text}>
          <p>Dear Mrs Hart,</p>
          <p>
            Thank you for your {WORDS[stay.nights]} with us. We hope the garden side was as quiet as you remember it. Your notes are kept for next time, so supper will wait for you, without shellfish.
          </p>
        </div>
        <div className={s.sign}>
          <p className={s.name} aria-hidden={signed ? undefined : true}>
            <span>Anna</span>
          </p>
          <p className={s.role}>Anna, front of house</p>
        </div>
        {/* One button that changes its job, so focus stays on it. */}
        <div className={s.act}>
          <button type="button" className={signed ? s.quiet : s.primary} onClick={() => setSigned(!signed)}>
            {signed ? "Undo" : "Sign"}
          </button>
          {signed && <p className={s.by}>Signed. It goes on {sendOn}.</p>}
        </div>
        <p className="sr-only" role="status">
          {signed ? `Signed. The letter goes on ${sendOn}.` : ""}
        </p>
      </div>
    </article>
  );
}
