import type { ReactNode } from "react";

/*
 * The chapters' icons: one small set, drawn for this section. 16px on a
 * 16-unit grid, a 1.5px stroke with round caps and joins, no fills except
 * where a glyph is a solid mark. Status glyphs follow the Linear family:
 * a dashed ring for backlog, an empty ring for to do, a ring with a pie
 * for progress, a filled disc with a check for done, a filled disc with a
 * cross for stopped, a half-filled ring for held. All decorative: each
 * sits next to words that say the same.
 */

const P: Record<string, ReactNode> = {
  search: (
    <>
      <circle cx="7.2" cy="7.2" r="4.4" />
      <path d="M10.4 10.4L13.5 13.5" />
    </>
  ),
  plus: <path d="M8 3.5v9M3.5 8h9" />,
  minus: <path d="M3.5 8h9" />,
  more: (
    <>
      <circle cx="3.6" cy="8" r="0.6" fill="currentColor" />
      <circle cx="8" cy="8" r="0.6" fill="currentColor" />
      <circle cx="12.4" cy="8" r="0.6" fill="currentColor" />
    </>
  ),
  chevronRight: <path d="M6.5 4l4 4-4 4" />,
  chevronDown: <path d="M4 6.5l4 4 4-4" />,
  check: <path d="M3.6 8.4l2.9 2.9 5.9-6.6" />,
  x: <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />,
  clock: (
    <>
      <circle cx="8" cy="8" r="5.6" />
      <path d="M8 5v3.2l2.1 1.4" />
    </>
  ),
  shield: (
    <>
      <path d="M8 2.2l4.8 1.8v3.7c0 3-2 5.1-4.8 6.1-2.8-1-4.8-3.1-4.8-6.1V4z" />
      <path d="M5.9 8.1l1.5 1.5 2.8-3" />
    </>
  ),
  file: (
    <>
      <path d="M4 2.5h5l3 3v8H4z" />
      <path d="M9 2.5v3h3" />
    </>
  ),
  doc: (
    <>
      <path d="M4 2.5h5l3 3v8H4z" />
      <path d="M9 2.5v3h3M6 8.5h4M6 11h2.5" />
    </>
  ),
  pin: (
    <>
      <path d="M8 14s4.4-3.9 4.4-7.4a4.4 4.4 0 0 0-8.8 0C3.6 10.1 8 14 8 14z" />
      <circle cx="8" cy="6.6" r="1.5" />
    </>
  ),
  layers: (
    <>
      <path d="M8 2.5l5.5 3-5.5 3-5.5-3z" />
      <path d="M2.5 8.2L8 11.2l5.5-3M2.5 10.8L8 13.8l5.5-3" />
    </>
  ),
  inbox: (
    <>
      <path d="M2.5 9.5l1.8-5.2a1 1 0 0 1 .9-.8h5.6a1 1 0 0 1 .9.8l1.8 5.2v3a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
      <path d="M2.5 9.5h3l.8 1.5h3.4l.8-1.5h3" />
    </>
  ),
  send: <path d="M8 12.8V3.6M4.2 7.2L8 3.4l3.8 3.8" />,
  paperclip: <path d="M12.6 7.6l-4.8 4.8a2.8 2.8 0 0 1-4-4l5-5a1.9 1.9 0 0 1 2.7 2.7l-5 5a.9.9 0 0 1-1.3-1.3l4.6-4.6" />,
  sparkle: <path d="M8 2.2l1.3 3.6 3.6 1.3-3.6 1.3L8 12l-1.3-3.6L3.1 7.1l3.6-1.3z" />,
  enter: <path d="M12.5 4v3.6a1.4 1.4 0 0 1-1.4 1.4H4M6.6 6.4L4 9l2.6 2.6" />,
  up: <path d="M8 12.5v-9M4.5 7L8 3.5 11.5 7" />,
  down: <path d="M8 3.5v9M4.5 9L8 12.5 11.5 9" />,
  flow: (
    <>
      <rect x="2.2" y="2.5" width="4" height="3.4" rx="1" />
      <rect x="9.8" y="10.1" width="4" height="3.4" rx="1" />
      <path d="M4.2 5.9v2.3a1.6 1.6 0 0 0 1.6 1.6h2.4a1.6 1.6 0 0 1 1.6 1.6v.3" />
    </>
  ),
  activity: <path d="M2 8.4h2.6l1.8-4.2 3.2 8 1.8-3.8H14" />,
  table: (
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.6" />
      <path d="M2.5 6.5h11M2.5 9.8h11M6.6 6.5V13" />
    </>
  ),
  bank: (
    <>
      <path d="M2.5 6.2L8 3l5.5 3.2z" />
      <path d="M3.8 6.6v5M6.6 6.6v5M9.4 6.6v5M12.2 6.6v5M2.5 13h11" />
    </>
  ),
  filter: <path d="M2.8 4h10.4M4.8 8h6.4M6.8 12h2.4" />,
  compose: (
    <>
      <path d="M7.5 3H4a1.5 1.5 0 0 0-1.5 1.5V12A1.5 1.5 0 0 0 4 13.5h7.5A1.5 1.5 0 0 0 13 12V8.5" />
      <path d="M11.8 2.6l1.6 1.6-5.6 5.6-2.1.5.5-2.1z" />
    </>
  ),
  locate: (
    <>
      <circle cx="8" cy="8" r="3.8" />
      <path d="M8 1.8v2.4M8 11.8v2.4M1.8 8h2.4M11.8 8h2.4" />
    </>
  ),
  sidebar: (
    <>
      <rect x="2.2" y="3" width="11.6" height="10" rx="2" />
      <path d="M6.2 3v10" />
    </>
  ),
  share: <path d="M8 2.8v7.4M5 5.6l3-3 3 3M3.5 9v3a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5V9" />,
  comment: <path d="M3 4.2A1.7 1.7 0 0 1 4.7 2.5h6.6A1.7 1.7 0 0 1 13 4.2v5a1.7 1.7 0 0 1-1.7 1.7H7.2L4.4 13.3v-2.4H4.7A1.7 1.7 0 0 1 3 9.2z" />,
  phone: <path d="M5 2.6l1.6 3-1.2 1.2a7.6 7.6 0 0 0 3.8 3.8l1.2-1.2 3 1.6-.5 2a1.4 1.4 0 0 1-1.5 1A10.6 10.6 0 0 1 2 4.1a1.4 1.4 0 0 1 1-1.5z" />,
  gauge: (
    <>
      <path d="M2.8 11.2a5.6 5.6 0 1 1 10.4 0" />
      <path d="M8 9.2l2.4-3" />
    </>
  ),
  target: (
    <>
      <circle cx="8" cy="8" r="5.6" />
      <circle cx="8" cy="8" r="2.6" />
    </>
  ),
  pulse: <path d="M2 8h2.4l1.4-2.6 2.4 5.2 1.6-3.3.9.7H14" />,
  grid: (
    <>
      <rect x="2.5" y="2.5" width="4.4" height="4.4" rx="1.1" />
      <rect x="9.1" y="2.5" width="4.4" height="4.4" rx="1.1" />
      <rect x="2.5" y="9.1" width="4.4" height="4.4" rx="1.1" />
      <rect x="9.1" y="9.1" width="4.4" height="4.4" rx="1.1" />
    </>
  ),
  ring: <circle cx="8" cy="8" r="5.4" />,
};

