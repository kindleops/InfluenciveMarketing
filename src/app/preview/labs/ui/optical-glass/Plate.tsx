import type { CSSProperties } from "react";
import s from "./plate.module.css";

/* The backdrop for the optical glass demo: an original typographic plate
   with optical test patterns, so refraction has fine detail to act on.
   Everything is HTML, CSS and inline SVG; nothing is an image. */

const SPOKES = 36;
const STAR = Array.from({ length: SPOKES }, (_, i) => {
  if (i & 1) return "";
  const a0 = (i / SPOKES) * Math.PI * 2;
  const a1 = ((i + 1) / SPOKES) * Math.PI * 2;
  const p = (a: number) => `${(Math.cos(a) * 100).toFixed(2)} ${(Math.sin(a) * 100).toFixed(2)}`;
  return `M0 0L${p(a0)}A100 100 0 0 1 ${p(a1)}Z`;
}).join("");

const PITCHES = [12, 8, 6, 4, 3];
const SCALE = Array.from({ length: 24 }, (_, i) => i * 80);

export function SiemensStar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-104 -104 208 208" aria-hidden="true" focusable="false">
      <path d={STAR} fill="currentColor" />
      <circle r="100" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <circle r="34" fill="none" stroke="currentColor" strokeWidth="0.5" />
      <circle r="67" fill="none" stroke="currentColor" strokeWidth="0.5" />
    </svg>
  );
}

export function Plate({ tone, variant = "full" }: { tone: "paper" | "obsidian"; variant?: "full" | "mini" }) {
  if (variant === "mini") {
    return (
      <div className={`${s.plate} ${s.mini}`} data-tone={tone} role="img" aria-label="Example plate: the numerals 1.52 beside a Siemens star and line pairs">
        <span className={s.miniNum} aria-hidden="true">
          1.52
        </span>
        <SiemensStar className={s.miniStar} />
        <span className={s.miniBars} aria-hidden="true" />
      </div>
    );
  }
  return (
    <div
      className={s.plate}
      data-tone={tone}
      role="img"
      aria-label="Example plate: the numerals 1.52, the index of refraction of a crown glass, with a Siemens star, line-pair targets, a visible spectrum scale and a note on Snell's law"
    >
      <span className={s.ruler} aria-hidden="true" />
      <span className={s.scale} aria-hidden="true" />
      <span className={s.scaleNums} aria-hidden="true">
        {SCALE.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
      <p className={s.label} aria-hidden="true">
        <span>Plate II</span>
        <span>Refraction study</span>
        <span className={s.labelEnd}>Archivo 900 · wdth 125</span>
      </p>
      <p className={s.numerals} aria-hidden="true">
        1.52
      </p>
      <p className={s.caption} aria-hidden="true">
        n<sub>d</sub> of a typical crown glass, at 587.6 nm (the helium d line)
      </p>
      <figure className={s.star} aria-hidden="true">
        <SiemensStar />
        <figcaption>Siemens star · 36 spokes</figcaption>
      </figure>
      <div className={s.bars} aria-hidden="true">
        {PITCHES.map((p) => (
          <span key={p} style={{ "--pitch": `${p}px` } as CSSProperties}>
            <i />
            <b>{p} px</b>
          </span>
        ))}
      </div>
      <div className={s.spectrum} aria-hidden="true">
        <span className={s.band} />
        <span className={s.ticks}>
          <span>400</span>
          <span>500</span>
          <span>600</span>
          <span>700 nm</span>
        </span>
      </div>
      <p className={s.snell} aria-hidden="true">
        Light slows in glass. Where the edge curves, the surface tilts, the ray meets it at an angle, and Snell&rsquo;s law, n<sub>1</sub> sin θ<sub>1</sub> = n
        <sub>2</sub> sin θ<sub>2</sub>, turns it inward. Blue turns a little further than red.
      </p>
    </div>
  );
}
