import type { ReactNode } from "react";
import { MarkG, WordG } from "@/labs/kits/fenwright/applications";
import type { Tokens } from "@/labs/sites/fenwright/tokens";
import { mix } from "@/labs/sites/fenwright/tokens";
import k from "./kit.module.css";

/* Fenwright materials, close up: the four surfaces the identity is made on,
   drawn as SVG with light. Paper fibre, glass grain and brushed metal are
   procedural noise (feTurbulence); the impressions are lit from the upper
   left with feDiffuseLighting, so the letterpress sits in the board and the
   engraving cuts into the plate. No photography. */

const W = 480;
const H = 340;

/** Raised or pressed artwork: the shape's alpha becomes a height map with
    fibre noise in it, lit from the upper left, multiplied onto the stock;
    `ink` (if any) is laid into the impression. */
function Press({ id, stock, ink, depth = 1, noise = 0.06, freq = 0.9, children }: { id: string; stock: string; ink?: string; depth?: number; noise?: number; freq?: number; children: ReactNode }) {
  return (
    <>
      <filter id={id} filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H} colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="4" seed="7" result="fibre" />
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="blur" />
        <feComposite in="blur" in2="fibre" operator="arithmetic" k2={-0.5 * depth} k3={noise} k4={1 - noise} result="height" />
        <feDiffuseLighting in="height" surfaceScale="3.5" diffuseConstant="1.5" lightingColor="#ffffff" result="lit">
          <feDistantLight azimuth="225" elevation="42" />
        </feDiffuseLighting>
        <feFlood floodColor={stock} result="stock" />
        <feBlend in="lit" in2="stock" mode="multiply" result="paper" />
        {ink ? (
          <>
            <feFlood floodColor={ink} result="inkC" />
            <feComposite in="inkC" in2="SourceAlpha" operator="in" result="inked" />
            <feMerge>
              <feMergeNode in="paper" />
              <feMergeNode in="inked" />
            </feMerge>
          </>
        ) : null}
      </filter>
      <g filter={`url(#${id})`}>{children}</g>
    </>
  );
}

function Tile({ title, spec, children, label }: { title: string; spec: string; label: string; children: ReactNode }) {
  return (
    <figure className={k.material}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {children}
      </svg>
      <figcaption>
        <b>{title}</b>
        <span>{spec}</span>
      </figcaption>
    </figure>
  );
}

