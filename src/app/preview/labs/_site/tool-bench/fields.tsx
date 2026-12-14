"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   Native form fields for the Labs tools: a range with a typed number beside
   it (each labelled), and a number field that only commits valid input while
   the visitor types. As in desktop creative software, the slider's label can
   also be dragged sideways with a mouse or pen to scrub the value (Shift for
   fine steps); the range and the number field stay the keyboard and touch
   controls. */

import { useId, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import s from "./fields.module.css";

const roundTo = (v: number, step: number, digits: number) => +(Math.round(v / step) * step).toFixed(digits);

export function NumText({
  value,
  onCommit,
  min,
  max,
  step,
  digits,
  label,
  id,
  className,
}: {
  value: number;
  onCommit: (n: number) => void;
  min: number;
  max: number;
  step: number;
  digits: number;
  label?: string;
  id?: string;
  className?: string;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      id={id}
      aria-label={label}
      className={className ?? s.num}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      value={text ?? String(+value.toFixed(digits))}
      onFocus={(e) => {
        setText(String(+value.toFixed(digits)));
        e.currentTarget.select();
      }}
      onBlur={() => setText(null)}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value.replace(",", "."));
        if (e.target.value.trim() !== "" && Number.isFinite(n)) onCommit(Math.min(max, Math.max(min, n)));
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        const d = (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1);
        const n = Math.min(max, Math.max(min, +(value + d).toFixed(digits)));
        onCommit(n);
        setText(String(n));
      }}
    />
  );
}

export function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  digits,
  onChange,
  track,
  thumb,
  unit,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  digits: number;
  onChange: (n: number) => void;
  /** A CSS gradient for the track: a colour track is drawn thicker and without a fill. */
  track?: string;
  /** Fill of the thumb, for colour sliders: the colour the value makes. */
  thumb?: string;
  unit?: string;
}) {
  const id = useId();
  const scrub = useRef<{ x: number; v: number; on: boolean; id: number } | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const pct = Math.min(1, Math.max(0, (value - min) / (max - min)));

  const onDown = (e: RPointerEvent<HTMLLabelElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    scrub.current = { x: e.clientX, v: value, on: false, id: e.pointerId };
  };
  const onMove = (e: RPointerEvent<HTMLLabelElement>) => {
    const sc = scrub.current;
    if (!sc) return;
    const dx = e.clientX - sc.x;
    if (!sc.on) {
      if (Math.abs(dx) < 4) return;
      sc.on = true;
      e.currentTarget.setPointerCapture(sc.id);
      setScrubbing(true);
    }
    // 240 px of travel crosses the whole range; Shift is ten times finer.
    const per = (max - min) / (e.shiftKey ? 2400 : 240);
    onChange(Math.min(max, Math.max(min, roundTo(sc.v + dx * per, step, digits))));
  };
  const onUp = (e: RPointerEvent<HTMLLabelElement>) => {
    const sc = scrub.current;
    scrub.current = null;
    if (sc?.on) {
      e.preventDefault();
      setScrubbing(false);
    }
  };

  return (
    <div className={s.slider} data-colour={track ? "" : undefined} data-scrubbing={scrubbing ? "" : undefined}>
      <label
        htmlFor={id}
        className={s.sliderLabel}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={(e) => {
          if (scrubbing) e.preventDefault();
        }}
      >
        <span className={s.labelText}>{label}</span>
        {hint ? <span className={s.hint}>{hint}</span> : null}
      </label>
      <span className={s.numWrap}>
        <NumText value={value} onCommit={onChange} min={min} max={max} step={step} digits={digits} label={`${label}, typed value`} />
        {unit ? <span className={s.unit}>{unit}</span> : null}
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={s.range}
        style={{ "--pct": `${(pct * 100).toFixed(2)}%`, ...(track ? { "--track": track } : null), ...(thumb ? { "--thumb": thumb } : null) } as CSSProperties}
        aria-valuetext={`${+value.toFixed(digits)}${unit ? ` ${unit}` : ""}`}
      />
    </div>
  );
}
