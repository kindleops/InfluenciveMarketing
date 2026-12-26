"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Plate, usePhase } from "../Plate";
import { arrows } from "./arrows";
import { Win } from "./Win";
import s from "./attribution.module.css";

/*
 * /guides/marketing-attribution-models: one customer's path, four touches
 * and a purchase, and how each rule-based model the guide describes shares
 * the credit for it. The shares are the models' own definitions, not data.
 */
const TOUCHES = [
  { name: "Social ad", sub: "First visit" },
  { name: "Organic search", sub: "Read a guide" },
  { name: "Email", sub: "Came back" },
  { name: "Brand search", sub: "Bought" },
];
const MODELS: { id: string; name: string; rule: string; w: number[] }[] = [
  { id: "last", name: "Last-click", rule: "All credit to the final touchpoint before conversion.", w: [0, 0, 0, 1] },
  { id: "first", name: "First-click", rule: "All credit to the first recorded touchpoint.", w: [1, 0, 0, 0] },
  { id: "linear", name: "Linear", rule: "Equal credit to every touchpoint in the path.", w: [0.25, 0.25, 0.25, 0.25] },
  { id: "decay", name: "Time-decay", rule: "More credit to touchpoints closer to the conversion.", w: [0.1, 0.2, 0.3, 0.4] },
  { id: "position", name: "Position-based", rule: "Most credit split between first and last touch, the rest across the middle.", w: [0.4, 0.1, 0.1, 0.4] },
];
const word = (w: number) => (w === 1 ? "All" : w === 0 ? "None" : w >= 0.4 ? "Most" : w >= 0.25 ? "A share" : "Some");

function Tool() {
  const phase = usePhase();
  const [at, setAt] = useState(0);
  const touched = useRef(false);
  const row = useRef<HTMLDivElement>(null);
  // Played once: last-click, then first-click, then linear, then position-based.
  useEffect(() => {
    if (touched.current) return;
    if (phase !== "b") {
      const raf = requestAnimationFrame(() => setAt(0));
      return () => cancelAnimationFrame(raf);
    }
    // Where less motion is asked for, the last of them stands at once.
    const seq = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? [4] : [1, 2, 4];
    const ids = seq.map((m, i) => window.setTimeout(() => !touched.current && setAt(m), 80 + i * 720));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [phase]);
  // Where the row of models is wider than the plate, it follows the choice.
  // Only the row moves, never the page.
  useEffect(() => {
    const el = row.current;
    const tab = el?.children[at];
    if (!el || !tab || el.scrollWidth <= el.clientWidth) return;
    const a = el.getBoundingClientRect();
    const b = tab.getBoundingClientRect();
    el.scrollTo({
      left: el.scrollLeft + b.left - a.left - (a.width - b.width) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [at]);
  const choose = useCallback((i: number) => {
    touched.current = true;
    setAt(i);
  }, []);
  const m = MODELS[at];
  return (
    <Win title="Attribution" meta="One customer’s path">
      <div ref={row} className={s.tabs} role="tablist" aria-label="Attribution model" onKeyDown={(e) => arrows(at, choose)(e)}>
        {MODELS.map((x, i) => (
          <button key={x.id} type="button" role="tab" aria-selected={at === i} className={s.tab} tabIndex={at === i ? 0 : -1} onClick={() => choose(i)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className={s.path} role="tabpanel" aria-label={`${m.name}: ${m.rule}`}>
        <ol className={s.touches} role="list">
          {TOUCHES.map((t, i) => (
            <li key={t.name} style={{ "--w": m.w[i] } as CSSProperties} data-zero={m.w[i] === 0 ? "" : undefined} data-full={m.w[i] === 1 ? "" : undefined}>
              <span className={s.col}>
                <span className={s.fill} />
              </span>
              <b>{t.name}</b>
              <span className={s.sub}>{t.sub}</span>
              <span className={s.word}>{word(m.w[i])}</span>
            </li>
          ))}
        </ol>
        <p className={s.rule}>{m.rule}</p>
      </div>
    </Win>
  );
}

export function AttributionPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="How each attribution model shares the credit for one purchase" caption="The same four touches. Only the model’s assumption changes." bare={bare}>
      <Tool />
    </Plate>
  );
}
