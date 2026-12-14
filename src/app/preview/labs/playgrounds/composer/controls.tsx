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
}: {
  label: string;
  options: readonly { v: V; label: string; note?: string; icon?: ReactNode }[];
  value: V | null;
  onChange: (v: V) => void;
  hint?: ReactNode;
  columns?: number;
}) {
  const id = useId();
  const current = Math.max(
    0,
    options.findIndex((o) => o.v === value),
  );
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = rovingIndex(e.key, current, options.length);
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].v);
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
        style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}
        onKeyDown={onKeys}
      >
        {options.map((o, i) => (
          <button key={o.v} type="button" role="radio" aria-checked={o.v === value} tabIndex={i === current ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.icon ?? null}
            <span className={s.segLabel}>{o.label}</span>
            {o.note ? <span className={s.segNote}>{o.note}</span> : null}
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
