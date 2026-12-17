"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/*
 * A frame drawn at its real width and scaled to the room it is given (as a
 * design tool shows an artboard): the content lays itself out at `width`
 * CSS pixels, then the whole is scaled to fit the box's width and, when
 * `fitHeight` is set, its height too. Server-rendered at `initial` scale.
 */
export function Scaled({
  width,
  height,
  initial = 0.5,
  max = 1,
  className,
  style,
  children,
  transition,
  fitWidth,
}: {
  width: number;
  height: number;
  initial?: number;
  max?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  /** Ease changes of width (a frame being resized). */
  transition?: boolean;
  /** Scale to the width only; the box crops the foot. */
  fitWidth?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(initial);
  const [room, setRoom] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setRoom({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (!room || !room.w) return;
    const next = Math.min(max, room.w / width, room.h && !fitWidth ? room.h / height : Infinity);
    setK(next);
  }, [room, width, height, max, fitWidth]);
  const ease = transition ? "width 520ms cubic-bezier(0.65, 0, 0.35, 1), height 520ms cubic-bezier(0.65, 0, 0.35, 1), transform 520ms cubic-bezier(0.65, 0, 0.35, 1)" : undefined;
  return (
    <div ref={box} className={className} style={{ ...(className ? null : { position: "relative" as const }), minWidth: 0, minHeight: 0, ...style }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          width,
          height,
          transform: `translateX(-50%) scale(${k})`,
          transformOrigin: "50% 0",
          transition: ease,
        }}
      >
        {children}
      </div>
    </div>
  );
}
