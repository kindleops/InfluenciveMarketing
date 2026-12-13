/*
 * Small optical drawings for the lower page, in SVG, server-rendered. They
 * repeat the materials of the floor above: glass roles standing on a dark
 * floor, light split into a spectrum of failures, and the approval aperture
 * opening one stage at a time.
 */

export type SpecimenShape = "slab" | "prism" | "lens" | "guard";

const ICE = "#bff3ff";

/** One role as a piece of glass on the floor, with its light core and a pool beneath. */
export function Specimen({ shape, id, core = ICE }: { shape: SpecimenShape; id: string; core?: string }) {
  const g = `sp-${id}`;
  return (
    <svg viewBox="0 0 120 150" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${g}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9fcff" stopOpacity="0.34" />
          <stop offset="0.45" stopColor="#7fc9d2" stopOpacity="0.1" />
          <stop offset="1" stopColor="#bff3ff" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`${g}-side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d2a2f" stopOpacity="0.9" />
          <stop offset="1" stopColor="#31656c" stopOpacity="0.5" />
        </linearGradient>
        <radialGradient id={`${g}-pool`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={core} stopOpacity="0.42" />
          <stop offset="1" stopColor={core} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${g}-core`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={core} stopOpacity="0.15" />
          <stop offset="0.5" stopColor={core} stopOpacity="0.95" />
          <stop offset="1" stopColor={core} stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="136" rx="52" ry="9" fill={`url(#${g}-pool)`} />
      {shape === "slab" && (
        <g>
          <path d="M44 22 L80 18 L84 22 L84 132 L80 135 L44 135 Z" fill={`url(#${g}-side)`} />
          <rect x="36" y="20" width="44" height="115" rx="3" fill={`url(#${g}-glass)`} stroke="rgba(225,250,255,0.55)" strokeWidth="1" />
          <rect x="56" y="34" width="4" height="88" rx="2" fill={`url(#${g}-core)`} />
          <path d="M39 24 L39 130" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
          <rect x="33" y="134" width="51" height="4" rx="1" fill="#0b1416" stroke="rgba(160,228,238,0.25)" strokeWidth="0.75" />
        </g>
      )}
      {shape === "prism" && (
        <g>
          <path d="M60 18 L88 132 L60 136 Z" fill={`url(#${g}-side)`} stroke="rgba(225,250,255,0.35)" strokeWidth="1" />
          <path d="M60 18 L32 132 L60 136 Z" fill={`url(#${g}-glass)`} stroke="rgba(225,250,255,0.6)" strokeWidth="1" />
          <path d="M60 30 L60 124" stroke={`url(#${g}-core)`} strokeWidth="3" strokeLinecap="round" />
          <path d="M57 26 L36 128" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
        </g>
      )}
      {shape === "lens" && (
        <g>
          <path d="M60 104 L60 132" stroke="#1b2a2d" strokeWidth="3" />
          <ellipse cx="60" cy="134" rx="16" ry="4" fill="#0b1416" stroke="rgba(160,228,238,0.3)" strokeWidth="0.75" />
          <ellipse cx="60" cy="64" rx="30" ry="42" fill={`url(#${g}-glass)`} stroke="rgba(225,250,255,0.6)" strokeWidth="1" />
          <ellipse cx="64" cy="64" rx="24" ry="36" fill="none" stroke="rgba(225,250,255,0.18)" strokeWidth="1" />
          <ellipse cx="60" cy="64" rx="14" ry="20" fill="none" stroke={core} strokeOpacity="0.9" strokeWidth="2.5" />
          <path d="M42 40 Q36 64 42 88" stroke="rgba(255,255,255,0.5)" strokeWidth="1" fill="none" />
        </g>
      )}
      {shape === "guard" && (
        <g>
          <path d="M14 98 L106 92 L106 132 L14 136 Z" fill={`url(#${g}-glass)`} stroke="rgba(225,250,255,0.5)" strokeWidth="1" />
          {Array.from({ length: 11 }, (_, k) => {
            const x = 22 + k * 8;
            return <path key={k} d={`M${x} ${97.5 - k * 0.5} L${x} ${135.5 - k * 0.3}`} stroke={k === 6 ? core : "rgba(225,250,255,0.16)"} strokeOpacity={k === 6 ? 0.9 : 1} strokeWidth={k === 6 ? 2 : 1} />;
          })}
          <path d="M14 98 L106 92" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

/** Spectral colours for the failure classes, from ice through green and amber to vermilion. */
export const SPECTRUM = ["#bff3ff", "#8fe3ef", "#6fd8d0", "#4fdca2", "#c9dc6a", "#ffb84f", "#ff8a4c", "#ff6a48"];

/**
 * A white beam enters a prism and leaves as eight rays, one per failure
 * class. The rays end at the tops of the columns below, which are spaced
 * evenly, so the drawing stretches with the grid without distorting the prism.
 */
export function Dispersion({ cls }: { cls: { root: string; rays: string; prism: string } }) {
  const n = SPECTRUM.length;
  return (
    <div className={cls.root} aria-hidden="true">
      <svg viewBox="0 0 1000 150" preserveAspectRatio="none" className={cls.rays}>
        <defs>
          <linearGradient id="disp-in" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="500" y2="40">
            <stop offset="0" stopColor="#e6f8fb" stopOpacity="0" />
            <stop offset="1" stopColor="#e6f8fb" stopOpacity="0.9" />
          </linearGradient>
          {SPECTRUM.map((c, k) => (
            <linearGradient key={c} id={`disp-${k}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c} stopOpacity="0.95" />
              <stop offset="1" stopColor={c} stopOpacity="0.35" />
            </linearGradient>
          ))}
        </defs>
        <path d="M0 40 L500 40" stroke="url(#disp-in)" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
        {SPECTRUM.map((c, k) => {
          const x = ((k + 0.5) / n) * 1000;
          const sx = 512 + (k - (n - 1) / 2) * 3;
          return <path key={c} d={`M${sx} 46 C ${sx + (x - sx) * 0.15} 90, ${x} 96, ${x} 150`} stroke={`url(#disp-${k})`} strokeWidth="1.5" vectorEffect="non-scaling-stroke" fill="none" />;
        })}
      </svg>
      <svg viewBox="0 0 60 60" className={cls.prism}>
        <defs>
          <linearGradient id="disp-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9fcff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#7fc9d2" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path d="M30 6 L54 52 L6 52 Z" fill="url(#disp-glass)" stroke="rgba(225,250,255,0.7)" strokeWidth="1" />
        <path d="M30 6 L34 52" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
      </svg>
    </div>
  );
}

/**
 * The approval aperture, as on the floor: a black-chrome iris whose opening
 * grows from stage to stage. `open` runs from 0 (almost shut) to 1 (open).
 */
export function Aperture({ open, id }: { open: number; id: string }) {
  const R = 44;
  const ro = 7 + open * 29;
  const blades = 8;
  const pts = Array.from({ length: blades }, (_, k) => {
    const a = (k / blades) * Math.PI * 2 + open * 0.9;
    return [50 + Math.cos(a) * ro, 50 + Math.sin(a) * ro] as const;
  });
  // each blade edge runs from an opening vertex along the opening's side, out to the rim
  const edges = pts.map((p, k) => {
    const q = pts[(k + 1) % blades];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const l = Math.hypot(dx, dy) || 1;
    const ux = dx / l;
    const uy = dy / l;
    // solve |p + t u - c| = R for t > 0
    const px = p[0] - 50;
    const py = p[1] - 50;
    const b = px * ux + py * uy;
    const t = -b + Math.sqrt(Math.max(0, b * b - (px * px + py * py - R * R)));
    return `M${p[0].toFixed(2)} ${p[1].toFixed(2)} L${(p[0] + ux * t).toFixed(2)} ${(p[1] + uy * t).toFixed(2)}`;
  });
  const g = `ap-${id}`;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${g}-light`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f2fdff" stopOpacity="1" />
          <stop offset="0.55" stopColor={ICE} stopOpacity="0.75" />
          <stop offset="1" stopColor="#3f8f99" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id={`${g}-chrome`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a3438" />
          <stop offset="0.5" stopColor="#0c1214" />
          <stop offset="1" stopColor="#1d272a" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r={R + 4} fill="none" stroke="rgba(255,184,79,0.55)" strokeWidth="1" />
      <circle cx="50" cy="50" r={R} fill={`url(#${g}-chrome)`} stroke="rgba(225,250,255,0.28)" strokeWidth="1" />
      <polygon points={pts.map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" ")} fill={`url(#${g}-light)`} />
      {edges.map((d, k) => (
        <path key={k} d={d} stroke="rgba(225,250,255,0.22)" strokeWidth="0.8" />
      ))}
    </svg>
  );
}
