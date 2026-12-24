"use client";

import { useId, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { FIELDS, clamp, ems, fmt, snap, usd, type Key } from "./model";
import { useNumbers } from "./Numbers";

/*
 * The two halves of a control: the number, which can be typed over or nudged
 * with the arrow keys, and the line it stands on, which can be dragged. They
 * carry no look of their own; whoever uses them dresses them.
 */

/** The number itself. Up and down move one step, Shift or Page moves ten. */
export function Field({ k, id, text, take, describedBy, className }: { k: Key; id?: string; text?: string; take?: () => void; describedBy?: string; className?: string }) {
  const { v, raw, type, commit, slide } = useNumbers();
  const f = FIELDS[k];
  const shown = text ?? raw[k];
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") return commit(k);
    const by = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (!by) return;
    e.preventDefault();
    take?.();
    slide(k, snap(k, v[k] + by * (e.shiftKey ? 10 : 1) * f.step));
  };
  return (
    <input
      id={id}
      className={className}
      role="spinbutton"
      inputMode="decimal"
      autoComplete="off"
      aria-label={id ? undefined : `${f.label}. ${f.hint}`}
      aria-describedby={describedBy}
      aria-valuenow={v[k]}
      aria-valuemin={f.min}
      aria-valuemax={f.money ? undefined : f.max}
      aria-valuetext={f.money ? usd(v[k]) : `${fmt(v[k])} ${f.after}`}
      maxLength={f.money ? 9 : 5}
      value={shown}
      /* As wide as what is in it, and never narrower than one digit: an emptied field can still be seen and pressed. */
      style={{ "--n": Math.max(ems(shown), 0.587).toFixed(3) } as CSSProperties}
      onFocus={take}
      onChange={(e) => type(k, e.target.value)}
      onBlur={() => commit(k)}
      onKeyDown={onKeyDown}
    />
  );
}

/** Where a value stands on its line, 0 to 1. A rate stands on a hundred; money, which spans two orders, by its square root. */
export function place(k: Key, n: number, full = 100) {
  const f = FIELDS[k];
  if (!f.money) return Math.min(1, n / full);
  return Math.sqrt(Math.min(1, Math.max(0, (n - f.min) / (f.max - f.min))));
}
function valueAt(k: Key, p: number, full = 100) {
  const f = FIELDS[k];
  if (!f.money) return snap(k, p * full);
  const n = f.min + p * p * (f.max - f.min);
  const step = n < 10000 ? 250 : n < 50000 ? 500 : n < 100000 ? 1000 : 5000;
  return clamp(k, Math.min(f.max, Math.round(n / step) * step));
}

/** A hundred, drawn as a line; its dark part is the share that carries on. Press or drag anywhere along it. */
export function Track({ k, at, full, take, className, children }: { k: Key; at?: number; full?: number; take?: () => void; className?: string; children?: React.ReactNode }) {
  const { shown, slide } = useNumbers();
  const el = useRef<HTMLSpanElement>(null);
  const move = (x: number) => {
    const r = el.current!.getBoundingClientRect();
    slide(k, valueAt(k, Math.min(1, Math.max(0, (x - r.left) / r.width)), full), true);
  };
  return (
    <span
      ref={el}
      className={className}
      aria-hidden="true"
      style={{ "--p": place(k, at ?? shown[k], full).toFixed(4) } as CSSProperties}
      onPointerDown={(e: PointerEvent<HTMLSpanElement>) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        take?.();
        move(e.clientX);
      }}
      onPointerMove={(e: PointerEvent<HTMLSpanElement>) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e.clientX);
      }}
    >
      {children ?? <i />}
    </span>
  );
}

/** A rate as a sentence: the number, then what it is a number of. */
export function Sentence({ k, text, take, className }: { k: Key; text?: string; take?: () => void; className?: string }) {
  const id = useId();
  return (
    <p>
      <Field k={k} text={text} take={take} describedBy={id} className={className} />
      <span id={id}> {FIELDS[k].after}</span>
    </p>
  );
}
