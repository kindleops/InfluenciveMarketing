"use client";

import { useState } from "react";
import type { WorkShot } from "@/content/work";
import { Lightbox } from "./Lightbox";
import { ShotImg } from "./Shot";
import s from "./WorkGallery.module.css";

/**
 * The captures of a product without an individual treatment: the first
 * desktop screen large, the rest in two columns, phone screens in a row.
 * Each opens enlarged in the lightbox, in the same order.
 */
export function WorkGallery({ shots }: { shots: WorkShot[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const desktop = shots.filter((x) => x.form !== "mobile");
  const mobile = shots.filter((x) => x.form === "mobile");
  const ordered = [...desktop, ...mobile];

  const item = (x: WorkShot, k: number, sizes: string) => (
    <figure key={x.src} className={s.item} data-form={x.form ?? "desktop"}>
      <button type="button" className={s.open} onClick={() => setOpen(k)} aria-label={`Enlarge: ${x.caption}`}>
        <ShotImg shot={x} sizes={sizes} />
      </button>
      <figcaption className={s.cap}>
        {x.caption}
        {x.redacted && <span className={s.redacted}>{x.redacted}</span>}
      </figcaption>
    </figure>
  );

  return (
    <div className={s.gallery}>
      {desktop.length > 0 && (
        <div>
          <p className={s.groupLabel}>Desktop · {desktop.length}</p>
          <div className={s.desk}>{desktop.map((x, k) => item(x, k, k === 0 ? "(min-width: 1480px) 1380px, 92vw" : "(min-width: 860px) 46vw, 92vw"))}</div>
        </div>
      )}
      {mobile.length > 0 && (
        <div>
          <p className={s.groupLabel}>Phone · {mobile.length}</p>
          <div className={s.phones}>{mobile.map((x, k) => item(x, desktop.length + k, "(min-width: 860px) 240px, 45vw"))}</div>
        </div>
      )}
      <Lightbox shots={ordered} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </div>
  );
}
