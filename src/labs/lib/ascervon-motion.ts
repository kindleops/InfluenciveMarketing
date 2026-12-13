"use client";

/*
 * Ascervon Labs runtime · motion · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Shared by Ascervon UI components. Installed once at lib/ascervon-motion.ts.
 */

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** True when the visitor asks for reduced motion. Server render assumes reduced (the calm state). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}

/** Non-hook check for event handlers and effects. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(QUERY).matches;
}

/** Shared motion scale (matches ascervon.com). */
export const ease = {
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  move: "cubic-bezier(0.65, 0, 0.35, 1)",
  travel: "cubic-bezier(0.2, 1, 0.2, 1)",
  in: "cubic-bezier(0.7, 0, 0.84, 0)",
} as const;

export const duration = { micro: 140, ui: 240, reveal: 620 } as const;

/**
 * Roving-focus keyboard handling for a list of items (radio groups, tabs,
 * menus): arrows move, Home and End jump. Returns the new index or -1 when the
 * key is not handled. Orientation decides which arrows count.
 */
export function rovingIndex(key: string, index: number, count: number, orientation: "horizontal" | "vertical" | "both" = "both"): number {
  const next = orientation !== "vertical" ? ["ArrowRight"] : [];
  const prev = orientation !== "vertical" ? ["ArrowLeft"] : [];
  if (orientation !== "horizontal") {
    next.push("ArrowDown");
    prev.push("ArrowUp");
  }
  if (next.includes(key)) return (index + 1) % count;
  if (prev.includes(key)) return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return -1;
}
