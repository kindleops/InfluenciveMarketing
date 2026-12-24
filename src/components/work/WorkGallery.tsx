"use client";

import { useState, type CSSProperties } from "react";
import type { WorkShot } from "@/content/work";
import { Lightbox } from "./Lightbox";
import { ShotImg } from "./Shot";
import s from "./WorkGallery.module.css";

/** The lead shows one band of its capture at full width; see WorkShot.band. */
const bandStyle = ([top, bottom]: [number, number]) =>
  ({ "--band": `1600 / ${bottom - top}`, "--band-at": `${(top / (1000 - (bottom - top))) * 100}%` }) as CSSProperties;

/**
 * The captures of a product without an individual treatment: the first
 * desktop screen large, the rest in two columns (a last one that would stand
 * alone takes the full width again), then the phone screens. Each opens
 * enlarged in the lightbox, in the same order.
 */
export function WorkGallery({ shots }: { shots: WorkShot[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const desktop = shots.filter((x) => x.form !== "mobile");
  const mobile = shots.filter((x) => x.form === "mobile");
  const ordered = [...desktop, ...mobile];

  const full = (k: number) => k === 0 || (k === desktop.length - 1 && desktop.length % 2 === 0);

  const item = (x: WorkShot, k: number, sizes: string, band?: [number, number]) => (
    <figure key={x.src} className={s.item} data-form={x.form ?? "desktop"}>
      <button
        type="button"
        className={s.open}
        data-band={band ? "" : undefined}
        style={band && bandStyle(band)}
        onClick={() => setOpen(k)}
        aria-label={`Enlarge: ${x.caption}`}
      >
        <ShotImg shot={x} sizes={sizes} />
      </button>
      <figcaption className={s.cap}>
        {x.caption}
        {x.redacted && !band && <span className={s.redacted}>{x.redacted}</span>}
      </figcaption>
    </figure>
  );

  return (
    <div className={s.gallery}>
      {desktop.length > 0 && (
        <div>
          <p className={s.groupLabel}>Desktop · {desktop.length}</p>
          <div className={s.desk}>
            {desktop.map((x, k) => item(x, k, full(k) ? "(min-width: 1480px) 1380px, 92vw" : "(min-width: 860px) 46vw, 92vw", k === 0 ? x.band : undefined))}
          </div>
        </div>
      )}
      {mobile.length > 0 && (
        <div>
          <p className={s.groupLabel}>Phone · {mobile.length}</p>
          <div className={s.phones}>{mobile.map((x, k) => item(x, desktop.length + k, "(min-width: 1480px) 320px, (min-width: 640px) 22vw, 45vw"))}</div>
        </div>
      )}
      <Lightbox shots={ordered} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </div>
  );
}
