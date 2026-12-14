"use client";

import { useState } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./live.module.css";

/* A hint of T3: the tool's default curve, cubic-bezier(0.16, 1, 0.3, 1) over
   420 ms, drawn and played on a block. Under reduced motion the block uses the
   tool's default alternative instead: a 150 ms fade, no travel. */

const P = [0.16, 1, 0.3, 1];

export default function EasingLive() {
  const [at, setAt] = useState(false);
  const reduced = usePrefersReducedMotion();
  const pts = `M10 90 C${10 + P[0] * 80} ${90 - P[1] * 80} ${10 + P[2] * 80} ${90 - P[3] * 80} 90 10`;
  return (
    <div className={s.easeStage}>
      <svg viewBox="0 0 100 100" className={s.easeGraph} aria-hidden="true" focusable="false">
        <path d="M10 10V90H90" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.6" />
        <path d={`M10 90L${10 + P[0] * 80} ${90 - P[1] * 80}M90 10L${10 + P[2] * 80} ${90 - P[3] * 80}`} stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.5" />
        <path d={pts} fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx={10 + P[0] * 80} cy={90 - P[1] * 80} r="2" fill="currentColor" />
        <circle cx={10 + P[2] * 80} cy={90 - P[3] * 80} r="2" fill="currentColor" />
      </svg>
      <div className={s.easeTrack} data-at={at ? "" : undefined} data-reduced={reduced ? "" : undefined}>
        <span className={s.easeBlock} />
      </div>
      <div className={s.liveBar}>
        <code className={s.mono}>{reduced ? "opacity 150ms (reduced motion)" : "cubic-bezier(0.16, 1, 0.3, 1) 420ms"}</code>
        <button type="button" className={s.liveBtn} aria-pressed={at} onClick={() => setAt((v) => !v)}>
          {at ? "Back" : "Play"}
        </button>
      </div>
    </div>
  );
}
