"use client";

import { useState, type CSSProperties } from "react";
import { displayTitle, phonePreviewOf, previewOf, type Entry } from "./catalog";
import s from "./gallery.module.css";

/* A resource's poster: a capture of the resource alone, cropped to whole
   words by scripts/labs-previews.mjs. Desktop posters are 1600 by 1000; on
   phones the poster taken from the resource's own phone layout (800 by 1000)
   is used instead, so a phone never shows a shrunken desktop screen. If no
   poster exists yet (a new resource before the capture script has run), its
   title stands in, never a broken image. */
export const PHONE_MEDIA = "(max-width: 700px)";

export function Poster({ entry, eager = false, className, style, phone = true }: { entry: Entry; eager?: boolean; className?: string; style?: CSSProperties; phone?: boolean }) {
  const [broken, setBroken] = useState(false);
  if (broken)
    return (
      <span className={`${s.posterFallback} ${className ?? ""}`} aria-hidden="true">
        <span className={s.posterTitle}>{displayTitle(entry)}</span>
        <span className={s.posterNote}>No poster yet</span>
      </span>
    );
  return (
    <picture className={s.picture}>
      {phone ? <source media={PHONE_MEDIA} srcSet={phonePreviewOf(entry)} width={800} height={1000} /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
      <img src={previewOf(entry)} alt="" width={1600} height={1000} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className={className} style={style} onError={() => setBroken(true)} />
    </picture>
  );
}
