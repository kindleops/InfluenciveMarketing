"use client";

/*
 * Wipe comparator · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Before and after, compared by moving a divider across two stacked layers.
 * Either side can be anything: an image, a video, a live component.
 *
 * - The divider is a real slider: role="slider" with a value from 0 to 100,
 *   a spoken value text, arrow keys, Page Up and Page Down, Home and End.
 * - Pointer drag uses pointer capture, so a drag keeps working when the
 *   pointer leaves the frame. Dragging the frame itself is optional (turn it
 *   off when a side holds interactive content); the grip always drags.
 * - Both layers fill one frame with a fixed aspect ratio, or the parent's
 *   height (fill). The frame is a size container, so the wipe is drawn with
 *   container units, not measurements.
 * - Reduced motion: the divider jumps to where a key or click puts it. Only
 *   the visitor's own drag moves it continuously.
 */

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./wipe-comparator.module.css";

export type WipeOrientation = "horizontal" | "vertical";

export type WipeComparatorProps = {
  /** Shown on the start side (left, or top when vertical). */
  before: ReactNode;
  /** Shown on the end side (right, or bottom when vertical). */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Show the two labels on the frame. They are always given to assistive technology. */
  showLabels?: boolean;
  /** "horizontal": the divider travels left to right. "vertical": top to bottom. */
  orientation?: WipeOrientation;
  /** Controlled position, 0 (all after) to 100 (all before). */
  value?: number;
  /** Starting position when uncontrolled. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Arrow-key step. */
  step?: number;
  /** Page Up and Page Down step. */
  pageStep?: number;
  /** "frame": press anywhere to move the divider. "grip": only the grip drags (use with interactive content). */
  dragFrom?: "frame" | "grip";
  /** CSS aspect ratio of the frame, for example "16 / 10". Also settable with --a-wipe-ratio. */
  aspectRatio?: string;
  /** Fill the parent's height instead of keeping an aspect ratio (give the parent a height). */
  fill?: boolean;
  /** Accessible name of the comparison. */
  label?: string;
  /** Spoken value. Defaults to "<before> 40, <after> 60, of 100". */
  valueText?: (value: number) => string;
  /** Render the reduced-motion behaviour regardless of the visitor's setting (for previews). */
  forceReducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
};

const clamp = (n: number) => Math.min(100, Math.max(0, n));

export function WipeComparator({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  showLabels = true,
  orientation = "horizontal",
  value,
  defaultValue = 50,
  onValueChange,
  step = 1,
  pageStep = 10,
  dragFrom = "frame",
  aspectRatio,
  fill = false,
  label,
  valueText,
  forceReducedMotion = false,
  className,
  style,
}: WipeComparatorProps) {
  const [inner, setInner] = useState(() => clamp(defaultValue));
  const pos = value === undefined ? inner : clamp(value);
  const reduced = usePrefersReducedMotion() || forceReducedMotion;
  const frame = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [glide, setGlide] = useState(false);
  const [active, setActive] = useState(false);
  const id = useId();
  const vertical = orientation === "vertical";

  const commit = useCallback(
    (next: number, animate: boolean) => {
      const v = Math.round(clamp(next) * 10) / 10;
      setGlide(animate);
      if (value === undefined) setInner(v);
      onValueChange?.(v);
    },
    [value, onValueChange],
  );

  // A glide ends after one transition; nothing stays in flight.
  useEffect(() => {
    if (!glide) return;
    const t = window.setTimeout(() => setGlide(false), 260);
    return () => window.clearTimeout(t);
  }, [glide, pos]);

  const fromPointer = (e: PointerEvent) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return pos;
    return vertical ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const onGrip = grip.current?.contains(e.target as Node);
    if (!onGrip && dragFrom === "grip") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    setActive(true);
    // Pressing the grip keeps the divider where it is; pressing the frame moves it there.
    if (!onGrip) commit(fromPointer(e), !reduced && e.pointerType !== "touch");
    grip.current?.focus({ preventScroll: true });
    e.preventDefault();
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) commit(fromPointer(e), false);
  };
  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    setActive(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Arrows move the divider the way they point; the other axis follows the slider convention.
    const inc = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight", "ArrowUp"];
    const dec = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft", "ArrowDown"];
    let next: number | null = null;
    if (inc.includes(e.key)) next = pos + step;
    else if (dec.includes(e.key)) next = pos - step;
    else if (e.key === "PageUp") next = pos + pageStep;
    else if (e.key === "PageDown") next = pos - pageStep;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    if (next === null) return;
    e.preventDefault();
    commit(next, !reduced && Math.abs(next - pos) > step);
  };

  const rounded = Math.round(pos);
  const spoken = valueText ? valueText(rounded) : `${beforeLabel} ${rounded}, ${afterLabel} ${100 - rounded}, of 100`;

  const rootStyle = { ...style, "--pos": pos, ...(aspectRatio ? { "--a-wipe-ratio": aspectRatio } : {}) } as CSSProperties;

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={rootStyle}
      role="group"
      aria-label={label ?? `${beforeLabel} and ${afterLabel} compared`}
      data-orientation={orientation}
      data-glide={glide && !reduced ? "" : undefined}
      data-active={active ? "" : undefined}
      data-drag={dragFrom}
      data-fill={fill ? "" : undefined}
    >
      <div ref={frame} className={s.frame} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
        <div className={s.after} role="group" aria-label={afterLabel}>
          {after}
          {showLabels ? (
            <span className={`${s.tag} ${s.tagEnd}`} data-part="tag" aria-hidden="true">
              {afterLabel}
            </span>
          ) : null}
        </div>
        <div className={s.before} id={`${id}-before`} role="group" aria-label={beforeLabel}>
          {before}
          {showLabels ? (
            <span className={`${s.tag} ${s.tagStart}`} data-part="tag" aria-hidden="true">
              {beforeLabel}
            </span>
          ) : null}
        </div>
        <div className={s.divider}>
          <span className={s.line} aria-hidden="true" />
          <div
            ref={grip}
            className={s.grip}
            data-part="grip"
            role="slider"
            tabIndex={0}
            aria-label={`Divider: ${beforeLabel} on the ${vertical ? "top" : "left"}, ${afterLabel} on the ${vertical ? "bottom" : "right"}`}
            aria-orientation={orientation}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rounded}
            aria-valuetext={spoken}
            aria-controls={`${id}-before`}
            onKeyDown={onKeyDown}
          >
            <span className={s.chev} aria-hidden="true" />
            <span className={s.chev} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
