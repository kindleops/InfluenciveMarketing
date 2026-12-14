/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
 *
 * Drawn specimens for the Fenwright guidelines: the drawing conventions the
 * identity is made from, the construction of the mark and the wordmark,
 * clear space, minimum sizes and misuse. All colours are --fw-* variables.
 * Fictional brand · example by Ascervon Labs. */

import type { CSSProperties } from "react";
import { MARK, letter, widthFromAxis } from "@/labs/sites/fenwright/marks";
import { MarkG, WordG, wordWidth } from "./applications";

const INK = "var(--fw-ink)";
const PAPER = "var(--fw-paper)";
const RED = "var(--fw-accent)";
const CON = "var(--fw-concrete)";
const line = (stroke = INK, w = 1, dash?: string): CSSProperties => ({ fill: "none", stroke, strokeWidth: w, strokeDasharray: dash, vectorEffect: "non-scaling-stroke" });
const text = (size: number, fill = INK, weight = 460): CSSProperties => ({ fill, fontFamily: "var(--fw-sans)", fontSize: size, fontWeight: weight, fontVariationSettings: '"wdth" 80' });
const svgStyle: CSSProperties = { display: "block", height: "auto", justifySelf: "stretch" };

/* ---------- the six conventions ---------- */

export function Convention({ kind }: { kind: "section" | "north" | "title" | "hatch" | "dimension" | "datum" }) {
  return (
    <svg viewBox="0 0 120 90" style={svgStyle} aria-hidden="true">
      {kind === "section" ? (
        <g>
          <path d="M6 45H44M76 45H114" style={line(RED, 1.6, "10 3 2 3")} />
          <circle cx="60" cy="45" r="15" style={{ ...line(INK, 1.4), fill: PAPER }} />
          <path d="M45 45H75" style={line(INK, 1)} />
          <path d="M76 45V30L91 45Z" style={{ fill: RED }} />
          <text x="60" y="41" textAnchor="middle" style={text(11, INK, 600)}>
            A
          </text>
          <text x="60" y="56" textAnchor="middle" style={text(8, INK)}>
            02
          </text>
        </g>
      ) : null}
      {kind === "north" ? (
        <g>
          <circle cx="60" cy="50" r="22" style={line(INK, 1)} />
          <path d="M60 18L68 62L60 54Z" style={{ fill: INK }} />
          <path d="M60 18L52 62L60 54Z" style={{ ...line(INK, 1), fill: PAPER }} />
          <text x="60" y="13" textAnchor="middle" style={text(10, INK, 600)}>
            N
          </text>
        </g>
      ) : null}
      {kind === "title" ? (
        <g>
          <rect x="14" y="14" width="92" height="62" style={line(INK, 1.4)} />
          <path d="M14 34H106M14 52H106M60 52V76M83 52V76" style={line(INK, 0.7)} />
          <circle cx="24" cy="24" r="5" style={line(INK, 1)} />
          <path d="M18 24H34" style={line(INK, 1)} />
          <path d="M29 24V19L34 24Z" style={{ fill: RED }} />
          <text x="20" y="46" style={text(8, INK, 560)}>
            Section A–A
          </text>
          <text x="20" y="69" style={text(8, INK, 600)}>
            FW-02-01
          </text>
          <text x="90" y="69" style={text(9, RED, 600)}>
            B
          </text>
        </g>
      ) : null}
      {kind === "hatch" ? (
        <g>
          <defs>
            <pattern id="spec-hatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="5" style={{ stroke: CON, strokeWidth: 1 }} />
            </pattern>
          </defs>
          <rect x="10" y="44" width="100" height="30" style={{ fill: "url(#spec-hatch)" }} />
          <path d="M10 44H110" style={line(INK, 2)} />
          <rect x="30" y="16" width="14" height="28" style={{ fill: INK }} />
          <rect x="76" y="16" width="14" height="28" style={{ fill: RED }} />
        </g>
      ) : null}
      {kind === "dimension" ? (
        <g>
          <path d="M8 50H112" style={line(INK, 0.7)} />
          {[16, 60, 104].map((x) => (
            <g key={x}>
              <path d={`M${x - 4} ${54}L${x + 4} ${46}`} style={line(INK, 1.4)} />
              <path d={`M${x} 40V60`} style={line(INK, 0.6)} />
            </g>
          ))}
          <text x="38" y="44" textAnchor="middle" style={text(10)}>
            3600
          </text>
          <text x="82" y="44" textAnchor="middle" style={text(10)}>
            3600
          </text>
        </g>
      ) : null}
      {kind === "datum" ? (
        <g>
          <path d="M14 52H108" style={line(INK, 0.7)} />
          <path d="M28 52L36 44H20Z" style={{ fill: INK }} />
          <text x="42" y="46" style={text(10)}>
            +2.900 First
          </text>
          <path d="M14 76H108" style={line(INK, 2)} />
        </g>
      ) : null}
    </svg>
  );
}

/* ---------- construction of the mark ---------- */

export function MarkConstruction() {
  const { circle } = MARK;
  const grid = [];
  for (let i = 0; i <= 48; i += 4) grid.push(`M${i} 0V48M0 ${i}H48`);
  return (
    <svg viewBox="-6 -6 60 62" style={svgStyle} role="img" aria-label="Construction of the mark on a 48-unit square: a circle of radius 13 centred at 20, 24; the cutting line from 2 to 46; a right-angled pointer 10.6 units square">
      <path d={grid.join("")} style={line(CON, 0.5)} />
      <rect x="0" y="0" width="48" height="48" style={line(CON, 0.8)} />
      <MarkG x={0} y={0} size={48} />
      <path d={`M${circle.cx} ${circle.cy}L${circle.cx + 9.2} ${circle.cy - 9.2}`} style={line(INK, 0.6, "2 2")} />
      <text x={circle.cx + 3} y={circle.cy - 9} style={text(2.6, INK, 560)}>
        r 13
      </text>
      <path d="M35.4 10.2V8.2M46 10.2V8.2M35.4 9.2H46" style={line(RED, 0.8)} />
      <text x="40.7" y="7" textAnchor="middle" style={text(2.4, RED, 560)}>
        10.6
      </text>
      <path d="M2 52.5H46M2 51V54M46 51V54" style={line(INK, 0.6)} />
      <text x="24" y="51.5" textAnchor="middle" style={text(2.4)}>
        44 · cutting line
      </text>
    </svg>
  );
}

