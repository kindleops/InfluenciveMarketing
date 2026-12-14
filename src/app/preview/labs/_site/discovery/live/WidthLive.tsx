"use client";

import { useState } from "react";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./live.module.css";

/* U7 in place: the shipped headline in pointer mode (letters near the pointer
   or finger widen) with a replay of its entry. Under reduced motion it is the
   final setting, and the plate says so. */

export default function WidthLive() {
  const [k, setK] = useState(0);
  const reduced = usePrefersReducedMotion();
  return (
    <div className={s.widthStage}>
      <WidthAxisHeadline text="Built to hold" as="p" trigger="pointer" replayKey={k} className={s.widthHead} />
      <div className={s.liveBar}>
        <span className={s.liveHint}>{reduced ? "Reduced motion: the final setting, held." : "Move across the letters."}</span>
        {reduced ? null : (
          <button type="button" className={s.liveBtn} onClick={() => setK((n) => n + 1)}>
            Replay entry
          </button>
        )}
      </div>
    </div>
  );
}
