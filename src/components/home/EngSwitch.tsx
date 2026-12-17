"use client";

import { useState, type ReactNode } from "react";
import s from "./home.module.css";

/*
 * Front end and back end sit side by side on wide screens. On a phone they
 * would stack into four screens of panels, so one shows at a time, with a
 * switch to the other.
 */
export function EngSwitch({ front, back }: { front: ReactNode; back: ReactNode }) {
  const [side, setSide] = useState<"front" | "back">("front");
  return (
    <>
      <div className={s.engSwitch} role="group" aria-label="Show the engineering for">
        {(
          [
            ["front", "Front end"],
            ["back", "Back end"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={side === k} onClick={() => setSide(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className={s.engGrid} data-side={side}>
        {front}
        {back}
      </div>
    </>
  );
}