export function Materials({ tokens: t, wdth, pen }: { tokens: Tokens; wdth: number; pen: number }) {
  const brass = ["#6f5120", "#c9a85a", "#f0dc9c"];
  return (
    <div className={k.materials}>
      <Tile title="Letterpress on cotton board" spec="600 gsm, uncoated, natural white. Ink and survey red, one pass each; the impression is meant to be felt." label="Close-up of a business card: the Fenwright mark and name pressed into thick cotton board, lit from the upper left">
        <Press id="fm-lp" stock={mix(t.paper, "#ffffff", 0.2)} ink={t.ink} depth={1} noise={0.09} freq={0.75}>
          <g transform="translate(58 70)">
            <MarkG x={0} y={0} size={150} ink="#000" accent="#000" />
            <WordG x={0} y={196} cap={44} wdth={wdth} pen={pen} ink="#000" />
          </g>
        </Press>
        <g transform="translate(58 70)">
          <MarkG x={0} y={0} size={150} ink="transparent" accent={t.accent} />
        </g>
        <path d={`M0 ${H - 26}H${W}`} stroke={mix(t.paper, t.ink, 0.25)} strokeWidth="1.2" />
        <rect y={H - 25} width={W} height="25" fill={mix(t.ink, t.concrete, 0.3)} />
      </Tile>

      <Tile title="Frosted film on toughened glass" spec="12 mm low-iron glass, the mark cut from etch-effect film on the inside face. Reads from the street, lets light through." label="Close-up of the studio door glass: the Fenwright mark and name in frosted film, the green edge of the glass at the left">
        <defs>
          <linearGradient id="fm-room" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={mix(t.ink, "#3d4b55", 0.5)} />
            <stop offset="1" stopColor={mix(t.ink, "#101214", 0.3)} />
          </linearGradient>
          <linearGradient id="fm-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5d8a7a" />
            <stop offset="0.5" stopColor="#a9cbbf" />
            <stop offset="1" stopColor="#3e6658" />
          </linearGradient>
          <filter id="fm-etch" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="3" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.7 0.25" result="grain" />
            <feComposite in="grain" in2="SourceAlpha" operator="in" />
          </filter>
          <filter id="fm-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#fm-room)" />
        <ellipse cx="330" cy="120" rx="120" ry="60" fill="#e9c58f" opacity="0.35" filter="url(#fm-blur)" />
        <g filter="url(#fm-etch)" opacity="0.8">
          <g transform="translate(92 88)">
            <MarkG x={0} y={0} size={120} ink="#000" accent="#000" />
            <WordG x={0} y={152} cap={40} wdth={wdth} pen={pen} ink="#000" />
          </g>
        </g>
        <path d="M150 0L300 340H360L210 0Z" fill="#ffffff" opacity="0.06" />
        <rect width="26" height={H} fill="url(#fm-edge)" />
        <rect x="26" width="2" height={H} fill="#ffffff" opacity="0.5" />
      </Tile>

      <Tile title="Engraved brass, filled" spec="3 mm brass plate, the name engraved 0.4 mm and filled in black; brushed, lacquered, four countersunk screws." label="Close-up of the brass name plate: the Fenwright name engraved and filled, brushed metal and a countersunk screw">
        <defs>
          <linearGradient id="fm-brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={brass[2]} />
            <stop offset="0.4" stopColor={brass[1]} />
            <stop offset="0.75" stopColor={brass[0]} />
            <stop offset="1" stopColor={brass[1]} />
          </linearGradient>
          <filter id="fm-brush" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <feTurbulence type="fractalNoise" baseFrequency="0.003 0.85" numOctaves="2" seed="11" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 0.94 0 0 0 0 0.78 0 0 0.9 0 -0.3" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <radialGradient id="fm-screw" cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor={brass[2]} />
            <stop offset="1" stopColor={brass[0]} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#fm-brass)" />
        <rect width={W} height={H} fill="#ffffff" filter="url(#fm-brush)" opacity="0.6" />
        <g transform="translate(50 120)">
          <WordG x={1.6} y={1.6} cap={70} wdth={wdth} pen={pen} ink="#fff6d6" />
          <WordG x={-0.8} y={-0.8} cap={70} wdth={wdth} pen={pen} ink="#3a2a0c" />
          <WordG x={0} y={0} cap={70} wdth={wdth} pen={pen} ink="#17120a" />
        </g>
        <text x="52" y="262" fontSize="20" fill="#17120a" style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: '"wdth" 84', letterSpacing: "0.1em" }}>
          ARCHITECTS · FIRST FLOOR
        </text>
        <circle cx="420" cy="290" r="18" fill="url(#fm-screw)" stroke={brass[0]} />
        <path d="M408 290H432" stroke={brass[0]} strokeWidth="3" />
        <path d="M0 0H480" stroke="#fff3c8" strokeWidth="3" opacity="0.7" />
      </Tile>

      <Tile title="Exterior ply, two-pack paint" spec="18 mm WBP plywood on timber posts, ink ground, lettering in paper; edges sealed. Panels 2440 × 1220 mm, butt-jointed." label="Close-up of the corner of a site hoarding panel: painted plywood with its layered edge, a screw head and the Fenwright mark in paper colour">
        <defs>
          <filter id="fm-paint" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.4" numOctaves="3" seed="4" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0.35 0 0 -0.1" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <filter id="fm-wood" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <feTurbulence type="fractalNoise" baseFrequency="0.4 0.03" numOctaves="3" seed="6" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.25 0 0 0 0 0.16 0 0 0 0 0.08 0 0.8 0 0 -0.25" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        <rect width={W} height={H} fill={t.ink} />
        <rect width={W} height={H} fill="#ffffff" filter="url(#fm-paint)" opacity="0.5" />
        <g transform="translate(70 80)">
          <MarkG x={0} y={0} size={130} ink={t.paper} accent={t.accent} />
        </g>
        <text x="70" y="270" fontSize="34" fill={t.paper} style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: `"wdth" ${wdth}`, fontWeight: 540 }}>
          is being built here.
        </text>
        {/* the edge of the sheet: plies of birch and the sealed face */}
        <g transform={`translate(${W - 34} 0)`}>
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={i * 3.8} width="3.8" height={H} fill={i % 2 ? "#c49a6a" : "#d9b588"} />
          ))}
          <rect width="34" height={H} fill="#ffffff" filter="url(#fm-wood)" />
          <rect width="2" height={H} fill="#000000" opacity="0.4" />
        </g>
        <circle cx="400" cy="300" r="8" fill={mix(t.ink, "#ffffff", 0.35)} />
        <path d="M394 300H406M400 294V306" stroke={t.ink} strokeWidth="2" />
      </Tile>
    </div>
  );
}
