"use client";

import { useId, type CSSProperties } from "react";
import t from "./tool.module.css";

/** One of an instrument's inputs: a label, the value as it reads, and a slider under them. */
export function Field({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (n: number) => string;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const fill = `${(((value - min) / (max - min)) * 100).toFixed(1)}%`;
  return (
    <div className={t.field}>
      <label htmlFor={id} className={t.label}>
        {label}
      </label>
      <output htmlFor={id} className={t.value}>
        {format(value)}
      </output>
      <input
        id={id}
        className={t.range}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": fill } as CSSProperties}
      />
    </div>
  );
}
