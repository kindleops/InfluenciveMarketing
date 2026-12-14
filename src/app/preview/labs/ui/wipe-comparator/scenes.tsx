"use client";

/* Three subjects for the wipe comparator, each two states of one scene drawn
   from the same geometry, so the divider can stop anywhere and both halves
   still read as one place:

   - Saltglass Baths, the long pool at noon and after dark (SVG, one-point
     perspective from a small 3D model).
   - Harbour Street Library, north front: the survey point cloud and the
     measured elevation drawn from it (canvas and SVG, one shared facade).
   - Sheet 14, a valley: survey contours and shaded relief (canvas, one
     procedural height field).

   All original, drawn in code here: no photographs, no generated images.
   Saltglass Baths and Harbour Street Library are fictional. */

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ------------------------------------------------------------------ */
/* Canvas helper: draws once per size, at up to 2× device pixels.      */

function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    let raf = 0;
    const paint = () => {
      const r = c.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (c.width === Math.round(w * dpr) && c.height === Math.round(h * dpr)) return;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, w, h);
    };
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    });
    ro.observe(c);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [draw]);
  return ref;
}

const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" };

/* ------------------------------------------------------------------ */
/* 1. Saltglass Baths                                                   */

type Mode = "day" | "night";
const F = 820;
const CX = 800;
const CY = 450;
const WATER = -1.95;
const FLOOR = -1.7;
const BACK = 30;
const pr = (x: number, y: number, z: number) => `${(CX + (F * x) / z).toFixed(1)} ${(CY - (F * y) / z).toFixed(1)}`;
const poly = (pts: [number, number, number][]) => `M${pts.map((p) => pr(...p)).join("L")}Z`;
const BAYS = Array.from({ length: 9 }, (_, k) => 3 + k * 3);

function archPoints(x: number, z0: number, z1: number, spring: number, flip: (y: number) => number): [number, number, number][] {
  const zc = (z0 + z1) / 2;
  const r = (z1 - z0) / 2;
  const pts: [number, number, number][] = [[x, flip(FLOOR), z0]];
  pts.push([x, flip(spring), z0]);
  for (let i = 1; i < 14; i++) {
    const t = Math.PI - (i / 14) * Math.PI;
    pts.push([x, flip(spring + Math.sin(t) * r), zc + Math.cos(t) * r]);
  }
  pts.push([x, flip(spring), z1]);
  pts.push([x, flip(FLOOR), z1]);
  return pts;
}

const PAL = {
  day: { sky0: "#a9d4ea", sky1: "#f6e7cc", sea: "#6fa9bd", ceil0: "#efe6d6", ceil1: "#d8ccb7", wall: "#e6dccb", wall2: "#d3c6b0", aisle0: "#f2e5c9", aisle1: "#9c8f79", reveal: "#bfb19a", deck: "#e2d7c4", coping: "#f3ede2", water0: "#a6e2da", water1: "#1d7781", rib: "#c9bba3", line: "rgba(110, 92, 66, 0.35)" },
  night: { sky0: "#060c24", sky1: "#1e2d58", sea: "#0d1a33", ceil0: "#121828", ceil1: "#0b0f1a", wall: "#252b3b", wall2: "#1b2030", aisle0: "#2a2018", aisle1: "#07080d", reveal: "#141826", deck: "#1d2231", coping: "#2b3144", water0: "#0b2a36", water1: "#0f5560", rib: "#323a50", line: "rgba(255, 210, 150, 0.12)" },
};

function Arcade({ side, mode, mirror = false }: { side: 1 | -1; mode: Mode; mirror?: boolean }) {
  const c = PAL[mode];
  const flip = mirror ? (y: number) => 2 * WATER - y : (y: number) => y;
  const x = 5 * side;
  const out: ReactNode[] = [];
  for (const z0 of [...BAYS].reverse()) {
    const z1 = z0 + 3;
    out.push(<path key={`w${z0}`} d={poly([[x, flip(FLOOR), z0], [x, flip(5.6), z0], [x, flip(5.6), z1], [x, flip(FLOOR), z1]])} fill={mirror ? c.wall2 : c.wall} />);
    out.push(<path key={`o${z0}`} d={`M${archPoints(x, z0 + 0.45, z1 - 0.45, 3.3, flip).map((p) => pr(...p)).join("L")}Z`} fill={`url(#aisle-${mode})`} />);
    // The far reveal of each opening shows the wall's thickness.
    const zr = z1 - 0.45;
    out.push(<path key={`r${z0}`} d={poly([[x, flip(FLOOR), zr], [x + 0.7 * side, flip(FLOOR), zr], [x + 0.7 * side, flip(3.3), zr], [x, flip(3.3), zr]])} fill={c.reveal} />);
  }
  // Impost and cornice lines along the whole arcade.
  out.push(<path key="imp" d={`M${pr(x, flip(3.3), 3)}L${pr(x, flip(3.3), BACK)}M${pr(x, flip(5.6), 3)}L${pr(x, flip(5.6), BACK)}`} stroke={c.line} strokeWidth="2" fill="none" />);
  return <g>{out}</g>;
}

