"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   Small native form fields for the Labs tools: a range with a typed
   number beside it (each labelled), and a text field that only commits
   valid input while the visitor types. */

import { useId, useState, type CSSProperties } from "react";
import s from "./fields.module.css";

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
  track?: string;
  unit?: string;
}) {
  const id = useId();
  return (
    <div className={s.slider}>
      <label htmlFor={id} className={s.sliderLabel}>
        {label}
        {hint ? <span className={s.hint}>{hint}</span> : null}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={s.range}
        style={track ? ({ "--track": track } as CSSProperties) : undefined}
        aria-valuetext={`${+value.toFixed(digits)}${unit ? ` ${unit}` : ""}`}
      />
      <span className={s.numWrap}>
        <NumText value={value} onCommit={onChange} min={min} max={max} step={step} digits={digits} label={`${label}, typed value`} />
        {unit ? <span className={s.unit}>{unit}</span> : null}
      </span>
    </div>
  );
}
