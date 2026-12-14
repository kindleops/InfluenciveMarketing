"use client";

import s from "./live.module.css";

/* Transport for a living demo: play/pause, replay, step. Under reduced motion
   play is hidden and stepping is the way through. Every control is a real
   button with a visible focus ring and a 40px target. */
export function Transport({ label, i, n, playing, canPlay, onToggle, onReplay, onPrev, onNext, beatLabel }: { label: string; i: number; n: number; playing: boolean; canPlay: boolean; onToggle: () => void; onReplay: () => void; onPrev: () => void; onNext: () => void; beatLabel?: string }) {
  return (
    <div className={s.transport} role="group" aria-label={`${label} controls`}>
      <button type="button" className={s.tbtn} onClick={onPrev} aria-label="Previous step">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
      </button>
      {canPlay ? (
        <button type="button" className={s.tbtn} onClick={onToggle} aria-label={playing ? "Pause" : "Play"} aria-pressed={!playing}>
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5v9M10.5 3.5v9" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z" data-fill="" /></svg>
          )}
        </button>
      ) : null}
      <button type="button" className={s.tbtn} onClick={onNext} aria-label="Next step">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
      </button>
      <button type="button" className={s.tbtn} onClick={onReplay} aria-label="Replay from the start">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6" /></svg>
      </button>
      {/* Announce steps the visitor takes (they pause playback), never autoplay. */}
      <span className={s.count} aria-live={playing && canPlay ? "off" : "polite"}>
        <span className={s.countN}>{String(i + 1).padStart(2, "0")}</span>
        <span aria-hidden="true">/</span>
        <span>{String(n).padStart(2, "0")}</span>
        {beatLabel ? <span className={s.countL}>{beatLabel}</span> : null}
      </span>
    </div>
  );
}

/** Scenario chips: a radio group of example runs. */
export function Scenarios<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (id: T) => void }) {
  return (
    <div className={s.chips} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={s.chip} onClick={() => onChange(o.id)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            const k = options.findIndex((x) => x.id === value);
            const n = options[(k + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length];
            onChange(n.id);
            (e.currentTarget.parentElement?.querySelector(`[data-id="${n.id}"]`) as HTMLElement | null)?.focus();
          }}
          data-id={o.id} tabIndex={o.id === value ? 0 : -1}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** The disclosure every demo carries. */
export function Synthetic({ children = "Illustrative run · synthetic data · not a live system" }: { children?: string }) {
  return <p className={s.synthetic}>{children}</p>;
}