/* ---------- construction of the wordmark ---------- */

export function WordmarkConstruction({ wdth, pen }: { wdth: number; pen: number }) {
  const l = letter("FENWRIGHT", { width: widthFromAxis(wdth), pen });
  const w = l.width;
  const grid: string[] = [];
  for (let y = 0; y <= 10; y += 1) grid.push(`M-2 ${y}H${w + 2}`);
  for (let x = 0; x <= w; x += 1) grid.push(`M${x} -1V11`);
  return (
    <svg viewBox={`-6 -5 ${w + 12} 22`} style={svgStyle} role="img" aria-label={`Construction of the wordmark: nine capitals drawn with one pen of ${pen} units on a 10-unit grid, proportion ${widthFromAxis(wdth).toFixed(2)}`}>
      <path d={grid.join("")} style={line(CON, 0.35)} />
      <path d={`M-2 0H${w + 2}M-2 10H${w + 2}M-2 4.8H${w + 2}`} style={line(RED, 0.6, "3 2")} />
      <path d={l.d} style={{ fill: "none", stroke: INK, strokeWidth: pen, strokeLinecap: "square", strokeLinejoin: "miter", strokeMiterlimit: 2.5, opacity: 0.9 }} />
      <path d={l.d} style={{ fill: "none", stroke: PAPER, strokeWidth: 0.12 }} />
      <path d="M-4 0V10M-5 0H-3M-5 10H-3" style={line(INK, 0.6)} />
      <text x="-4.6" y="-1.4" textAnchor="middle" style={text(1.3)}>
        10
      </text>
      <text x="0" y="14.6" style={text(1.9, INK, 560)}>
        Cap height 10 · bar 4.8 · pen {pen.toFixed(1)} · square ends, mitred corners
      </text>
    </svg>
  );
}

/* ---------- clear space and minimum size ---------- */

export function ClearSpace({ wdth, pen }: { wdth: number; pen: number }) {
  const cap = 20;
  const ww = wordWidth(cap, wdth, pen);
  const W = 48 + 10 + ww + pen * 2;
  const x = 13; // the mark's radius
  return (
    <svg viewBox={`${-x - 8} ${-x - 8} ${W + 2 * x + 16} ${48 + 2 * x + 16}`} style={svgStyle} role="img" aria-label="Clear space: on every side of the lockup, keep a space equal to the radius of the mark's circle (x)">
      <rect x={-x} y={-x} width={W + 2 * x} height={48 + 2 * x} style={{ ...line(RED, 0.8, "4 3"), fill: "none" }} />
      <rect x={0} y={0} width={W} height={48} style={line(CON, 0.5)} />
      <MarkG x={0} y={0} size={48} />
      <WordG x={58} y={14} cap={cap} wdth={wdth} pen={pen} />
      {[
        [`M${-x} 24H0`, -x / 2, 21],
        [`M${W} 24H${W + x}`, W + x / 2, 21],
        [`M24 ${-x}V0`, 27, -x / 2 + 1],
        [`M24 48V${48 + x}`, 27, 48 + x / 2 + 1],
      ].map(([d, tx, ty], i) => (
        <g key={i}>
          <path d={d as string} style={line(RED, 0.8)} />
          <text x={tx as number} y={ty as number} textAnchor="middle" style={text(4.6, RED, 600)}>
            x
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ---------- misuse ---------- */

export function Misuse({ kind, wdth, pen }: { kind: "stretch" | "recolour" | "typeset" | "busy"; wdth: number; pen: number }) {
  const cap = 12;
  return (
    <svg viewBox="0 0 160 70" style={svgStyle} aria-hidden="true">
      {kind === "busy" ? (
        <g>
          <defs>
            <pattern id="spec-busy" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(30)">
              <line x1="0" y1="0" x2="0" y2="4" style={{ stroke: INK, strokeWidth: 0.9 }} />
            </pattern>
          </defs>
          <rect width="160" height="70" style={{ fill: "url(#spec-busy)" }} />
        </g>
      ) : null}
      {kind === "stretch" ? (
        <g transform="translate(71 35) scale(1.3 0.78) translate(-71 -35)">
          <MarkG x={20} y={23} size={24} />
          <WordG x={50} y={29} cap={cap} wdth={wdth} pen={pen} />
        </g>
      ) : kind === "recolour" ? (
        <g>
          <MarkG x={20} y={23} size={24} accent={CON} />
          <WordG x={50} y={29} cap={cap} wdth={wdth} pen={pen} ink={RED} />
        </g>
      ) : kind === "typeset" ? (
        <g>
          <MarkG x={20} y={23} size={24} />
          <text x={50} y={41} style={{ fill: INK, fontFamily: "var(--fw-serif)", fontSize: 17, fontWeight: 600 }}>
            Fenwright
          </text>
        </g>
      ) : (
        <g>
          <MarkG x={20} y={23} size={24} />
          <WordG x={50} y={29} cap={cap} wdth={wdth} pen={pen} />
        </g>
      )}
      <path d="M150 6L158 14M158 6L150 14" style={line(RED, 1.6)} />
    </svg>
  );
}
