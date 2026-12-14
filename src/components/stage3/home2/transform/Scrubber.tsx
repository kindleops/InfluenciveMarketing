"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import s from "./transform.module.css";

/*
 * A before/after scrubber: a real slider (role="slider") over the whole
 * sequence. Drag it, click anywhere on the track, or use the keyboard:
 * arrows move a little, Page Up/Down move a step, Home/End go to either end.
 */
export function Scrubber({ label, t, total, starts, names, onSeek, from = "Before", to = "After" }: { label: string; t: number; total: number; starts: number[]; names: string[]; onSeek: (t: number) => void; from?: string; to?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const k = total ? Math.min(1, Math.max(0, t / total)) : 0;
  let step = 0;
  while (step < starts.length - 1 && t >= starts[step + 1]) step++;

  const at = (clientX: number) => {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    onSeek(Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * total);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    at(e.clientX);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e.clientX);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const small = total / 50;
    let n: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") n = t + small;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") n = t - small;
    else if (e.key === "PageUp") n = starts[Math.min(starts.length - 1, step + 1)] + 0.001;
    else if (e.key === "PageDown") n = t - starts[step] > 0.3 ? starts[step] + 0.001 : starts[Math.max(0, step - 1)] + 0.001;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = total;
    if (n === null) return;
    e.preventDefault();
    onSeek(Math.min(total, Math.max(0, n)));
  };

  return (
    <div className={s.scrub}>
      <span className={s.scrubEnd}>{from}</span>
      <div
        ref={track}
        className={s.scrubTrack}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(k * 100)}
        aria-valuetext={`Step ${step + 1} of ${starts.length}: ${names[step]}`}
        onPointerDown={down}
        onPointerMove={move}
        onKeyDown={key}
      >
        <span className={s.scrubRail} aria-hidden="true">
          <span className={s.scrubFill} style={{ transform: `scaleX(${k})` }} />
          {starts.map((st, j) => (
            <span key={j} className={s.scrubTick} data-on={t >= st || undefined} style={{ left: `${(st / total) * 100}%` }} />
          ))}
        </span>
        {/* Chapter labels: each beat's span of the sequence, the current one lit. */}
        <span className={s.scrubLabels} aria-hidden="true">
          {starts.map((st, j) => {
            const en = j < starts.length - 1 ? starts[j + 1] : total;
            return (
              <span key={j} className={s.scrubLabel} data-on={j === step || undefined} data-past={j < step || undefined} style={{ left: `${(st / total) * 100}%`, width: `${((en - st) / total) * 100}%` }}>
                <b>{String(j + 1).padStart(2, "0")}</b>
                <span>{names[j]}</span>
              </span>
            );
          })}
        </span>
        <span className={s.scrubThumb} aria-hidden="true" style={{ left: `${k * 100}%` }}><i /><i /><i /></span>
      </div>
      <span className={s.scrubEnd}>{to}</span>
    </div>
  );
}
