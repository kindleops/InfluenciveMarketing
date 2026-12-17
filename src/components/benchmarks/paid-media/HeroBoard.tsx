"use client";

import { useSyncExternalStore } from "react";
import { CreativeBoard } from "./CreativeBoard";
import t from "./table.module.css";

/*
 * The hero's board, server-rendered in both of its first frames: from week 1
 * for visitors who see motion (it then moves once to week 3), and resting on
 * week 3 for reduced motion and no scripting. The stylesheet shows the right
 * one from the first paint, so neither path ever paints the other's week;
 * once scripting runs, the one not shown is dropped. Both are the same size,
 * so nothing moves when it goes.
 */
// Read once on the client; the server (and hydration) know neither, so they render both.
const noChange = () => () => {};
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const unknown = () => null;

export function HeroBoard() {
  const still = useSyncExternalStore(noChange, prefersStill, unknown);

  return (
    <>
      {still !== true && (
        <div className={still === null ? t.moving : undefined}>
          <CreativeBoard start="launch" />
        </div>
      )}
      {still !== false && (
        <div className={still === null ? t.resting : undefined}>
          <CreativeBoard start="learn" />
        </div>
      )}
    </>
  );
}
