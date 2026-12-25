"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Lightbox } from "@/components/work/Lightbox";
import type { WorkShot } from "@/content/work";
import o from "../optic.module.css";
import s from "./cases.module.css";

/*
 * Looking closer. A page wraps itself in <Looking> once; every capture on it
 * then opens whole, at its own size, in one set the arrow keys walk through.
 */
const Opens = createContext<((src: string) => void) | null>(null);

/** `shots`: every capture of the product, in the order the page shows them. */
export function Looking({ shots, children }: { shots: WorkShot[]; children: ReactNode }) {
  const [at, setAt] = useState<number | null>(null);
  const open = useMemo(() => (src: string) => setAt(Math.max(0, shots.findIndex((x) => x.src === src))), [shots]);
  return (
    <Opens value={open}>
      {children}
      <Lightbox shots={shots} index={at} onClose={() => setAt(null)} onIndex={setAt} />
    </Opens>
  );
}

/** Lies over a capture and opens it. */
export function Look({ src, label }: { src: string; label: string }) {
  const open = useContext(Opens);
  return open && <button type="button" className={s.look} aria-label={`Enlarge: ${label}`} onClick={() => open(src)} />;
}

/** The whole set, from its first picture. */
export function LookAll({ first, children }: { first: string; children: ReactNode }) {
  const open = useContext(Opens);
  return (
    open && (
      <button type="button" className={`${o.link} ${s.all}`} onClick={() => open(first)}>
        {children}
      </button>
    )
  );
}
