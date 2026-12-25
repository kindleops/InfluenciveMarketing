"use client";

import type { Film } from "../film";
import o from "../optic.module.css";

/*
 * The four keys of a demonstration that goes step by step (back, play, on,
 * from the start), and the step in words for a visitor who cannot see it.
 */
export function Keys({
  film,
  steps,
  replay,
}: {
  film: Film;
  steps: readonly string[];
  /** "From the start", where it means more than the first beat. */ replay?: () => void;
}) {
  const last = steps.length - 1;
  const at = film.beat;
  const again =
    replay ?? (() => (film.still ? film.seek(0) : film.run(0, 0, last)));
  return (
    <>
      <p className="sr-only" aria-live="polite" data-demo-step="">
        <span>{film.playing ? "" : `Step ${at + 1}: ${steps[at]}`}</span>
      </p>
      <Key
        label="Previous step"
        d="M9 2.5 4.5 7 9 11.5"
        onClick={() => film.seek(at - 1)}
        off={at === 0}
      />
      {!film.still && (
        <Key
          label={film.playing ? "Pause" : film.ended ? "Play again" : "Play"}
          d={film.playing ? "M4.5 2.5v9M9.5 2.5v9" : "M4.4 2.4 11 7l-6.6 4.6z"}
          solid={!film.playing}
          onClick={film.toggle}
        />
      )}
      <Key
        label="Next step"
        d="M5 2.5 9.5 7 5 11.5"
        onClick={() => film.seek(at + 1)}
        off={at === last}
      />
      <Key
        label="Replay from the start"
        d="M2.6 7a4.4 4.4 0 1 0 1.4-3.2M3.4 1.6v2.6H6"
        onClick={again}
      />
    </>
  );
}

function Key({
  label,
  d,
  solid,
  off,
  onClick,
}: {
  label: string;
  d: string;
  solid?: boolean;
  off?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={o.transport}
      aria-label={label}
      disabled={off}
      onClick={onClick}
      style={off ? { opacity: 0.35 } : undefined}
    >
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path
          d={d}
          fill={solid ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={solid ? 1 : 1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
