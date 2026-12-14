"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   P1 explained in section: light falling straight down through a convex
   dome of glass held just above the type. Each ray bends where it enters
   the curved top (Snell's law in vector form, the law the playground's
   shader applies per pixel) and again where it leaves the flat underside,
   then lands on the type nearer the centre, which is why type under the
   glass looks magnified. Steep rays in dense glass are reflected back
   inside instead. Drawn in SVG; no WebGL on this page. */

import { useMemo, useState } from "react";
import { Slider } from "../../_site/tool-bench/fields";
import { componentLink } from "../../playgrounds/optical-glass/component-link";
import d from "./directory.module.css";

const VW = 320;
const VH = 200;
const CX = 160;
const GLASS = 120; // flat underside of the glass
const PLATE = 172; // the type, a little below the glass
const HALF = 120; // half the chord
const SAG = 70; // dome height
const R = (HALF * HALF + SAG * SAG) / (2 * SAG);
const CY = GLASS - SAG + R;
const RAYS = Array.from({ length: 11 }, (_, i) => CX + (i / 10 - 0.5) * 2 * HALF * 0.92);
const TOP = 14;

/* Rounded so the server and every browser engine print the same SVG attributes (Math.hypot and friends may differ in the last bit). */
const q = (v: number) => Math.round(v * 1000) / 1000;

/** A ray: where it enters the dome, where it reaches the underside, and where it lands on the type (null when it is reflected back inside). */
type Ray = { x: number; y: number; bx: number; land: number | null };

function trace(n: number): Ray[] {
  const eta = 1 / n;
  return RAYS.map((x) => {
    const dx = x - CX;
    const y = CY - Math.sqrt(R * R - dx * dx);
    const nx = dx / R;
    const ny = (y - CY) / R; // outward normal (pointing up)
    // Entering: incident direction (0, 1), Snell's law in vector form.
    const cosi = -ny;
    const k = 1 - eta * eta * (1 - cosi * cosi);
    const f = eta * cosi - Math.sqrt(Math.max(0, k));
    const tx = f * nx;
    const ty = eta + f * ny;
    const bx = x + tx * ((GLASS - y) / ty);
    // Leaving through the flat underside: n · sin(inside) = sin(outside).
    const sinOut = (n * tx) / Math.sqrt(tx * tx + ty * ty);
    if (Math.abs(sinOut) >= 1) return { x: q(x), y: q(y), bx: q(bx), land: null };
    const land = bx + (sinOut / Math.sqrt(1 - sinOut * sinOut)) * (PLATE - GLASS);
    return { x: q(x), y: q(y), bx: q(bx), land: q(land) };
  });
}

const PRESETS = [
  { n: 1.333, label: "Water" },
  { n: 1.52, label: "Crown glass" },
  { n: 2.42, label: "Diamond" },
];

export function MiniGlass() {
  const [n, setN] = useState(1.52);
  const rays = useMemo(() => trace(n), [n]);
  const out = rays.filter((r) => r.land !== null);
  const edge = out[out.length - 1];
  const shift = edge && edge.land !== null ? (edge.x - edge.land) / HALF : 0;
  const trapped = rays.length - out.length;
  const dome = `M${CX - HALF} ${GLASS} A${R.toFixed(2)} ${R.toFixed(2)} 0 0 1 ${CX + HALF} ${GLASS} Z`;
  const comp = componentLink({ tone: "paper", profile: "convex", bezel: 150, n, thick: 70, disp: 0.02, frost: 0, light: -45 }, 150, 150);

  return (
    <div className={d.mini}>
      <svg viewBox={`0 0 ${VW} ${VH}`} className={d.glassSvg} role="img" aria-label={`Section through a glass dome of index ${n.toFixed(3)} held above the type: eleven vertical rays bend where they enter and leave the glass and land closer to the centre${trapped ? `; ${trapped} are reflected back inside` : ""}.`}>
        <path d={dome} className={d.dome} />
        <line x1={8} x2={VW - 8} y1={PLATE} y2={PLATE} className={d.plate} />
        {rays.map((r, i) => (
          <g key={i}>
            <line x1={r.x} x2={r.x} y1={TOP} y2={r.y} className={d.ray} />
            <line x1={r.x} x2={r.x} y1={r.y} y2={PLATE} className={d.rayGhost} />
            <line x1={r.x} x2={r.bx} y1={r.y} y2={GLASS} className={d.rayIn} />
            {r.land === null ? (
              <path d={`M${r.bx - 3} ${GLASS - 3}l6 6m0 -6l-6 6`} className={d.rayIn} />
            ) : (
              <>
                <line x1={r.bx} x2={r.land} y1={GLASS} y2={PLATE} className={d.rayIn} />
                <circle cx={r.land} cy={PLATE} r="2.2" className={d.land} />
              </>
            )}
          </g>
        ))}
        <text x={10} y={PLATE + 20} className={d.axis}>
          the type
        </text>
        <text x={VW - 10} y={PLATE + 20} className={d.axis} textAnchor="end">
          dashed: where light lands without glass
        </text>
      </svg>
      <div className={d.miniControls}>
        <Slider label="Index of refraction" value={n} min={1} max={2.42} step={0.001} digits={3} onChange={setN} />
        <div className={d.presetRow} role="group" aria-label="Real materials">
          {PRESETS.map((p) => (
            <button key={p.n} type="button" className={d.chip} aria-pressed={Math.abs(n - p.n) < 1e-6} onClick={() => setN(p.n)}>
              {p.label} <span className={d.num}>{p.n}</span>
            </button>
          ))}
        </div>
      </div>
      <p className={d.trackNote}>
        {edge ? `At index ${n.toFixed(3)} the outermost ray that gets through lands ${shift.toFixed(2)} of the radius nearer the centre, so the type looks magnified. ` : ""}
        {trapped ? `${trapped} of 11 rays meet the underside too steeply and reflect back inside (total internal reflection, marked ×). ` : ""}
        The playground computes this bend for every pixel, once per colour channel for dispersion.
      </p>
      <div className={d.miniActions}>
        <a className={d.btn} href={`/preview/labs/playgrounds/optical-glass?n=${n}`}>
          Open the playground at this index
        </a>
        <a className={d.btnQuiet} href={comp.href}>
          Open as a component
        </a>
      </div>
    </div>
  );
}