function Baths({ mode }: { mode: Mode }) {
  const c = PAL[mode];
  const day = mode === "day";
  const r = seeded(day ? 3 : 5);
  const vault: ReactNode[] = BAYS.map((z) => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = (i / 24) * Math.PI;
      pts.push(pr(-7 * Math.cos(t), 5.6 + 3 * Math.sin(t), z));
    }
    return <path key={z} d={`M${pts.join("L")}`} stroke={c.rib} strokeWidth={Math.max(1, 60 / z)} fill="none" />;
  });
  const water = poly([
    [-4, WATER, 2.2],
    [4, WATER, 2.2],
    [4, WATER, BACK],
    [-4, WATER, BACK],
  ]);
  const winPts: string[] = [pr(-2.6, FLOOR + 1.2, BACK)];
  for (let i = 0; i <= 20; i++) {
    const t = Math.PI - (i / 20) * Math.PI;
    winPts.push(pr(2.6 * Math.cos(t), 4.4 + 2.6 * Math.sin(t), BACK));
  }
  winPts.push(pr(2.6, FLOOR + 1.2, BACK));
  const lamps = BAYS.slice(1).flatMap((z) => [-1, 1].map((s) => ({ z, s })));
  const stars = Array.from({ length: 60 }, () => ({ x: -2.5 + r() * 5, y: 2.6 + r() * 4.4 }));
  const [wx, wy] = pr(0, 0, BACK).split(" ").map(Number);
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" style={fill} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`ceil-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.ceil1} />
          <stop offset="0.45" stopColor={c.ceil0} />
        </linearGradient>
        <linearGradient id={`aisle-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.aisle0} />
          <stop offset="1" stopColor={c.aisle1} />
        </linearGradient>
        <linearGradient id={`sky-${mode}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky0} />
          <stop offset="0.78" stopColor={c.sky1} />
          <stop offset="0.78" stopColor={c.sea} />
          <stop offset="1" stopColor={c.sea} />
        </linearGradient>
        <linearGradient id={`water-${mode}`} x1="0" y1={CY} x2="0" y2="1000" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={c.water0} />
          <stop offset="1" stopColor={c.water1} />
        </linearGradient>
        <radialGradient id="lamp">
          <stop offset="0" stopColor="#fff3d6" stopOpacity="1" />
          <stop offset="0.12" stopColor="#ffd08a" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#ff9f4a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ff9f4a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glowteal">
          <stop offset="0" stopColor="#7ff0ea" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7ff0ea" stopOpacity="0" />
        </radialGradient>
        <filter id={`ripple-${mode}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.09" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="caustic" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.018 0.06" numOctaves="2" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -2.4 0 0 0 1.05" />
        </filter>
        <clipPath id={`pool-${mode}`}>
          <path d={water} />
        </clipPath>
      </defs>

      <rect width="1600" height="1000" fill={`url(#ceil-${mode})`} />
      {vault}

      {/* Back wall and its window to the sea */}
      <path d={poly([[-7, FLOOR, BACK], [7, FLOOR, BACK], [7, 8.6, BACK], [-7, 8.6, BACK]])} fill={c.wall2} />
      <path d={`M${winPts.join("L")}Z`} fill={`url(#sky-${mode})`} />
      {day ? null : (
        <g>
          {stars.map((s, i) => {
            const [sx, sy] = pr(s.x, s.y, BACK).split(" ").map(Number);
            return <circle key={i} cx={sx} cy={sy} r={i % 7 === 0 ? 1.3 : 0.7} fill="#dfe7ff" opacity={0.4 + (i % 5) * 0.12} />;
          })}
          <circle cx={wx + 28} cy={wy - 118} r="9" fill="#fff6df" />
          <circle cx={wx + 28} cy={wy - 118} r="30" fill="#fff6df" opacity="0.12" />
          <path d={`M${wx + 22} ${wy - 32}h12l6 20h-24z`} fill="#fff1c9" opacity="0.35" />
        </g>
      )}
      <path d={`M${pr(-0.9, FLOOR + 1.2, BACK)}L${pr(-0.9, 6.7, BACK)}M${pr(0.9, FLOOR + 1.2, BACK)}L${pr(0.9, 6.7, BACK)}M${pr(-2.6, 2.4, BACK)}L${pr(2.6, 2.4, BACK)}M${pr(-2.6, 4.4, BACK)}L${pr(2.6, 4.4, BACK)}`} stroke={day ? "#9a8b73" : "#0b0e18"} strokeWidth="3" fill="none" />

      <Arcade side={-1} mode={mode} />
      <Arcade side={1} mode={mode} />

      {/* Decks, coping, water */}
      <path d={poly([[-5, FLOOR, 2.2], [-4, FLOOR, 2.2], [-4, FLOOR, BACK], [-5, FLOOR, BACK]])} fill={c.deck} />
      <path d={poly([[4, FLOOR, 2.2], [5, FLOOR, 2.2], [5, FLOOR, BACK], [4, FLOOR, BACK]])} fill={c.deck} />
      <path d={poly([[-7, FLOOR, BACK - 0.01], [7, FLOOR, BACK - 0.01], [4, FLOOR, BACK - 0.01], [-4, FLOOR, BACK - 0.01]])} fill={c.deck} />
      <path d={water} fill={`url(#water-${mode})`} />

      <g clipPath={`url(#pool-${mode})`}>
        {/* Lane lines on the pool floor, seen through the water */}
        {[-2, 0, 2].map((lx) => (
          <path key={lx} d={poly([[lx - 0.12, -3.6, 2.6], [lx + 0.12, -3.6, 2.6], [lx + 0.12, -3.6, BACK - 1], [lx - 0.12, -3.6, BACK - 1]])} fill={day ? "#0d5c66" : "#0a2a33"} opacity={day ? 0.32 : 0.6} />
        ))}
        {/* The arcade, reflected and broken by ripples */}
        <g filter={`url(#ripple-${mode})`} opacity={day ? 0.42 : 0.55}>
          <Arcade side={-1} mode={mode} mirror />
          <Arcade side={1} mode={mode} mirror />
          <path d={`M${winPts.map((p) => {
            const [px, py] = p.split(" ").map(Number);
            return `${px} ${2 * CY + 2 * ((F * -WATER) / BACK) - py}`;
          }).join("L")}Z`} fill={`url(#sky-${mode})`} />
        </g>
        {day ? <rect width="1600" height="1000" filter="url(#caustic)" opacity="0.22" /> : null}
        {day
          ? null
          : BAYS.slice(1).flatMap((z) =>
              [-1, 1].map((s) => {
                const [gx, gy] = pr(3.9 * s, WATER - 0.2, z + 1.5).split(" ").map(Number);
                const rr = (F * 2.2) / z;
                return <ellipse key={`${z}${s}`} cx={gx} cy={gy} rx={rr} ry={rr * 0.35} fill="url(#glowteal)" />;
              }),
            )}
      </g>
      <path d={poly([[-4.35, FLOOR + 0.02, 2.2], [-4, FLOOR + 0.02, 2.2], [-4, FLOOR + 0.02, BACK], [-4.35, FLOOR + 0.02, BACK]])} fill={c.coping} />
      <path d={poly([[4, FLOOR + 0.02, 2.2], [4.35, FLOOR + 0.02, 2.2], [4.35, FLOOR + 0.02, BACK], [4, FLOOR + 0.02, BACK]])} fill={c.coping} />

      {day ? (
        <g filter="url(#soft)" style={{ mixBlendMode: "screen" }}>
          {[9, 15, 21].map((z, i) => (
            <path key={z} d={poly([[-7, 7.6, z], [-7, 7.6, z + 1.6], [2.6 + i * 0.4, WATER, z + 5.6], [0.6 + i * 0.4, WATER, z + 4]])} fill="#fffaf0" opacity={0.42 - i * 0.08} />
          ))}
          {[9, 15, 21].map((z, i) => (
            <path key={`p${z}`} d={poly([[0.6 + i * 0.4, WATER, z + 4], [2.6 + i * 0.4, WATER, z + 5.6], [3.4 + i * 0.4, WATER, z + 5.2], [1.4 + i * 0.4, WATER, z + 3.4]])} fill="#ffffff" opacity="0.7" />
          ))}
        </g>
      ) : (
        <g>
          {lamps.map(({ z, s }) => {
            const [lx, ly] = pr(4.75 * s, 2.5, z).split(" ").map(Number);
            const [rx, ry] = pr(4.2 * s, 2 * WATER - 2.5, z).split(" ").map(Number);
            const rr = (F * 1.6) / z;
            const [wlx, wly] = pr(4.2 * s, WATER, z).split(" ").map(Number);
            return (
              <g key={`${z}${s}`}>
                <circle cx={lx} cy={ly} r={rr} fill="url(#lamp)" />
                <circle cx={lx} cy={ly} r={Math.max(1.5, (F * 0.16) / z)} fill="#fff6e2" />
                <path d={`M${wlx - rr * 0.08} ${wly}L${wlx + rr * 0.08} ${wly}L${rx + rr * 0.04} ${ry}L${rx - rr * 0.04} ${ry}Z`} fill="#ffc77a" opacity="0.45" filter="url(#soft)" />
              </g>
            );
          })}
        </g>
      )}

      {/* A little atmosphere toward the far end */}
      <rect width="1600" height="1000" fill={day ? "#fff6e6" : "#05070d"} opacity={day ? 0.06 : 0.18} />
    </svg>
  );
}

