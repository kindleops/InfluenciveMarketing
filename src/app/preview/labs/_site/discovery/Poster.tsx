"use client";

import { useState, type CSSProperties } from "react";
import { previewOf, type Entry } from "./catalog";
import s from "./gallery.module.css";

/* A resource's still capture. If no capture exists yet (a new resource before
   the lead's capture script has run), a typographic plate of its code and
   title stands in, never a broken image. */
export function Poster({ entry, eager = false, className, style }: { entry: Entry; eager?: boolean; className?: string; style?: CSSProperties }) {
  const [broken, setBroken] = useState(false);
  if (broken)
    return (
      <span className={`${s.posterFallback} ${className ?? ""}`} aria-hidden="true">
        <span className={s.posterCode}>{entry.code ?? ""}</span>
        <span className={s.posterTitle}>{entry.title}</span>
        <span className={s.posterNote}>No capture yet</span>
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized
    <img src={previewOf(entry)} alt="" width={960} height={600} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className={className} style={style} onError={() => setBroken(true)} />
  );
}
