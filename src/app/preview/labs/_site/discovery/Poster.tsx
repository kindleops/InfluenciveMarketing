"use client";

import { useState, type CSSProperties } from "react";
import { previewOf, type Entry } from "./catalog";
import s from "./gallery.module.css";

/* A resource's poster: a capture of the resource alone, cropped to its most
   telling area by scripts/labs-previews.mjs (1600 by 1000). If no poster
   exists yet (a new resource before the capture script has run), its title
   stands in, never a broken image. */
export function Poster({ entry, eager = false, className, style }: { entry: Entry; eager?: boolean; className?: string; style?: CSSProperties }) {
  const [broken, setBroken] = useState(false);
  if (broken)
    return (
      <span className={`${s.posterFallback} ${className ?? ""}`} aria-hidden="true">
        <span className={s.posterTitle}>{entry.title}</span>
        <span className={s.posterNote}>No poster yet</span>
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized
    <img src={previewOf(entry)} alt="" width={1600} height={1000} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className={className} style={style} onError={() => setBroken(true)} />
  );
}
