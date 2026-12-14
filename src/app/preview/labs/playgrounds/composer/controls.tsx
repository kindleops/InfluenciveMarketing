"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { rovingIndex } from "@/labs/lib/ascervon-motion";
import type { PropSpec, PropValue } from "@/labs/composer/registry";
import s from "./composer.module.css";

/* Composer controls: native inputs, values printed beside sliders, and one
   renderer that turns a registry prop spec into its control. */

export function Segments<V extends string>({
  label,
  options,
  value,
  onChange,
  hint,
  columns,
  variant = "segments",
  manual = false,
}: {
  label: string;
  options: readonly { v: V; label: string; note?: string; icon?: ReactNode }[];
  value: V | null;
  onChange: (v: V) => void;
  hint?: ReactNode;
  columns?: number;
  /** "tiles": a picture above each label; "list": one row per option, picture at the start. */
  variant?: "segments" | "tiles" | "list";
  /** Arrow keys move focus only; Enter or Space applies. For choices that replace work (the compositions). */
  manual?: boolean;
}) {
  const id = useId();
  const current = Math.max(
    0,
    options.findIndex((o) => o.v === value),
  );
  const [focusIdx, setFocusIdx] = useState<number | null>(null);
  const stop = manual && focusIdx !== null ? focusIdx : current;
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const from = manual ? Math.max(0, Array.from(e.currentTarget.querySelectorAll('[role="radio"]')).indexOf(document.activeElement as Element)) : current;
    const n = rovingIndex(e.key, from, options.length);
    if (n < 0) return;
    e.preventDefault();
    if (manual) setFocusIdx(n);
    else onChange(options[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.field}>
      <span id={id} className={s.label}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={s.segments}
        data-variant={variant}
        style={{ gridTemplateColumns: variant === "list" ? undefined : `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}
        onKeyDown={onKeys}
      >
        {options.map((o, i) => (
          <button key={o.v} type="button" role="radio" aria-checked={o.v === value} tabIndex={i === stop ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)} onBlur={manual ? () => setFocusIdx(null) : undefined}>
            {o.icon ?? null}
            <span className={s.segText}>
              <span className={s.segLabel}>{o.label}</span>
              {o.note ? <span className={s.segNote}>{o.note}</span> : null}
            </span>
          </button>
        ))}
      </div>
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function Range({
  label,
  min,
  max,
  step,
  value,
  unit,
  hint,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit?: string;
  hint?: string;
  onChange: (n: number) => void;
}) {
  const id = useId();
  const digits = Math.max(0, -Math.floor(Math.log10(step)));
  return (
    <div className={s.range}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      <output htmlFor={id} className={s.value}>
        {value.toFixed(digits)}
        {unit ? <span className={s.unit}>{unit}</span> : null}
      </output>
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  maxLength,
  hint,
  invalid,
  onChange,
}: {
  label: string;
  value: string;
  maxLength: number;
  hint?: string;
  invalid?: string | null;
  onChange: (v: string) => void;
}) {
  const id = useId();
  const described = [hint ? `${id}-hint` : "", invalid ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className={s.text}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={described}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className={s.count} aria-hidden="true">
        {Array.from(value).length}/{maxLength}
      </span>
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
      {invalid ? (
        <span id={`${id}-err`} className={s.error}>
          {invalid}
        </span>
      ) : null}
    </div>
  );
}

export function Check({ label, checked, hint, onChange }: { label: string; checked: boolean; hint?: string; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className={s.check}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-describedby={hint ? `${id}-hint` : undefined} />
      <label htmlFor={id}>{label}</label>
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** One registry prop as its control. Text is shown as typed; the schema cleans it. */
export function PropControl({ spec, value, onChange }: { spec: PropSpec; value: PropValue; onChange: (v: PropValue) => void }) {
  switch (spec.kind) {
    case "number":
      return <Range label={spec.label} min={spec.min} max={spec.max} step={spec.step} unit={spec.unit} hint={spec.hint} value={Number(value)} onChange={onChange} />;
    case "boolean":
      return <Check label={spec.label} hint={spec.hint} checked={Boolean(value)} onChange={onChange} />;
    case "enum":
      return <Segments label={spec.label} options={spec.options} value={String(value)} hint={spec.hint} onChange={onChange} />;
    case "text":
      return spec.pattern ? (
        <PatternField label={spec.label} maxLength={spec.maxLength} hint={spec.hint} pattern={spec.pattern} value={String(value)} onCommit={onChange} />
      ) : (
        <TextField label={spec.label} maxLength={spec.maxLength} hint={spec.hint} value={String(value)} onChange={onChange} />
      );
  }
}

/** A field with an allowlist pattern: the draft is shown as typed and only committed when it matches. */
function PatternField({ label, maxLength, hint, pattern, value, onCommit }: { label: string; maxLength: number; hint?: string; pattern: RegExp; value: string; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    setDraft(value);
  }
  const ok = pattern.test(draft);
  return (
    <TextField
      label={label}
      maxLength={maxLength}
      hint={hint}
      value={draft}
      invalid={ok ? null : `Not used: the composition keeps ${value}.`}
      onChange={(v) => {
        setDraft(v);
        if (pattern.test(v)) onCommit(v);
      }}
    />
  );
}

/** Start and final settings of the headline on Archivo's width and weight axes, drawn to scale. */
export function AxisPlot({ from, to }: { from: { width: number; weight: number }; to: { width: number; weight: number } }) {
  const x = (w: number) => 14 + ((w - 62) / (125 - 62)) * 232;
  const y = (g: number) => 96 - ((g - 100) / 800) * 84;
  const [x1, y1, x2, y2] = [x(from.width), y(from.weight), x(to.width), y(to.weight)];
  const same = Math.hypot(x2 - x1, y2 - y1) < 2;
  return (
    <figure className={s.plot}>
      <svg viewBox="0 0 260 112" role="img" aria-label={`From width ${from.width}, weight ${from.weight}, to width ${to.width}, weight ${to.weight}`}>
        <rect x="14" y="12" width="232" height="84" className={s.plotField} />
        {[75, 100, 125].map((w) => (
          <line key={w} x1={x(w)} x2={x(w)} y1="12" y2="96" className={s.plotGrid} />
        ))}
        {[300, 500, 700].map((g) => (
          <line key={g} x1="14" x2="246" y1={y(g)} y2={y(g)} className={s.plotGrid} />
        ))}
        {same ? null : <line x1={x1} y1={y1} x2={x2} y2={y2} className={s.plotPath} markerEnd="url(#composer-axis-arrow)" />}
        <defs>
          <marker id="composer-axis-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L8 4 L0 8 z" className={s.plotHead} />
          </marker>
        </defs>
        <circle cx={x1} cy={y1} r="4" className={s.plotFrom} />
        <circle cx={x2} cy={y2} r="4.5" className={s.plotTo} />
        <text x="14" y="109" className={s.plotText}>
          width 62
        </text>
        <text x="246" y="109" textAnchor="end" className={s.plotText}>
          125
        </text>
        <text x="14" y="8" className={s.plotText}>
          weight 900
        </text>
      </svg>
      <figcaption className={s.plotCaption}>
        <span>
          <i className={s.dotFrom} aria-hidden="true" /> Start {from.width} / {from.weight}
        </span>
        <span>
          <i className={s.dotTo} aria-hidden="true" /> Final {to.width} / {to.weight}
        </span>
      </figcaption>
    </figure>
  );
}