export function BathsNoon() {
  return (
    <div style={fill} role="img" aria-label="Saltglass Baths, the long pool at noon: sunlight falls through the vault onto turquoise water.">
      <Baths mode="day" />
    </div>
  );
}
export function BathsNight() {
  return (
    <div style={fill} role="img" aria-label="Saltglass Baths after dark: lamps along both arcades, their light streaked in the water, a moon in the far window.">
      <Baths mode="night" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Harbour Street Library, north front                               */

type Seg = { pts: [number, number][]; depth: number; weight: 0 | 1 | 2 | 3 };
type Face = { x: number; y: number; w: number; h: number; depth: number; density: number };

const VIEW = { x: -13, y: -3, w: 62, h: 31.5 };

function arc(cx: number, cy: number, r: number, from: number, to: number, n = 18): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / n;
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r] as [number, number];
  });
}
const rect = (x: number, y: number, w: number, h: number): [number, number][] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
  [x, y],
];

function facade() {
  const segs: Seg[] = [];
  const faces: Face[] = [];
  const glass: { pts: [number, number][] }[] = [];
  const S = (pts: [number, number][], depth: number, weight: Seg["weight"] = 1) => segs.push({ pts, depth, weight });
  S([[-6, 0], [42, 0]], 0, 3);
  S(rect(0, 0, 36, 17), 0, 2);
  faces.push({ x: 0, y: 1.2, w: 36, h: 15.8, depth: 0, density: 26 });
  S([[0, 1.2], [36, 1.2]], 0.1, 1);
  // Rustication on the ground storey of both wings.
  for (let y = 1.8; y < 7.2; y += 0.6) {
    S([[0, y], [11.4, y]], 0, 0);
    S([[24.6, y], [36, y]], 0, 0);
  }
  S([[0, 7.2], [36, 7.2]], 0.2, 1);
  S([[0, 12.9], [36, 12.9]], 0.15, 1);
  // Cornice, parapet.
  S(rect(-0.5, 17, 37, 0.8), 0.5, 2);
  S(rect(0, 17.8, 11.5, 1.2), 0.1, 1);
  S(rect(24.5, 17.8, 11.5, 1.2), 0.1, 1);
  faces.push({ x: -0.5, y: 17, w: 37, h: 0.8, depth: 0.5, density: 40 });
  // Drum, dome and lantern behind the portico.
  S(rect(14, 19, 8, 2.5), -4, 1);
  S(arc(18, 21.5, 4, 0, Math.PI, 30), -4, 2);
  for (let i = 1; i < 6; i++) S(arc(18, 21.5, 4, (Math.PI * i) / 6 - 0.001, (Math.PI * i) / 6, 1).concat([[18, 25.2]]), -4, 0);
  S(rect(17.4, 25.5, 1.2, 1.5), -4, 1);
  faces.push({ x: 14, y: 19, w: 8, h: 2.5, depth: -4, density: 18 });
  // Portico: entablature, pediment, oculus.
  S(rect(11.5, 15.4, 13, 1.6), 1.6, 2);
  faces.push({ x: 11.5, y: 15.4, w: 13, h: 1.6, depth: 1.6, density: 40 });
  S([[11.2, 17.8], [24.8, 17.8], [18, 23.2], [11.2, 17.8]], 1.6, 2);
  S([[12.4, 18.3], [23.6, 18.3], [18, 22.4], [12.4, 18.3]], 1.4, 0);
  S(arc(18, 19.9, 0.75, 0, Math.PI * 2, 24), 1.4, 1);
  // Steps.
  for (let i = 0; i < 4; i++) S([[11.2 - i * 0.3, 0.3 * (i + 1)], [24.8 + i * 0.3, 0.3 * (i + 1)]].reverse() as [number, number][], 2.6 - i * 0.3, 1);
  // The door, behind the columns.
  S([[16.9, 1.2], [16.9, 4.6], ...arc(18, 4.6, 1.1, Math.PI, 0, 16), [19.1, 1.2]], -0.4, 1);
  glass.push({ pts: [[17.1, 1.2], [17.1, 4.6], ...arc(18, 4.6, 0.9, Math.PI, 0, 16), [18.9, 1.2]] });
  // Columns.
  for (let i = 0; i < 6; i++) {
    const cx = 12.4 + i * 2.24;
    S(rect(cx - 0.45, 1.2, 0.9, 14.2), 1.6, 1);
    S(rect(cx - 0.6, 1.2, 1.2, 0.4), 1.7, 1);
    S(rect(cx - 0.62, 14.9, 1.24, 0.5), 1.7, 1);
    for (let f = -0.25; f <= 0.26; f += 0.25) S([[cx + f, 1.6], [cx + f, 14.9]], 1.6, 0);
    faces.push({ x: cx - 0.45, y: 1.2, w: 0.9, h: 14.2, depth: 1.6, density: 60 });
  }
  // Windows on three storeys of both wings.
  const wingX = [2.5, 5, 7.5, 10, 26, 28.5, 31, 33.5];
  for (const cx of wingX) {
    const w = 1.5;
    const g = [cx - w / 2, cx + w / 2];
    S([[g[0], 2.2], [g[0], 5.4], ...arc(cx, 5.4, w / 2, Math.PI, 0, 12), [g[1], 2.2], [g[0], 2.2]], -0.3, 1);
    glass.push({ pts: [[g[0] + 0.12, 2.3], [g[0] + 0.12, 5.4], ...arc(cx, 5.4, w / 2 - 0.12, Math.PI, 0, 12), [g[1] - 0.12, 2.3]] });
    S(rect(g[0], 8.2, w, 3.6), -0.3, 1);
    S([[g[0] - 0.2, 11.95], [cx, 12.5], [g[1] + 0.2, 11.95], [g[0] - 0.2, 11.95]], 0.2, 1);
    S([[g[0] - 0.15, 8.1], [g[1] + 0.15, 8.1]], 0.2, 1);
    glass.push({ pts: rect(g[0] + 0.12, 8.32, w - 0.24, 3.36) });
    S([[cx, 8.32], [cx, 11.68]], -0.35, 0);
    S([[g[0], 10], [g[1], 10]], -0.35, 0);
    S(rect(g[0] + 0.1, 13.6, w - 0.2, 2.2), -0.3, 1);
    glass.push({ pts: rect(g[0] + 0.22, 13.72, w - 0.44, 1.96) });
  }
  return { segs, faces, glass };
}
const FACADE = facade();

