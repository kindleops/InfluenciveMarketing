"use client";

import { useId, useRef, type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import c from "./controls.module.css";

/*
 * The controls of the public site: segments, slider, choices, field, select
 * and switch. Native elements throughout, so a keyboard, a screen reader and
 * a phone meet what they expect. The looks are in ./controls.module.css; a
 * form that has its own markup can take the classes from there.
 */

type Option<T extends string> = { key: T; label: string };

/** A few words to choose between, with one bead under the chosen one. `tabs` when each word shows a panel of its own. */
export function Segments<T extends string>({
  label,
  options,
  value,
  onChange,
  tabs,
  wide,
  className,
}: {
  label: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (key: T) => void;
  /** The id each panel's id begins with: `${tabs}-${key}` is the panel, `${tabs}-${key}-tab` its tab. */
  tabs?: string;
  wide?: boolean;
  className?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const at = Math.max(0, options.findIndex((o) => o.key === value));
  const keys = (e: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: options.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + options.length) % options.length;
    onChange(options[i].key);
    refs.current[i]?.focus();
  };
  return (
    <div
      role={tabs ? "tablist" : "radiogroup"}
      aria-label={label}
      className={`${c.segments}${className ? ` ${className}` : ""}`}
      data-wide={wide ? "" : undefined}
      style={{ "--n": options.length, "--at": at } as CSSProperties}
      onKeyDown={keys}
    >
      {options.map((o, i) => (
        <button
          key={o.key}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          className={c.segment}
          tabIndex={i === at ? 0 : -1}
          onClick={() => onChange(o.key)}
          {...(tabs
            ? { role: "tab", id: `${tabs}-${o.key}-tab`, "aria-selected": i === at, "aria-controls": `${tabs}-${o.key}` }
            : { role: "radio", "aria-checked": i === at })}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** One amount: what it is, what it reads, and the bead that sets it. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  format = String,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (n: number) => string;
  onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div className={c.slider}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{format(value)}</output>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        style={{ "--p": (value - min) / (max - min) } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

/** One line of a list to choose from. Put it in a `fieldset` with the class `choices`. */
export function Choice({ children, note, type = "radio", ...input }: Omit<ComponentProps<"input">, "children"> & { children: ReactNode; note?: ReactNode; type?: "radio" | "checkbox" }) {
  return (
    <label className={c.choice}>
      <input type={type} {...input} />
      <span>{children}</span>
      {note ? <small>{note}</small> : null}
    </label>
  );
}

/** Something to write on: the line under it lights while it is in use. */
export function Field({ label, large, bad, children }: { label: string; large?: boolean; bad?: boolean; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className={c.field} data-large={large ? "" : undefined} data-bad={bad ? "" : undefined}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
    </div>
  );
}

/** The system's own list, on the same line. */
export function Select<T extends string>({ label, options, value, onChange }: { label: string; options: readonly Option<T>[]; value: T; onChange: (key: T) => void }) {
  const id = useId();
  return (
    <div className={c.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
      <svg className={c.chevron} viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function Switch({ children, ...input }: Omit<ComponentProps<"input">, "children" | "type"> & { children: ReactNode }) {
  return (
    <label className={c.switch}>
      <input type="checkbox" role="switch" {...input} />
      <span>{children}</span>
    </label>
  );
}
