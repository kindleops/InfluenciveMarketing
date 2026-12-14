import { useId } from "react";

/* A procedural "photograph" for the optical glass studies: two glass towers
   at dusk over still water, drawn in SVG from a seed. Thousands of small lit
   windows give refraction fine, bright detail to bend, the way city lights
   do through a real window. Not a photograph and never presented as one:
   every use is captioned as drawn. No image files. */

export type DuskTone = "dusk" | "blue" | "night";

const TONES: Record<DuskTone, { sky: [string, string, string, string]; sun: string; haze: string; far: string; tower: string; warm: string; cool: string; water: string }> = {
  dusk: { sky: ["#0d1531", "#28366b", "#b4614f", "#f3b168"], sun: "#ffd59a", haze: "#e59a6a", far: "#1f2440", tower: "#141a30", warm: "#ffcf86", cool: "#9cc4ff", water: "#0b1022" },
  blue: { sky: ["#050a1c", "#11285a", "#3d6aa6", "#9cc0e0"], sun: "#d8ecff", haze: "#6f95c4", far: "#0f1a36", tower: "#0b1328", warm: "#ffd9a0", cool: "#bfe0ff", water: "#060b1a" },
  night: { sky: ["#020308", "#070b18", "#141b33", "#2b2f4a"], sun: "#8f9bd6", haze: "#2c3150", far: "#0a0d1a", tower: "#06080f", warm: "#ffc36b", cool: "#8fb2ff", water: "#03050b" },
};

function rng(seed: number) {
  let st = (seed * 2654435761 + 1013904223) >>> 0 || 1;
  return () => {
    st ^= st << 13;
    st >>>= 0;
    st ^= st >>> 17;
    st ^= st << 5;
    st >>>= 0;
    return st / 4294967296;
  };
}

type Tower = { x: number; w: number; top: number; cols: number; rows: number; warm: string; cool: string; dim: string };

/** Window grid as three paths (warm, cool, dim), so a tower is three DOM nodes, not a thousand. */
function towerPaths(t: Tower, horizon: number, rnd: () => number) {
  const cw = t.w / t.cols;
  const rh = (horizon - t.top) / t.rows;
  const ww = Math.max(1, cw * 0.62);
  const wh = Math.max(1, rh * 0.5);
  let warm = "";
  let cool = "";
  let dim = "";
  for (let r = 0; r < t.rows; r++) {
    // Whole floors tend to be lit or dark together, as offices are.
    const floor = rnd();
    for (let c = 0; c < t.cols; c++) {
      const x = (t.x + c * cw + (cw - ww) / 2).toFixed(1);
      const y = (t.top + r * rh + (rh - wh) / 2).toFixed(1);
      const d = `M${x} ${y}h${ww.toFixed(1)}v${wh.toFixed(1)}h-${ww.toFixed(1)}z`;
      const k = rnd() * 0.6 + floor * 0.55;
      if (k > 0.86) warm += d;
      else if (k > 0.74) cool += d;
      else if (k > 0.4) dim += d;
    }
  }
  return { warm, cool, dim };
}

