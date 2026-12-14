"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { rovingIndex } from "@/labs/lib/ascervon-motion";
import { useUrlState, type Widen } from "../../_site/url-state";
import s from "./controls.module.css";

/* Shared demo controls for the Cinematic lane (optical glass, caustic field,
   optical glass playground). Native inputs throughout; values printed beside
   every slider. Not shipped. */

type Primitive = string | number | boolean;

/**
 * Live settings with the URL as their share format. Sliders update React
 * state on every input; the URL is written once input settles, because
 * Safari refuses more than 100 history.replaceState calls in 10 seconds.
 */
export function useLiveUrlState<D extends Record<string, Primitive>>(initial: D, accept: (next: Widen<D>) => Widen<D>) {
  type T = Widen<D>;
  const defaults = initial as unknown as T;
  const [url, setUrl] = useUrlState(initial, accept);
  const [live, setLive] = useState<T>(defaults);
  // The query string as the page opened. Captured here, not read from
  // useUrlState, because in development StrictMode re-runs its read after
  // its first write has already cleared the query. Never rendered.
  const [opened] = useState(() => (typeof window === "undefined" ? "" : window.location.search));
  const adopted = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(opened);
    const next: Record<string, Primitive> = { ...defaults };
    for (const [k, d] of Object.entries(defaults)) {
      const raw = q.get(k);
      if (raw === null) continue;
      if (typeof d === "number" && raw.trim() !== "" && Number.isFinite(Number(raw))) next[k] = Number(raw);
      else if (typeof d === "boolean") next[k] = raw === "1";
      else if (typeof d === "string") next[k] = raw.slice(0, 200);
    }
    adopted.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once after hydration
    setLive(accept(next as T));
  }, [opened, defaults, accept]);

  useEffect(() => {
    if (!adopted.current) return;
    const t = window.setTimeout(() => {
      for (const k of Object.keys(live) as (keyof T & string)[]) if (live[k] !== url[k]) setUrl(k, live[k]);
    }, 400);
    return () => window.clearTimeout(t);
  }, [live, url, setUrl]);

  const set = useCallback(<K extends keyof T>(k: K, v: T[K]) => setLive((p) => accept({ ...p, [k]: v })), [accept]);
  const merge = useCallback((patch: Partial<T>) => setLive((p) => accept({ ...p, ...patch })), [accept]);
  const reset = useCallback(() => setLive(defaults), [defaults]);
  const link = useCallback(() => {
    const q = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(live)) {
      if (v === defaults[k]) q.delete(k);
      else q.set(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v));
    }
    const qs = q.toString();
    return `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ""}`;
  }, [live, defaults]);
  return { value: live, set, merge, reset, link };
}

export const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);
export const oneOf = <V extends string>(v: string, list: readonly V[], fallback: V): V => ((list as readonly string[]).includes(v) ? (v as V) : fallback);
export const hexOr = (v: string, fallback: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback);

export function Range({
  label,
  unit,
  min,
  max,
  step = 1,
  value,
  onChange,
  digits,
  hint,
}: {
  label: string;
  unit?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (n: number) => void;
  digits?: number;
  hint?: string;
}) {
  const id = useId();
  const shown = digits === undefined ? String(value) : value.toFixed(digits);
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
      {/* Not an <output>: its implicit status role would repeat every change the slider already announces. */}
      <span className={s.value} aria-hidden="true">
        {shown}
        {unit ? <span className={s.unit}>{unit}</span> : null}
      </span>
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function Segments<V extends string>({
  label,
  options,
  value,
  onChange,
  columns,
}: {
  label: string;
  options: readonly { v: V; label: string }[];
  value: V | null;
  onChange: (v: V) => void;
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
      <span id={id} className={s.fieldLabel}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className={s.segments}
        style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}
        onKeyDown={onKeys}
      >
        {options.map((o, i) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={o.v === value}
            tabIndex={i === current ? 0 : -1}
            className={s.segment}
            onClick={() => onChange(o.v)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Colour({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className={s.colour}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      <span className={s.value} aria-hidden="true">
        {value.toUpperCase()}
      </span>
    </div>
  );
}

export function Check({ label, checked, onChange, disabled, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; hint?: string }) {
  const id = useId();
  return (
    <div className={s.check}>
      <input id={id} type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-describedby={hint ? `${id}-hint` : undefined} />
      <label htmlFor={id}>{label}</label>
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** Copy-to-clipboard button with a polite status, and a manual fallback. */
export function CopyButton({ label, text, className }: { label: string; text: () => string; className?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text());
      ok = true;
    } catch {
      ok = false;
    }
    setState(ok ? "done" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  };
  return (
    <>
      <button type="button" className={className ?? s.button} onClick={copy}>
        {label}
      </button>
      <span className={s.status} role="status">
        {state === "done" ? "Copied" : state === "failed" ? "Clipboard unavailable: select the text and copy it" : ""}
      </span>
    </>
  );
}
