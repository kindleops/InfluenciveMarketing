import type { CSSProperties } from "react";

/*
 * Small helpers for writing a moment: when something happens (--at, read by
 * motion.module.css) and where the pointer goes (data-cue, read by the
 * service map's cursor). One number per event, used for both, so the
 * pointer and the interface stay in step.
 */

/** Starts an element's motion `ms` after the moment begins; `d` sets its length. */
export function at(ms: number, d?: number, more?: Record<string, string | number>): CSSProperties {
  return { "--at": `${ms}ms`, ...(d ? { "--d": `${d}ms` } : {}), ...more } as CSSProperties;
}

/** Marks an element the pointer presses at `ms`; `hold` keeps it pressed while the element moves (a drag). */
export function cue(ms: number, hold = 0) {
  return { "data-cue": "", "data-at": ms, ...(hold ? { "data-hold": hold } : {}) };
}
