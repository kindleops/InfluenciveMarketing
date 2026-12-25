"use client";

import type { CSSProperties } from "react";
import { LINKS, ems, money, work } from "./model";
import { useNumbers } from "./Numbers";
import p from "./page.module.css";

/** The last row of the opening, in the evening: what a click is worth, as the reader left it, standing on the horizon. */
export function Horizon() {
  const { v } = useNumbers();
  const { key, name } = LINKS[LINKS.length - 1];
  const worth = money(key, work(v)[key]);
  return (
    <p className={p.horizon} style={{ "--w": ems(worth).toFixed(3) } as CSSProperties} aria-hidden="true">
      <span>{name}</span>
      <b>{worth}</b>
    </p>
  );
}
