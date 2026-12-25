"use client";

import { useId, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { FIELDS, clamp, ems, fmt, snap, usd, type Key } from "./model";
import { useNumbers } from "./Numbers";

/*
 * The two halves of a control: the number, which can be typed over or nudged
 * with the arrow keys, and the line it stands on, which can be dragged. They
 * carry no look of their own; whoever uses them dresses them.
 */

/** The number itself. Up and down move one step, Shift or Page moves ten. `named`: the page has a label for it already. */
export function Field({ k, id, named, take, describedBy, className }: { k: Key; id?: string; named?: boolean; take?: () => void; describedBy?: string; className?: string }) {
  const { v, raw, type, commit, slide } = useNumbers();
  const f = FIELDS[k];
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
      aria-label={named ? undefined : `${f.label}. ${f.hint}`}
      aria-describedby={describedBy}
      aria-valuenow={v[k]}
      aria-valuemin={f.min}
      aria-valuemax={f.money ? undefined : f.max}
      aria-valuetext={f.money ? usd(v[k]) : `${fmt(v[k])} ${f.after}`}
      maxLength={f.money ? 9 : 5}
      value={raw[k]}
      /* As wide as what is in it, and never narrower than one digit: an emptied field can still be seen and pressed. */
      style={{ "--n": Math.max(ems(raw[k]), 0.587).toFixed(3) } as CSSProperties}
      onFocus={take}
      /* A press takes the whole figure, so the next key replaces it. */
      onClick={(e) => e.currentTarget.select()}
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

/** A hundred, drawn as a line; its dark part is the share that carries on. Press or drag anywhere along it. `hold`: told when a hand takes it, and when it lets go. */
export function Track({ k, at, full, take, hold, className, children }: { k: Key; at?: number; full?: number; take?: () => void; hold?: (held: boolean) => void; className?: string; children?: React.ReactNode }) {
  const { shown, slide } = useNumbers();
  const el = useRef<HTMLSpanElement>(null);
  /*
   * The line as it lay when it was pressed. A figure that gains a digit sets
   * the page around it anew; the line, with its words, stays under the hand
   * and goes to its new place when it is let go.
   */
  const line = useRef<DOMRect>(null);
  useLayoutEffect(() => {
    const box = el.current?.parentElement;
    if (!line.current || !box) return;
    const off = line.current.left - el.current!.getBoundingClientRect().left;
    if (Math.abs(off) > 0.5) box.style.translate = `${(parseFloat(box.style.translate) || 0) + off}px`;
  });
  const release = () => {
    if (!line.current) return;
    line.current = null;
    el.current!.parentElement!.style.translate = "";
    hold?.(false);
  };
  const move = (x: number) => {
    const r = line.current!;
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
        line.current = e.currentTarget.getBoundingClientRect();
        take?.();
        hold?.(true);
        move(e.clientX);
      }}
      onPointerMove={(e: PointerEvent<HTMLSpanElement>) => {
        if (line.current && e.currentTarget.hasPointerCapture(e.pointerId)) move(e.clientX);
      }}
      onLostPointerCapture={release}
    >
      {children ?? <i />}
    </span>
  );
}

/**
 * A rate as a sentence: the number, then what it is a number of. A number
 * still on its way (`count`) is drawn over the one it is on its way to, so
 * the field already has its final width and nothing beside it moves.
 */
export function Sentence({ k, id, count, take, className, numClass }: { k: Key; id?: string; count?: number; take?: () => void; className?: string; numClass?: string }) {
  const after = useId();
  return (
    <p>
      <span className={numClass} data-count={count}>
        <Field k={k} id={id} take={take} describedBy={after} className={className} />
      </span>
      <span id={after}> {FIELDS[k].after}</span>
    </p>
  );
}
