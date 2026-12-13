/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Renders a view (see views.ts) as an inline SVG. Colours come from a
 * palette: by default the site's CSS custom properties, so a token change
 * redraws every plate; the brand kit passes literal values when it exports
 * a drawing as a file. Line weights are pens in screen pixels
 * (non-scaling), like plotted pens at a fixed nib whatever the scale. */

import type { CSSProperties } from "react";
import type { Mark, Pen, View } from "./views";
import s from "./drawing.module.css";

export type Palette = { ink: string; paper: string; accent: string; concrete: string; tone: string; glass: string; font: string };

export const cssPalette: Palette = {
  ink: "var(--fw-ink)",
  paper: "var(--fw-paper)",
  accent: "var(--fw-accent)",
  concrete: "var(--fw-concrete)",
  tone: "var(--fw-tracing)",
  glass: "var(--fw-glass)",
  font: "var(--fw-sans)",
};

const W = { heavy: 2, medium: 1.2, thin: 0.8, hair: 0.5 };

export function penStyle(pen: Pen, p: Palette): CSSProperties {
  const line = (stroke: string, w: number, dash?: string): CSSProperties => ({ fill: "none", stroke, strokeWidth: w, strokeDasharray: dash, vectorEffect: "non-scaling-stroke" });
  const face = (fill: string, stroke: string, w = W.hair): CSSProperties => ({ fill, stroke, strokeWidth: w, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" });
  switch (pen) {
    case "poche":
      return { fill: p.ink };
    case "pocheNew":
      return { fill: p.accent };
    case "heavy":
      return line(p.ink, W.heavy);
    case "medium":
      return line(p.ink, W.medium);
    case "thin":
      return line(p.ink, W.thin);
    case "hair":
      return line(p.ink, W.hair);
    case "hatch":
      return line(p.concrete, W.hair);
    case "chain":
      return line(p.concrete, W.hair, "9 2 2 2");
    case "dash":
      return line(p.ink, W.hair, "4 3");
    case "red":
      return line(p.accent, W.medium + 0.4);
    case "redThin":
      return line(p.accent, W.thin);
    case "redChain":
      return line(p.accent, W.thin, "12 3 2 3");
    case "face":
      return face(p.paper, p.ink);
    case "faceTone":
      return face(p.tone, p.ink);
    case "faceGlass":
      return face(p.glass, p.ink);
    case "faceInk":
      return face(p.ink, p.ink);
    case "faceNew":
      return face(p.accent, p.accent);
    case "faceNewLine":
      return face(p.paper, p.accent, W.thin);
    case "earth":
      return { fill: "url(#__earth)", stroke: "none" };
    case "paperFill":
      return face(p.paper, p.ink, W.thin);
    case "inkFill":
      return { fill: p.ink };
    case "redFill":
      return { fill: p.accent };
    case "text":
      return { fill: p.ink };
    case "textMuted":
      return { fill: p.ink, opacity: 0.7 };
    case "textRed":
      return { fill: p.accent };
  }
}

function MarkEl({ m, p, earth }: { m: Mark; p: Palette; earth: string }) {
  const style = penStyle(m.pen, p);
  if (m.pen === "earth") style.fill = `url(#${earth})`;
  if (m.k === "path") return <path d={m.d} style={style} />;
  if (m.k === "circle") return <circle cx={m.cx} cy={m.cy} r={m.r} style={style} />;
  return (
    <text x={m.x} y={m.y} textAnchor={m.anchor ?? "start"} transform={m.rot ? `rotate(${m.rot} ${m.x} ${m.y})` : undefined} style={{ ...style, fontFamily: p.font, fontSize: m.size, fontWeight: m.weight ?? 430, fontVariationSettings: '"wdth" 78' }}>
      {m.s}
    </text>
  );
}

export type DrawingProps = {
  view: View;
  /** Unique within the page: used for the hatch pattern id. */
  id: string;
  /** Accessible name of the drawing. */
  label: string;
  palette?: Palette;
  className?: string;
  /** "assemble": layers settle from an exploded state (CSS only; still under reduced motion). */
  motion?: "assemble";
  /** Exploded offset for the motion start, in drawing units per layer. */
  explodeFrom?: number;
  /** Marks the SVG for export by the brand kit (data-export). */
  exportId?: string;
};

export function Drawing({ view, id, label, palette = cssPalette, className, motion, explodeFrom = 26, exportId }: DrawingProps) {
  const [x, y, w, h] = view.box;
  const earth = `${id}-earth`;
  return (
    <svg className={`${s.svg} ${className ?? ""}`} viewBox={`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`} role="img" aria-label={label} data-motion={motion} data-export={exportId}>
      <defs>
        <pattern id={earth} patternUnits="userSpaceOnUse" width="3.2" height="3.2" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="3.2" style={{ stroke: palette.concrete, strokeWidth: 0.45 }} />
        </pattern>
      </defs>
      {view.groups.map((g) => (
        <g
          key={g.id}
          className={motion ? s.layer : undefined}
          style={
            g.layer !== undefined
              ? ({ transform: `translate(0px, ${g.offset ?? 0}px)`, "--from": `${(g.offset ?? 0) - g.layer * explodeFrom}px`, "--to": `${g.offset ?? 0}px`, "--i": g.layer } as CSSProperties)
              : undefined
          }
        >
          {g.marks.map((m, i) => (
            <MarkEl key={i} m={m} p={palette} earth={earth} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * The same marks as a <g>, fitted into a rectangle of another SVG (used for
 * drawings placed on sheets, cards and signs). Strokes stay non-scaling.
 */
export function DrawingMarks({ view, id, palette = cssPalette, x, y, width, height }: { view: View; id: string; palette?: Palette; x: number; y: number; width: number; height: number }) {
  const [vx, vy, vw, vh] = view.box;
  const k = Math.min(width / vw, height / vh);
  const ox = x + (width - vw * k) / 2 - vx * k;
  const oy = y + (height - vh * k) / 2 - vy * k;
  const earth = `${id}-earth`;
  return (
    <g transform={`translate(${ox.toFixed(3)} ${oy.toFixed(3)}) scale(${k.toFixed(5)})`}>
      <defs>
        <pattern id={earth} patternUnits="userSpaceOnUse" width="3.2" height="3.2" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="3.2" style={{ stroke: palette.concrete, strokeWidth: 0.45 }} />
        </pattern>
      </defs>
      {view.groups.map((g) => (
        <g key={g.id} transform={g.offset ? `translate(0 ${g.offset})` : undefined}>
          {g.marks.map((m, i) => (
            <MarkEl key={i} m={m} p={palette} earth={earth} />
          ))}
        </g>
      ))}
    </g>
  );
}