/** `lite` drops the water ripple and film grain filters: for thumbnails, where many are on screen at once. */
export function DuskImage({ tone = "dusk", seed = 4, lite = false, className, label }: { tone?: DuskTone; seed?: number; lite?: boolean; className?: string; label?: string }) {
  const id = useId().replace(/[^\w-]/g, "");
  const T = TONES[tone];
  const rnd = rng(seed);
  const W = 1600;
  const H = 1000;
  const horizon = 640;

  // A far skyline, then two towers and a low block in front.
  let far = `M0 ${horizon}`;
  for (let x = 0; x <= W; ) {
    const w = 18 + rnd() * 46;
    const h = 30 + Math.pow(rnd(), 2.2) * 170;
    far += `V${(horizon - h).toFixed(0)}H${Math.min(W, x + w).toFixed(0)}`;
    x += w;
  }
  far += `V${horizon}Z`;
  // Tower placement varies with the seed, so no two frames share a skyline.
  const j = (n: number) => (rnd() - 0.5) * 2 * n;
  const towers: Tower[] = [
    { x: 520 + j(90), w: 210 + j(40), top: 120 + j(70), cols: 24, rows: 74 },
    { x: 790 + j(70), w: 150 + j(30), top: 250 + j(80), cols: 17, rows: 56 },
    { x: 1080 + j(110), w: 260 + j(50), top: 380 + j(90), cols: 30, rows: 36 },
    { x: 180 + j(120), w: 190 + j(40), top: 330 + j(90), cols: 21, rows: 42 },
  ].map((t) => ({ ...t, rows: Math.round((t.rows * (horizon - t.top)) / (horizon - 120)) + 12, warm: T.warm, cool: T.cool, dim: T.haze }));
  // Thumbnails frame part of the scene, as a photographer would.
  const zoom = lite ? 1 + rnd() * 0.8 : 1;
  const vw = W / zoom;
  const vh = H / zoom;
  const vx = lite ? rnd() * (W - vw) : 0;
  const vy = lite ? Math.min(H - vh, 80 + rnd() * (H - vh)) : 0;
  const paths = towers.map((t) => towerPaths(t, horizon, rnd));
  const city = (
    <>
      <path d={far} fill={T.far} />
      {towers.map((t, i) => (
        <g key={i}>
          <rect x={t.x - 3} y={t.top} width={t.w + 6} height={horizon - t.top} fill={T.tower} />
          <rect x={t.x - 3} y={t.top} width={t.w + 6} height={horizon - t.top} fill={`url(#${id}-glaze)`} opacity="0.5" />
          <path d={paths[i].dim} fill={t.dim} opacity="0.16" />
          <path d={paths[i].cool} fill={t.cool} opacity="0.75" />
          <path d={paths[i].warm} fill={t.warm} />
          <rect x={t.x + t.w * 0.5 - 1.5} y={t.top - 60 + i * 12} width="3" height={60 - i * 12} fill={T.tower} />
        </g>
      ))}
    </>
  );

  return (
    <svg className={className} viewBox={`${vx.toFixed(0)} ${vy.toFixed(0)} ${vw.toFixed(0)} ${vh.toFixed(0)}`} preserveAspectRatio="xMidYMid slice" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T.sky[0]} />
          <stop offset="0.35" stopColor={T.sky[1]} />
          <stop offset="0.56" stopColor={T.sky[2]} />
          <stop offset="0.64" stopColor={T.sky[3]} />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx="0.66" cy="0.63" r="0.42">
          <stop offset="0" stopColor={T.sun} stopOpacity="0.95" />
          <stop offset="0.18" stopColor={T.sun} stopOpacity="0.35" />
          <stop offset="1" stopColor={T.sun} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-glaze`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.7" stopColor={T.haze} stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T.water} stopOpacity="0.45" />
          <stop offset="1" stopColor={T.water} stopOpacity="0.96" />
        </linearGradient>
        <filter id={`${id}-ripple`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.002 0.09" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.6 2.4" />
        </filter>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={seed + 3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.09 0" />
        </filter>
      </defs>
      <rect width={W} height={horizon + 2} fill={`url(#${id}-sky)`} />
      <rect width={W} height={horizon + 2} fill={`url(#${id}-sun)`} />
      {city}
      <rect y={horizon} width={W} height={H - horizon} fill={T.sky[3]} opacity="0.5" />
      <g filter={lite ? undefined : `url(#${id}-ripple)`}>
        <g transform={`translate(0 ${horizon * 2}) scale(1 -1)`} opacity="0.8">
          <rect width={W} height={horizon} fill={`url(#${id}-sun)`} />
          {city}
        </g>
      </g>
      <rect y={horizon} width={W} height={H - horizon} fill={`url(#${id}-water)`} />
      {lite ? null : <rect width={W} height={H} filter={`url(#${id}-grain)`} />}
    </svg>
  );
}