export type IconName = keyof typeof P;

export function Icon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {P[name]}
    </svg>
  );
}

/** A status glyph, Linear-style. `draw` marks the parts the entrance animates (a check's stroke, a pie's fill). */
export type Status = "backlog" | "todo" | "progress" | "held" | "done" | "stopped" | "event";

export function StatusGlyph({ status, className }: { status: Status; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true" focusable="false" data-status={status}>
      {status === "backlog" && <circle cx="8" cy="8" r="5.6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.2 2.2" />}
      {status === "todo" && <circle cx="8" cy="8" r="5.6" stroke="currentColor" strokeWidth="1.5" />}
      {status === "progress" && (
        <>
          <circle cx="8" cy="8" r="5.6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4.6a3.4 3.4 0 0 1 0 6.8z" fill="currentColor" data-draw="" />
        </>
      )}
      {status === "held" && (
        <>
          <circle cx="8" cy="8" r="5.6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4.6a3.4 3.4 0 0 1 0 6.8z" fill="currentColor" data-draw="" />
        </>
      )}
      {status === "done" && (
        <>
          <circle cx="8" cy="8" r="6.4" fill="currentColor" />
          <path d="M5.3 8.2l1.8 1.8 3.6-3.9" stroke="var(--glyph-ink, #101114)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} data-draw="" />
        </>
      )}
      {status === "stopped" && (
        <>
          <circle cx="8" cy="8" r="6.4" fill="currentColor" />
          <path d="M5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2" stroke="var(--glyph-ink, #101114)" strokeWidth="1.6" strokeLinecap="round" pathLength={1} data-draw="" />
        </>
      )}
      {status === "event" && (
        <>
          <circle cx="8" cy="8" r="6.4" fill="currentColor" />
          <circle cx="8" cy="8" r="2.4" fill="var(--glyph-ink, #101114)" data-draw="" />
        </>
      )}
    </svg>
  );
}