function viewFit(w: number, h: number) {
  const s = Math.max(w / VIEW.w, h / VIEW.h);
  const ox = (w - VIEW.w * s) / 2 - VIEW.x * s;
  const oy = (h - VIEW.h * s) / 2 + (VIEW.y + VIEW.h) * s;
  return { s, X: (x: number) => ox + x * s, Y: (y: number) => oy - y * s };
}

function depthColor(d: number, k: number): string {
  // Recessed: violet blue. Wall plane: cyan. Proud of the wall: amber.
  const stops: [number, [number, number, number]][] = [
    [-4, [92, 84, 220]],
    [-0.4, [70, 120, 255]],
    [0, [80, 214, 226]],
    [0.6, [150, 236, 190]],
    [1.6, [255, 206, 110]],
    [2.6, [255, 150, 80]],
  ];
  let a = stops[0];
  let b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (d >= stops[i][0] && d <= stops[i + 1][0]) {
      a = stops[i];
      b = stops[i + 1];
      break;
    }
  }
  const t = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0])));
  const c = a[1].map((v, i) => Math.round((v + (b[1][i] - v) * t) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawCloud(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const { s, X, Y } = viewFit(w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.8);
  g.addColorStop(0, "#0b1018");
  g.addColorStop(1, "#020305");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const r = seeded(17);
  const dot = Math.max(1, Math.min(1.8, s / 22));
  ctx.globalCompositeOperation = "lighter";
  const put = (x: number, y: number, d: number, k: number) => {
    ctx.fillStyle = depthColor(d, k);
    ctx.fillRect(X(x) - dot / 2, Y(y) - dot / 2, dot, dot);
  };
  // Ground in front: a band of returns.
  for (let i = 0; i < 2600; i++) {
    const x = VIEW.x + r() * VIEW.w;
    const y = -r() * 2.6;
    put(x, y, 2 + -y, 0.22 + r() * 0.2);
  }
  for (const f of FACADE.faces) {
    const n = Math.round(f.w * f.h * f.density * 0.5);
    for (let i = 0; i < n; i++) put(f.x + r() * f.w, f.y + r() * f.h, f.depth + (r() - 0.5) * 0.1, 0.32 + r() * 0.22);
  }
  for (const sg of FACADE.segs) {
    const per = [10, 22, 34, 40][sg.weight];
    for (let k = 0; k < sg.pts.length - 1; k++) {
      const [x0, y0] = sg.pts[k];
      const [x1, y1] = sg.pts[k + 1];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(2, Math.round(len * per));
      for (let i = 0; i < n; i++) {
        const t = r();
        const j = 0.035;
        put(x0 + (x1 - x0) * t + (r() - 0.5) * j, y0 + (y1 - y0) * t + (r() - 0.5) * j, sg.depth, 0.55 + r() * 0.45);
      }
    }
  }
  // Two street trees the drawing leaves out.
  for (const [tx, ty] of [
    [-2.6, 6.6],
    [38.8, 6],
  ] as [number, number][]) {
    for (let i = 0; i < 2600; i++) {
      const a = r() * Math.PI * 2;
      const rr = Math.sqrt(r()) * 3.2;
      put(tx + Math.cos(a) * rr * 1.05, ty + Math.sin(a) * rr * 0.95, 3 + r(), 0.18 + r() * 0.3);
    }
    for (let i = 0; i < 300; i++) put(tx + (r() - 0.5) * 0.4, r() * 4, 3, 0.4);
  }
  ctx.globalCompositeOperation = "source-over";
}

function CloudCanvas() {
  const ref = useCanvas(drawCloud);
  return <canvas ref={ref} style={fill} />;
}

export function FacadeCloud() {
  return (
    <div style={fill} role="img" aria-label="Harbour Street Library, north front, as a laser-scan point cloud coloured by depth: the portico glows amber, the wall cyan, the windows and dome sink into blue.">
      <CloudCanvas />
    </div>
  );
}

export function FacadeElevation() {
  const toPath = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${x.toFixed(3)} ${(-y).toFixed(3)}`).join("L")}`;
  const sw = [0.025, 0.05, 0.09, 0.16];
  const levels: [number, string][] = [
    [0, "+0.00"],
    [7.2, "+7.20"],
    [12.9, "+12.90"],
    [17.8, "+17.80"],
  ];
  return (
    <div style={fill} role="img" aria-label="The same front as a measured elevation: ink lines on paper, hatched glazing, levels and dimensions.">
      <svg viewBox={`${VIEW.x} ${-(VIEW.y + VIEW.h)} ${VIEW.w} ${VIEW.h}`} preserveAspectRatio="xMidYMid slice" style={fill} aria-hidden="true" focusable="false">
        <defs>
          <pattern id="el-grid" width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M1 0H0V1" fill="none" stroke="#c9d3db" strokeWidth="0.012" />
          </pattern>
          <pattern id="el-glass" width="0.32" height="0.32" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V0.32" stroke="#5b7286" strokeWidth="0.02" />
          </pattern>
        </defs>
        <rect x={VIEW.x} y={-(VIEW.y + VIEW.h)} width={VIEW.w} height={VIEW.h} fill="#f3f4f1" />
        <rect x={VIEW.x} y={-(VIEW.y + VIEW.h)} width={VIEW.w} height={VIEW.h} fill="url(#el-grid)" />
        <path d="M-6 0H42V3H-6z" transform="translate(0 0)" fill="#e6e7e2" />
        <path d={toPath(rect(0, 0, 36, 17))} fill="#fbfbf8" />
        <path d={toPath([[11.2, 17.8], [24.8, 17.8], [18, 23.2], [11.2, 17.8]])} fill="#fbfbf8" />
        {FACADE.glass.map((g, i) => (
          <path key={i} d={toPath(g.pts)} fill="url(#el-glass)" />
        ))}
        {FACADE.segs.map((sg, i) => (
          <path key={i} d={toPath(sg.pts)} fill="none" stroke="#1d2a35" strokeWidth={sw[sg.weight]} strokeLinejoin="round" />
        ))}
        {/* Levels */}
        {levels.map(([y, t]) => (
          <g key={t}>
            <path d={`M-4.6 ${-y}H-0.6`} stroke="#c2461f" strokeWidth="0.04" />
            <path d={`M-4.2 ${-y - 0.42}l0.3 0.42l0.3 -0.42z`} fill="#c2461f" />
            <text x="-3.7" y={-y - 0.22} fontSize="0.5" fill="#c2461f" fontFamily="ui-monospace, monospace">
              {t}
            </text>
          </g>
        ))}
        {/* Dimensions */}
        <g stroke="#1d2a35" strokeWidth="0.03">
          <path d="M0 1.6H36" />
          {[0, 11.5, 24.5, 36].map((x) => (
            <path key={x} d={`M${x - 0.2} 1.8l0.4 -0.4M${x} 1.2v0.8`} />
          ))}
        </g>
        {[
          [5.75, "11 500"],
          [18, "13 000"],
          [30.25, "11 500"],
        ].map(([x, t]) => (
          <text key={x as number} x={x as number} y="1.35" fontSize="0.5" textAnchor="middle" fill="#1d2a35" fontFamily="ui-monospace, monospace">
            {t}
          </text>
        ))}
        <text x="-5.2" y="2.55" fontSize="0.62" fill="#1d2a35" fontWeight="600">
          North elevation
        </text>
        <text x="-5.2" y="2.55" dx="6.4" fontSize="0.5" fill="#5b6670">
          1:100 · Harbour Street Library
        </text>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Sheet 14: a valley                                               */

function hash(i: number, j: number) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x: number, y: number) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j);
  const b = hash(i + 1, j);
  const c = hash(i, j + 1);
  const d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, o: number) {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  for (let k = 0; k < o; k++) {
    s += amp * vnoise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return s;
}
const riverY = (X: number) => 6.1 + 1.3 * Math.sin(X * 0.42 + 0.6) + 0.45 * Math.sin(X * 1.1);
const LAKE_X = 3.4;
const LAKE_Y = 7.3;
function height(X: number, Y: number) {
  // A little domain warp keeps the ridges from looking like noise.
  const wx = X + 0.7 * fbm(X * 0.3 + 5, Y * 0.3 + 2, 3);
  const wy = Y + 0.7 * fbm(X * 0.3 + 1, Y * 0.3 + 7, 3);
  let h = 0.3 * fbm(wx * 0.5 + 3.1, wy * 0.5 + 1.7, 6);
  const ridged = 1 - Math.abs(fbm(wx * 0.8 + 9, wy * 0.8 + 4, 6) * 2 - 1);
  h += Math.exp(-((X - 11.5) ** 2 / 22 + (Y - 2.2) ** 2 / 6)) * (0.22 + 0.62 * ridged * ridged);
  h += 0.26 * Math.exp(-((X - 2.6) ** 2 / 10 + (Y - 1.4) ** 2 / 4)) * (0.4 + ridged);
  h += 0.12 * Math.exp(-((X - 14) ** 2 / 6 + (Y - 9.5) ** 2 / 4)) * (0.5 + ridged);
  const d = Y - riverY(X);
  h -= 0.26 * Math.exp(-(d * d) / 2.6);
  h -= 0.32 * Math.exp(-((X - LAKE_X) ** 2 + (Y - LAKE_Y) ** 2 * 1.5) / 2.2);
  return h;
}

const REGION = { w: 16, h: 10 };
type Grid = { gw: number; gh: number; cell: number; n: Float32Array; s: number; ox: number; oy: number; peak: [number, number, number] };
const gridCache = new Map<string, Grid>();
function terrain(w: number, h: number): Grid {
  const cell = w * h > 1400000 ? 3 : 2;
  const key = `${w}x${h}x${cell}`;
  const hit = gridCache.get(key);
  if (hit) return hit;
  const gw = Math.ceil(w / cell) + 1;
  const gh = Math.ceil(h / cell) + 1;
  const s = Math.max(w / REGION.w, h / REGION.h);
  const ox = (w - REGION.w * s) / 2;
  const oy = (h - REGION.h * s) / 2;
  const raw = new Float32Array(gw * gh);
  let min = Infinity;
  let max = -Infinity;
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const v = height((i * cell - ox) / s, (j * cell - oy) / s);
      raw[j * gw + i] = v;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  let peak: [number, number, number] = [0, 0, -1];
  for (let k = 0; k < raw.length; k++) {
    raw[k] = (raw[k] - min) / (max - min);
    if (raw[k] > peak[2]) peak = [(k % gw) * cell, Math.floor(k / gw) * cell, raw[k]];
  }
  const g = { gw, gh, cell, n: raw, s, ox, oy, peak };
  if (gridCache.size > 6) gridCache.clear();
  gridCache.set(key, g);
  return g;
}
const LAKE = 0.13;
const isLake = (g: Grid, i: number, j: number) => {
  const X = (i * g.cell - g.ox) / g.s;
  const Y = (j * g.cell - g.oy) / g.s;
  return g.n[j * g.gw + i] < LAKE && (X - LAKE_X) ** 2 + (Y - LAKE_Y) ** 2 < 7;
};
const metres = (n: number) => Math.round(120 + n * 1600);

function riverPath(ctx: CanvasRenderingContext2D, g: Grid) {
  ctx.beginPath();
  for (let X = 16.5; X >= LAKE_X + 0.4; X -= 0.08) {
    const px = g.ox + X * g.s;
    const py = g.oy + riverY(X) * g.s;
    if (X === 16.5) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
}

function drawRelief(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = terrain(w, h);
  const img = new ImageData(g.gw, g.gh);
  const tints: [number, [number, number, number]][] = [
    [0, [92, 128, 84]],
    [0.22, [122, 150, 92]],
    [0.4, [176, 178, 120]],
    [0.56, [204, 180, 132]],
    [0.72, [166, 132, 98]],
    [0.86, [182, 176, 168]],
    [1, [246, 245, 240]],
  ];
  const L = [-0.62, -0.58, 0.53];
  for (let j = 0; j < g.gh; j++)
    for (let i = 0; i < g.gw; i++) {
      const k = j * g.gw + i;
      const n = g.n[k];
      const k3 = (2 * g.s) / g.cell;
      const dx = (g.n[j * g.gw + Math.min(g.gw - 1, i + 1)] - g.n[j * g.gw + Math.max(0, i - 1)]) * k3;
      const dy = (g.n[Math.min(g.gh - 1, j + 1) * g.gw + i] - g.n[Math.max(0, j - 1) * g.gw + i]) * k3;
      const len = Math.hypot(dx, dy, 1);
      const shade = Math.max(0, (-dx * L[0] - dy * L[1] + L[2]) / len);
      let c: number[];
      if (isLake(g, i, j)) {
        const depth = (LAKE - n) / LAKE;
        c = [70 - depth * 30, 124 - depth * 30, 156 - depth * 20];
      } else {
        let a = tints[0];
        let b = tints[tints.length - 1];
        for (let t = 0; t < tints.length - 1; t++)
          if (n >= tints[t][0] && n <= tints[t + 1][0]) {
            a = tints[t];
            b = tints[t + 1];
            break;
          }
        const t = (n - a[0]) / (b[0] - a[0] || 1);
        const lit = 0.5 + shade * 0.78;
        c = a[1].map((v, q) => (v + (b[1][q] - v) * t) * lit);
      }
      img.data[k * 4] = c[0];
      img.data[k * 4 + 1] = c[1];
      img.data[k * 4 + 2] = c[2];
      img.data[k * 4 + 3] = 255;
    }
  const tmp = document.createElement("canvas");
  tmp.width = g.gw;
  tmp.height = g.gh;
  tmp.getContext("2d")!.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(tmp, 0, 0, g.gw * g.cell, g.gh * g.cell);
  riverPath(ctx, g);
  ctx.strokeStyle = "rgba(60, 110, 150, 0.9)";
  ctx.lineWidth = Math.max(1.6, g.s * 0.035);
  ctx.lineCap = "round";
  ctx.stroke();
  // Haze at the far edge, a soft vignette.
  const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(20,18,14,0.28)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
}

function drawContours(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = terrain(w, h);
  ctx.fillStyle = "#f2eee3";
  ctx.fillRect(0, 0, w, h);
  // Lake: a mask at grid resolution, smoothed as it is scaled up.
  const mask = new ImageData(g.gw, g.gh);
  for (let j = 0; j < g.gh; j++)
    for (let i = 0; i < g.gw; i++)
      if (isLake(g, i, j)) {
        const k = (j * g.gw + i) * 4;
        mask.data[k] = 196;
        mask.data[k + 1] = 222;
        mask.data[k + 2] = 230;
        mask.data[k + 3] = 255;
      }
  const mc = document.createElement("canvas");
  mc.width = g.gw;
  mc.height = g.gh;
  mc.getContext("2d")!.putImageData(mask, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(mc, 0, 0, g.gw * g.cell, g.gh * g.cell);
  // Kilometre grid.
  ctx.strokeStyle = "rgba(70, 110, 140, 0.32)";
  ctx.lineWidth = 0.7;
  ctx.fillStyle = "rgba(50, 90, 120, 0.85)";
  ctx.font = "500 11px ui-monospace, Menlo, monospace";
  for (let X = 0; X <= 16; X += 2) {
    const px = g.ox + X * g.s;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
    if (px > 10 && px < w - 30) ctx.fillText(String(40 + X), px + 4, 14);
  }
  for (let Y = 0; Y <= 10; Y += 2) {
    const py = g.oy + Y * g.s;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
    if (py > 24 && py < h - 10) ctx.fillText(String(78 - Y), 6, py - 4);
  }
  // Contours by marching squares, every 0.04 of the range; every fifth is an index contour.
  const step = 0.025;
  const labels: { x: number; y: number; a: number; t: string }[] = [];
  const lines: Path2D[] = [new Path2D(), new Path2D()];
  for (let j = 0; j < g.gh - 1; j++)
    for (let i = 0; i < g.gw - 1; i++) {
      const a = g.n[j * g.gw + i];
      const b = g.n[j * g.gw + i + 1];
      const c = g.n[(j + 1) * g.gw + i + 1];
      const d = g.n[(j + 1) * g.gw + i];
      const lo = Math.min(a, b, c, d);
      const hi = Math.max(a, b, c, d);
      for (let lv = Math.ceil(lo / step) * step; lv <= hi; lv += step) {
        const pts: [number, number][] = [];
        const x0 = i * g.cell;
        const y0 = j * g.cell;
        const C = g.cell;
        if ((a < lv) !== (b < lv)) pts.push([x0 + ((lv - a) / (b - a)) * C, y0]);
        if ((b < lv) !== (c < lv)) pts.push([x0 + C, y0 + ((lv - b) / (c - b)) * C]);
        if ((c < lv) !== (d < lv)) pts.push([x0 + C - ((lv - c) / (d - c)) * C, y0 + C]);
        if ((d < lv) !== (a < lv)) pts.push([x0, y0 + C - ((lv - d) / (a - d)) * C]);
        if (pts.length < 2) continue;
        const idx = Math.round(lv / step) % 4 === 0 ? 1 : 0;
        lines[idx].moveTo(pts[0][0], pts[0][1]);
        lines[idx].lineTo(pts[1][0], pts[1][1]);
        if (pts.length === 4) {
          lines[idx].moveTo(pts[2][0], pts[2][1]);
          lines[idx].lineTo(pts[3][0], pts[3][1]);
        }
        if (idx && (i * 7 + j * 13) % 97 === 0) {
          const x = (pts[0][0] + pts[1][0]) / 2;
          const y = (pts[0][1] + pts[1][1]) / 2;
          if (x > 40 && x < w - 40 && y > 30 && y < h - 30 && labels.every((l) => Math.hypot(l.x - x, l.y - y) > 170)) {
            let ang = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);
            if (ang > Math.PI / 2) ang -= Math.PI;
            if (ang < -Math.PI / 2) ang += Math.PI;
            labels.push({ x, y, a: ang, t: String(metres(lv)) });
          }
        }
      }
    }
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(150, 98, 52, 0.62)";
  ctx.lineWidth = 0.75;
  ctx.stroke(lines[0]);
  ctx.strokeStyle = "rgba(120, 72, 32, 0.95)";
  ctx.lineWidth = 1.5;
  ctx.stroke(lines[1]);
  // River and lake shore.
  riverPath(ctx, g);
  ctx.strokeStyle = "#3f7fa6";
  ctx.lineWidth = Math.max(1.4, g.s * 0.03);
  ctx.lineCap = "round";
  ctx.stroke();
  // Labels on index contours.
  ctx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const l of labels.slice(0, 14)) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.a);
    const tw = ctx.measureText(l.t).width + 6;
    ctx.fillStyle = "#f2eee3";
    ctx.fillRect(-tw / 2, -7, tw, 14);
    ctx.fillStyle = "rgb(120, 72, 32)";
    ctx.fillText(l.t, 0, 0.5);
    ctx.restore();
  }
  // Summit.
  const [px, py, pn] = g.peak;
  ctx.fillStyle = "#1e1a14";
  ctx.beginPath();
  ctx.moveTo(px, py - 6);
  ctx.lineTo(px + 5, py + 3);
  ctx.lineTo(px - 5, py + 3);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = "left";
  ctx.font = "600 12px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(`${metres(pn)}`, px + 9, py);
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillStyle = "#2f6688";
  ctx.textAlign = "center";
  ctx.fillText("Lake Imbery", g.ox + LAKE_X * g.s, g.oy + (LAKE_Y + 1.5) * g.s);
}

