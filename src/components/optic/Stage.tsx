import type { ReactNode } from "react";
import s from "./stage.module.css";

/**
 * Where a working product stands: life size, on the page's own ground, with a
 * lit edge and a black shadow under it. No glow, no window around a window.
 * `run="right"` lets it leave the screen on that side.
 */
export function Stage({ run, className, children }: { run?: "right" | "left" | "both"; className?: string; children: ReactNode }) {
  return (
    <div className={`${s.stage}${className ? ` ${className}` : ""}`} data-run={run}>
      {children}
    </div>
  );
}
