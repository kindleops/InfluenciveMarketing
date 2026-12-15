"use client";

import { useState } from "react";
import { labsFile } from "@/labs/static-path";
import s from "./showcase.module.css";

/* The free Fenholm site at the three widths the gallery captured it at
   (scripts/labs-previews.mjs: 1440, 768 and 390 pixel windows), drawn as an
   elevation with dimension strings. Bringing a width forward enlarges that
   frame and sets the other two back as small dimmed thumbnails; on a phone
   the chosen frame takes the full width on its own. */

const WIDTHS = [
  { id: "desktop", px: 1440, src: labsFile("previews/site-fenholm.webp"), w: 1600, h: 1000, label: "Desktop" },
  { id: "tablet", px: 768, src: labsFile("previews/site-fenholm-tablet.webp"), w: 900, h: 1200, label: "Tablet" },
  { id: "phone", px: 390, src: labsFile("previews/site-fenholm-phone.webp"), w: 800, h: 1000, label: "Phone" },
] as const;

type WidthId = (typeof WIDTHS)[number]["id"];

export function TemplateWidths() {
  const [focus, setFocus] = useState<WidthId | null>(null);
  return (
    <>
      <div className={s.widthPick} role="group" aria-label="Bring a width forward">
        {WIDTHS.map((x) => (
          <button key={x.id} type="button" aria-pressed={focus === x.id} className={s.widthBtn} onClick={() => setFocus(focus === x.id ? null : x.id)}>
            {x.label} <span>{x.px}</span>
          </button>
        ))}
      </div>

      <div className={s.elevation} data-focus={focus ?? undefined}>
        {WIDTHS.map((x) => (
          <figure key={x.id} className={s.elev} data-w={x.id} data-on={focus === x.id ? "" : undefined} style={{ ["--px" as string]: x.px }}>
            <div className={s.dim} aria-hidden="true">
              <span className={s.dimLine} />
              <span className={s.dimText}>{x.px}</span>
            </div>
            <div className={s.elevFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
              <img src={x.src} width={x.w} height={x.h} alt={`The Fenholm example website's first screen in a ${x.px} pixel wide window`} loading="lazy" decoding="async" />
            </div>
            <figcaption className={s.elevCap}>
              {x.label}, {x.px} px window
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