export function GroundContours() {
  const ref = useCanvas(drawContours);
  return (
    <div style={fill} role="img" aria-label="Sheet 14, a valley in survey contours: brown lines every 20 metres, index contours labelled, a river and a lake in blue on cream paper.">
      <canvas ref={ref} style={fill} />
    </div>
  );
}
export function GroundRelief() {
  const ref = useCanvas(drawRelief);
  return (
    <div style={fill} role="img" aria-label="The same valley as shaded relief: green floor, ochre slopes, rock and snow on the summit ridge, lit from the north-west.">
      <canvas ref={ref} style={fill} />
    </div>
  );
}

export type Subject = { id: string; code: [string, string]; n: string; title: string; place: string; line: string; before: () => ReactNode; after: () => ReactNode; beforeLabel: string; afterLabel: string };

export const SUBJECTS: Subject[] = [
  {
    id: "light",
    code: ["BathsNoon", "BathsNight"],
    n: "01",
    title: "Light",
    place: "Saltglass Baths, the long pool",
    line: "Noon through the vault, then the lamps after closing. One room, two lights.",
    before: BathsNoon,
    after: BathsNight,
    beforeLabel: "Noon",
    afterLabel: "After dark",
  },
  {
    id: "survey",
    code: ["FacadeCloud", "FacadeElevation"],
    n: "02",
    title: "Survey",
    place: "Harbour Street Library, north front",
    line: "The scan as it came off site, and the elevation drawn from it. The trees stay in the scan.",
    before: FacadeCloud,
    after: FacadeElevation,
    beforeLabel: "Point cloud",
    afterLabel: "Measured elevation",
  },
  {
    id: "ground",
    code: ["GroundContours", "GroundRelief"],
    n: "03",
    title: "Ground",
    place: "Sheet 14, the Imbery valley",
    line: "The surveyor’s contours and the same ground in shaded relief, from one height field.",
    before: GroundContours,
    after: GroundRelief,
    beforeLabel: "Contours",
    afterLabel: "Relief",
  },
];
