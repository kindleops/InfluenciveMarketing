"use client";
/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * "Move the cut": a plan with a section line you can move (a native range
 * input, or drag on the plan), and the section redrawn live from the same
 * building model. The rooms the cut passes through are listed in text, so
 * the drawing has a plain-language equivalent. No animation: it is a direct
 * manipulation, identical with reduced motion. */

import { useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { Drawing } from "../drawing/svg";
import { BUILDINGS } from "../drawing/examples";
import { footprint } from "../drawing/measure";
import { S, plan, section } from "../drawing/views";
import s from "../home.module.css";

export function SectionCut({ building = "the-weighhouse" }: { building?: string }) {
  const b = BUILDINGS[building];
  const fp = footprint(b);
  const min = Math.ceil((fp.y[0] + 0.4) * 10) / 10;
  const max = Math.floor((fp.y[1] - 0.4) * 10) / 10;
  const [c, setC] = useState(b.cut);
  const id = useId();
  const planRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const planView = useMemo(() => plan(b, 0, { sectionY: c }), [b, c]);
  const sectionView = useMemo(() => section(b, c), [b, c]);
  const through = [...new Set(b.rooms.filter((r) => !r.note && r.y[0] <= c && r.y[1] >= c).map((r) => r.name))];
  const hasNew = b.solids.some((e) => e.isNew && e.y[0] <= c && e.y[1] >= c);

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const svg = planRef.current?.querySelector("svg");
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const [, vy, , vh] = planView.box;
    const userY = vy + ((e.clientY - r.top) / r.height) * vh;
    const m = Math.round((-userY / S) * 10) / 10;
    setC(Math.min(max, Math.max(min, m)));
  };

  return (
    <div className={s.cut}>
      <div
        ref={planRef}
        className={s.cutPlan}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Drawing view={planView} id={`${id}-plan`} label={`${b.name}, ground floor plan, with the section line ${c.toFixed(1)} metres from the south wall`} />
      </div>
      <div className={s.cutSide}>
        <div className={s.cutControl}>
          <label htmlFor={`${id}-range`} className={s.cutLabel}>
            Section line A–A
          </label>
          <input
            id={`${id}-range`}
            type="range"
            min={min}
            max={max}
            step={0.1}
            value={c}
            onChange={(e) => setC(Number(e.target.value))}
            aria-valuetext={`${c.toFixed(1)} metres from the south wall`}
          />
          {/* The slider already speaks this value (aria-valuetext); hidden here so it is not read twice while dragging. */}
          <output htmlFor={`${id}-range`} className={s.cutValue} aria-hidden="true">
            {c.toFixed(1)} m <span>from the south wall</span>
          </output>
        </div>
        <div className={s.cutDrawing}>
          <Drawing view={sectionView} id={`${id}-section`} label={`${b.name}, section A–A at ${c.toFixed(1)} metres`} />
        </div>
        <p className={s.cutText}>
          Cutting through {through.length ? through.join(", ") : "no rooms"}.{" "}
          {hasNew ? <span className={s.cutNew}>New work is cut here and drawn in red.</span> : "Only the existing building is cut here."}
        </p>
      </div>
    </div>
  );
}
