"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type { WorkShot } from "@/content/work";
import s from "./Lightbox.module.css";

/**
 * An enlarged capture in a native modal dialog. `index` null means closed.
 * Escape and the close button close it; the arrow keys, the buttons and a
 * horizontal swipe move between captures. The browser returns focus to the
 * control that opened it.
 */
export function Lightbox({
  shots,
  index,
  onClose,
  onIndex,
}: {
  shots: WorkShot[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const startX = useRef<number | null>(null);
  const open = index !== null;
  const n = shots.length;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const go = (k: number) => {
    if (index === null) return;
    const next = Math.max(0, Math.min(n - 1, index + k));
    if (next !== index) onIndex(next);
  };

  const onDown = (e: PointerEvent) => {
    startX.current = e.clientX;
  };
  const onUp = (e: PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const shot = index !== null ? shots[index] : null;

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      aria-label="Enlarged capture"
      data-lenis-prevent=""
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          go(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          go(-1);
        }
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {shot && index !== null && (
        <>
          <div className={s.bar}>
            <p className={s.count} aria-live="polite">
              {index + 1} of {n}
            </p>
            <button type="button" className={s.close} onClick={onClose} autoFocus>
              Close
            </button>
          </div>
          <div className={s.stage} onPointerDown={onDown} onPointerUp={onUp}>
            <figure className={s.figure} data-form={shot.form ?? "desktop"}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static capture, already WebP */}
              <img
                src={shot.src}
                alt={shot.alt}
                width={shot.form === "mobile" ? 1170 : 1600}
                height={shot.form === "mobile" ? 1992 : 1000}
                decoding="async"
                draggable={false}
              />
              <figcaption>
                {shot.caption}
                {shot.redacted && <span>{shot.redacted}</span>}
              </figcaption>
            </figure>
          </div>
          {n > 1 && (
            <div className={s.foot}>
              <button type="button" className={s.nav} onClick={() => go(-1)} disabled={index === 0} aria-label="Previous capture">
                ← Previous
              </button>
              <button type="button" className={s.nav} onClick={() => go(1)} disabled={index === n - 1} aria-label="Next capture">
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
