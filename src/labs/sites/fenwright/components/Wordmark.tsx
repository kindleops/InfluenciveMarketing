/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Fenwright mark and lettered wordmark as inline SVG, coloured by the
 * site tokens (currentColor for ink, --fw-accent for the pointer).
 * Fictional brand · example by Ascervon Labs. */

import { MARK, letter, widthFromAxis } from "../marks";

export function Mark({ size = 28, pen = 2.6, className, title }: { size?: number; pen?: number; className?: string; title?: string }) {
  const { circle, line, pointer } = MARK;
  return (
    <svg className={className} width={size} height={size} viewBox={`0 0 ${MARK.size} ${MARK.size}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <circle cx={circle.cx} cy={circle.cy} r={circle.r} fill="none" stroke="currentColor" strokeWidth={pen} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth={pen} strokeLinecap="square" />
      <path d={pointer} style={{ fill: "var(--fw-accent)" }} />
    </svg>
  );
}

/** The lettered wordmark. `height` is the cap height in px. */
export function Wordmark({ height = 16, wdth = 68, pen = 1.3, text = "FENWRIGHT", className, title }: { height?: number; wdth?: number; pen?: number; text?: string; className?: string; title?: string }) {
  const l = letter(text, { width: widthFromAxis(wdth), pen });
  const pad = pen / 2 + 0.2;
  const w = l.width + pad * 2;
  const h = l.height + pad * 2;
  return (
    <svg className={className} height={(h / 10) * height} width={(w / 10) * height} viewBox={`${-pad} ${-pad} ${w.toFixed(2)} ${h.toFixed(2)}`} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d={l.d} fill="none" stroke="currentColor" strokeWidth={pen} strokeLinecap="square" strokeLinejoin="miter" strokeMiterlimit={2.5} />
    </svg>
  );
}
