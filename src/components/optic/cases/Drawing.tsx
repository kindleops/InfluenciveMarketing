"use client";

import { useState } from "react";
import { Slider } from "../controls";
import o from "../optic.module.css";
import s from "./reivesti.module.css";

/*
 * A small version of the idea, made for this page: three numbers, and the
 * front, the floor and the site are drawn from them. All lengths are feet.
 */
const STORY = 10.5;
const f = (n: number) => Math.round(n * 100) / 100;

/** The front, standing on its own ground line at y = 0; up is negative. */
function Front({ stories, wide }: { stories: number; wide: number }) {
  const bays = Math.max(2, Math.round(wide / 12));
  const bay = wide / bays;
  const door = Math.floor(bays / 2);
  const high = stories * STORY;
  return (
    <g transform={`translate(${f(50 - wide / 2)} 56)`}>
      <path d={`M0 0V${-high}H${wide}V0`} className={s.wall} />
      <path d={`M-1.6 ${-high}h${wide + 3.2}l-1.6 -3.4H0z`} className={s.wall} />
      {Array.from({ length: stories }, (_, k) => (
        <g key={k} transform={`translate(0 ${f(-k * STORY)})`}>
          {k > 0 && <path d={`M0 0H${wide}`} className={s.fine} />}
          {Array.from({ length: bays }, (_, b) => {
            const x = f(b * bay + bay / 2);
            if (k === 0 && b === door)
              return (
                <g key={b}>
                  <path d={`M${x - 1.8} 0v-7.6h3.6V0M${x - 2.8} -7.6h5.6`} className={s.wall} />
                  <circle cx={x + 1.1} cy={-3.5} r={0.28} className={s.fine} />
                </g>
              );
            return (
              <g key={b}>
                <path d={`M${x - 2.2} -3h4.4v-4.6h-4.4zM${x - 2.8} -3h5.6`} className={s.wall} />
                <path d={`M${x} -3v-4.6M${x - 2.2} -5.3h4.4`} className={s.fine} />
              </g>
            );
          })}
        </g>
      ))}
      {/* What the record says, drawn as a surveyor would. */}
      <path d={`M0 3.4v2.8M${wide} 3.4v2.8M0 4.8H${wide}`} className={s.mark} />
      <path d={`M${wide + 3} 0h2.8M${wide + 3} ${-high}h2.8M${wide + 4.4} 0V${-high}`} className={s.mark} />
    </g>
  );
}

/** One floor, seen from above, in a frame of 80 by 50. */
function Floor({ wide, deep }: { wide: number; deep: number }) {
  const W = wide;
  const D = deep;
  return (
    <g transform={`translate(${f(40 - W / 2)} ${f(25 - D / 2)})`}>
      <path d={`M0 ${f(D * 0.62)}V0H${W}V${D}H0V${f(D * 0.62 + 3)}`} className={s.thick} />
      <path d={`M${f(W * 0.52)} 0v${f(D * 0.34)}M${f(W * 0.52)} ${f(D * 0.34 + 3)}V${D}M0 ${f(D * 0.55)}h${f(W * 0.2)}M${f(W * 0.2 + 4)} ${f(D * 0.55)}H${f(W * 0.52)}M${f(W * 0.52)} ${f(D * 0.66)}h${f(W * 0.16)}M${f(W * 0.68 + 3)} ${f(D * 0.66)}H${W}`} className={s.wall} />
      <path d={`M0 ${f(D * 0.62)}h3a3 3 0 0 1 -3 3`} className={s.fine} />
      <path d={`M${f(W * 0.14)} ${f(D * 0.12)}h${f(W * 0.24)}v3.2h${f(-W * 0.24)}zM${f(W * 0.74)} ${f(D * 0.1)}h6v6.6h-6zM${f(W * 0.74)} ${f(D * 0.1 + 2)}h6M2 ${f(D - 2.6)}h${f(W * 0.3)}`} className={s.fine} />
      <circle cx={f(W * 0.36)} cy={f(D * 0.79)} r={f(Math.min(2.4, D * 0.09))} className={s.fine} />
      <path d={`M${f(W * 0.8)} ${f(D * 0.9)}h${f(W * 0.15)}v${f(-D * 0.12)}h${f(-W * 0.15)}z`} className={s.fine} />
    </g>
  );
}

/** The lot, 110 by 70, with the house where the setbacks put it. */
function Site({ wide, deep }: { wide: number; deep: number }) {
  const x = f(55 - wide / 2);
  return (
    <g>
      <path d="M3 3h104v56H3z" className={s.lot} />
      <path d={`M${x} 12h${wide}v${deep}H${x}zM${f(x + wide / 2 - 2)} ${f(12 + deep)}V65M${f(x + wide / 2 + 2)} ${f(12 + deep)}V65`} className={s.wall} />
      <path d={`M${x} 12L${f(x + wide)} ${f(12 + deep)}M${f(x + wide)} 12L${x} ${f(12 + deep)}`} className={s.fine} />
      <path d="M0 65h110M0 69.4h110" className={s.fine} />
    </g>
  );
}

export function Drawing() {
  const [stories, setStories] = useState(3);
  const [wide, setWide] = useState(40);
  const [deep, setDeep] = useState(30);
  const says = `${stories} ${stories === 1 ? "story" : "stories"}, ${wide} feet wide and ${deep} feet deep`;
  return (
    <div className={`${o.wrap} ${s.drawing}`}>
      <div className={s.drawingWords}>
        <h2 id="drawing-title" className={o.headline}>
          Change the record and the house redraws
        </h2>
        <p className={o.lede}>Reivesti draws the front, a floor plan and a site diagram for each listing. This small version shows the idea.</p>
      </div>
      <div className={s.sheet}>
        <svg viewBox="8 9 84 55" role="img" aria-label={`The front of a house, ${says}`} className={s.front}>
          <path d="M0 56h100" className={s.wall} />
          <Front stories={stories} wide={wide} />
        </svg>
        <svg viewBox="0 0 80 50" role="img" aria-label={`Its floor plan, ${wide} by ${deep} feet`}>
          <Floor wide={wide} deep={deep} />
        </svg>
        <svg viewBox="0 0 110 70" role="img" aria-label="The house on its lot">
          <Site wide={wide} deep={deep} />
        </svg>
      </div>
      <div className={s.record}>
        <Slider label="Stories" value={stories} min={1} max={4} onChange={setStories} />
        <Slider label="Width" value={wide} min={24} max={60} step={2} format={(n) => `${n} feet`} onChange={setWide} />
        <Slider label="Depth" value={deep} min={20} max={40} step={2} format={(n) => `${n} feet`} onChange={setDeep} />
        <p>
          <span>Floor area</span>
          <output aria-live="polite">{(stories * wide * deep).toLocaleString("en-US")} square feet</output>
        </p>
      </div>
      <p className={o.small}>Drawn on this page from three example numbers. Reivesti’s own drawings are in the screens.</p>
    </div>
  );
}
