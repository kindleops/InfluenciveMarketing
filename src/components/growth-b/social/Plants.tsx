import { useId } from "react";

/*
 * Verdelle's photography, drawn in code: house plants in clay and stoneware
 * pots against painted walls, the shop's own look. Each tile is a square;
 * the social product crops it to each platform's frame.
 */

export type PlantKind = "monstera" | "snake" | "pothos" | "fiddle" | "cactus" | "repot" | "pilea" | "fern" | "shelf";

export const WALLS = {
  sage: ["#c9d3bf", "#b3c0a6"],
  blush: ["#ead2c6", "#dcbcab"],
  sand: ["#e8dcc4", "#d8c8a8"],
  mist: ["#cfd8d8", "#b8c6c6"],
  clay: ["#d9b9a0", "#c69f82"],
  ink: ["#3b4a42", "#2d3a33"],
} as const;
export type Wall = keyof typeof WALLS;

const LEAF = "#3f6b45";
const LEAF2 = "#5b8a57";
const LEAF3 = "#2f5537";

function Pot({ x = 50, w = 26, color = "#c4713f", y = 70 }: { x?: number; w?: number; color?: string; y?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 24} rx={w * 0.75} ry="2.6" fill="rgb(0 0 0 / 0.14)" />
      <path d={`M${x - w / 2} ${y}h${w}l-${w * 0.12} 24h-${w * 0.76}z`} fill={color} />
      <rect x={x - w / 2 - 1.5} y={y - 3} width={w + 3} height="5" rx="1.2" fill={color} style={{ filter: "brightness(1.08)" }} />
    </g>
  );
}

/* What each wall stands on, so the feed has more than one setting. */
const SURFACE: Record<Wall, { top: string; edge: string; grain: string }> = {
  sage: { top: "#c9a77c", edge: "#a98459", grain: "#b48f63" },
  blush: { top: "#ece7e0", edge: "#d5cdc2", grain: "#ddd5ca" },
  sand: { top: "#7a5638", edge: "#5f412a", grain: "#6c4a30" },
  mist: { top: "#c3c1bb", edge: "#a9a69f", grain: "#b5b2ab" },
  clay: { top: "#d8bd94", edge: "#bf9f73", grain: "#c9ab80" },
  ink: { top: "#4a3a2e", edge: "#36291f", grain: "#3f3127" },
};

/** How the photographer framed the shot. */
export type Crop = "wide" | "close" | "left" | "high";
const CROPS: Record<Crop, string> = {
  wide: "",
  close: "translate(-30 -22) scale(1.6)",
  left: "translate(-14 0) scale(1.18)",
  high: "translate(-8 4) scale(1.16)",
};

export function Plant({ kind, wall, uid, crop = "wide" }: { kind: PlantKind; wall: Wall; uid: string; crop?: Crop }) {
  const [a, b] = WALLS[wall];
  const g = `${uid}-${useId().replace(/:/g, "")}`;
  const sf = SURFACE[wall];
  const dark = wall === "ink";
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        {/* Light from the upper right: each shape keeps a lit edge and a shaded one. */}
        <filter id={`${g}-form`} x="-10%" y="-10%" width="120%" height="120%">
          <feOffset in="SourceAlpha" dx="1.1" dy="-1.1" result="up" />
          <feComposite in="SourceAlpha" in2="up" operator="out" result="shadeEdge" />
          <feFlood floodColor="#000" floodOpacity="0.2" />
          <feComposite in2="shadeEdge" operator="in" result="shade" />
          <feOffset in="SourceAlpha" dx="-0.8" dy="0.8" result="down" />
          <feComposite in="SourceAlpha" in2="down" operator="out" result="litEdge" />
          <feFlood floodColor="#fff" floodOpacity="0.16" />
          <feComposite in2="litEdge" operator="in" result="lit" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shade" />
            <feMergeNode in="lit" />
          </feMerge>
        </filter>
        {/* The plant's shadow on the wall, soft as window light leaves it. */}
        <filter id={`${g}-cast`} x="-20%" y="-20%" width="140%" height="140%">
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" />
          <feGaussianBlur stdDeviation="0.9" />
        </filter>
        {/* Film grain, so flat fills read as a photograph. */}
        <filter id={`${g}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect width="100" height="100" fill={`url(#${g})`} />
      {/* Window light falling across the wall, split by the frame. */}
      <path d="M52 0H100V58L78 66Z" fill="#fff" opacity={dark ? 0.06 : 0.16} />
      <path d="M76 0L89 62M52 30L100 26" stroke={b} strokeWidth="1.4" opacity={dark ? 0.5 : 0.35} />
      {/* The surface it stands on. */}
      <rect y="86" width="100" height="14" fill={sf.top} />
      <path d="M0 90.5C20 89.6 46 91.4 100 90.2M0 94C30 93.2 60 95 100 93.6M0 97.4C24 96.8 70 98.2 100 97" stroke={sf.grain} strokeWidth=".6" fill="none" />
      <rect y="85.4" width="100" height="1.2" fill={sf.edge} />
      <g transform={CROPS[crop]}>
        <use href={`#${g}-subject`} transform="translate(7 1.5) skewX(-10)" filter={`url(#${g}-cast)`} />
        <g id={`${g}-subject`} filter={`url(#${g}-form)`}>
      {kind === "monstera" && (
        <g>
          <path d="M50 70C49 56 46 46 40 38M50 70c2-14 8-24 16-30M50 70c0-16 0-26 2-36" stroke={LEAF3} strokeWidth="1.4" fill="none" />
          <path d="M40 38c-14-2-22 8-20 18 8 4 20 0 22-10z" fill={LEAF} />
          <path d="M66 40c12-6 22 2 20 14-8 4-20 0-22-10z" fill={LEAF2} />
          <path d="M52 34c-6-14 4-24 14-22 2 10-4 20-12 24z" fill={LEAF} />
          <path d="M26 48l8-2M30 54l9-4M76 46l-8 0M80 52l-10-2M58 22l-2 8" stroke={a} strokeWidth="1.3" />
          <Pot color="#efe9df" w={28} />
        </g>
      )}
      {kind === "snake" && (
        <g>
          {[
            [40, 22, -6],
            [47, 14, -2],
            [54, 18, 3],
            [60, 28, 8],
            [44, 32, -10],
          ].map(([x, top, lean], i) => (
            <path key={i} d={`M${x} 70C${x} 50 ${x + lean} ${top + 10} ${x + lean / 2} ${top}C${x + 4 + lean} ${top + 12} ${x + 4} 52 ${x + 5} 70z`} fill={i % 2 ? LEAF2 : LEAF3} />
          ))}
          <path d="M42 60c1-6 2-12 4-18M56 58c0-6 0-12 2-16" stroke="#c8d6a4" strokeWidth=".8" opacity=".7" />
          <Pot color="#2f3532" w={26} />
        </g>
      )}
      {kind === "pothos" && (
        <g>
          <rect x="30" y="20" width="40" height="3" rx="1.5" fill="#8a6a4c" />
          <Pot color="#d9cbb6" w={24} y={24} x={50} />
          {[
            [36, 48],
            [32, 60],
            [36, 72],
            [62, 52],
            [66, 64],
            [63, 78],
            [44, 50],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y}c-5-2-6-8-1-10 5 1 6 7 1 10z`} fill={i % 2 ? LEAF2 : LEAF} />
          ))}
          <path d="M40 48c-4 8-6 20-4 28M60 48c4 8 6 18 4 32" stroke={LEAF3} strokeWidth=".9" fill="none" />
        </g>
      )}
      {kind === "fiddle" && (
        <g>
          <path d="M50 70V20" stroke="#6e5640" strokeWidth="2" />
          {[
            [50, 22, 0],
            [42, 32, -30],
            [58, 34, 30],
            [41, 46, -40],
            [59, 48, 35],
            [44, 58, -50],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="7" ry="9.5" transform={`rotate(${r} ${x} ${y})`} fill={i % 2 ? LEAF : LEAF2} />
          ))}
          <Pot color="#b86a3d" w={26} />
        </g>
      )}
      {kind === "cactus" && (
        <g>
          <path d="M44 70V34c0-8 12-8 12 0v36z" fill={LEAF2} />
          <path d="M44 52h-6c-4 0-5-4-5-8v-6c0-4 6-4 6 0v8h5zM56 46h5v-8c0-4 6-4 6 0v6c0 5-2 8-6 8h-5z" fill={LEAF} />
          <path d="M48 36v30M52 36v30" stroke={LEAF3} strokeWidth=".6" />
          <Pot color="#e4d6bf" w={24} />
        </g>
      )}
      {kind === "pilea" && (
        <g>
          {[
            [50, 30, 9],
            [38, 38, 7],
            [62, 38, 7.5],
            [44, 48, 6],
            [58, 50, 6.5],
            [33, 52, 5],
            [67, 54, 5],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <path d={`M50 68Q${(x + 50) / 2} ${y + 14} ${x} ${y}`} stroke={LEAF3} strokeWidth=".8" fill="none" />
              <circle cx={x} cy={y} r={r} fill={i % 2 ? LEAF : LEAF2} />
            </g>
          ))}
          <Pot color="#f1ece3" w={24} />
        </g>
      )}
      {kind === "fern" && (
        <g>
          {[-50, -28, -8, 12, 32, 52].map((r, i) => (
            <g key={i} transform={`rotate(${r} 50 66)`}>
              <path d="M50 66V30" stroke={LEAF3} strokeWidth="1" />
              {Array.from({ length: 8 }, (_, k) => (
                <path key={k} d={`M50 ${62 - k * 4}l-${5 - k * 0.4} -2M50 ${62 - k * 4}l${5 - k * 0.4} -2`} stroke={i % 2 ? LEAF2 : LEAF} strokeWidth="2.2" strokeLinecap="round" />
              ))}
            </g>
          ))}
          <Pot color="#7d8f86" w={26} />
        </g>
      )}
      {kind === "repot" && (
        <g>
          <ellipse cx="50" cy="80" rx="34" ry="8" fill="#6d5641" />
          <ellipse cx="50" cy="78" rx="30" ry="6" fill="#7e6550" />
          <path d="M34 52h32l-4 22H38z" fill="#c4713f" />
          <ellipse cx="50" cy="52" rx="16" ry="3" fill="#5c4431" />
          <path d="M50 52c-2-10-8-16-14-18M50 52c2-12 10-18 16-18M50 52c0-12 0-18 2-24" stroke={LEAF3} strokeWidth="1.2" fill="none" />
          <ellipse cx="36" cy="33" rx="6" ry="4" fill={LEAF2} transform="rotate(-20 36 33)" />
          <ellipse cx="66" cy="33" rx="6" ry="4" fill={LEAF} transform="rotate(20 66 33)" />
          <ellipse cx="52" cy="26" rx="4" ry="6" fill={LEAF2} />
          <path d="M14 62c8-2 14 2 18 8l-2 3c-6-3-12-4-17-3zM86 60c-8-2-14 2-18 8l2 3c6-3 12-4 17-3z" fill="#e0b394" />
        </g>
      )}
      {kind === "shelf" && (
        <g>
          <rect x="10" y="40" width="80" height="3" fill="#8a6a4c" />
          <rect x="10" y="74" width="80" height="3" fill="#8a6a4c" />
          <g transform="translate(-26 -34) scale(.72)">
            <path d="M50 70V40" stroke={LEAF3} strokeWidth="1.6" />
            <circle cx="50" cy="40" r="9" fill={LEAF} />
            <circle cx="42" cy="50" r="6" fill={LEAF2} />
            <circle cx="58" cy="52" r="6" fill={LEAF} />
            <Pot color="#efe9df" w={22} />
          </g>
          <g transform="translate(14 -34) scale(.72)">
            <path d="M44 70V40c0-6 12-6 12 0v30z" fill={LEAF2} />
            <Pot color="#b86a3d" w={20} />
          </g>
          <g transform="translate(-6 0) scale(.72)">
            {[40, 48, 56].map((x) => (
              <path key={x} d={`M${x} 70C${x} 56 ${x + 2} 46 ${x + 1} 40C${x + 5} 50 ${x + 5} 60 ${x + 6} 70z`} fill={x === 48 ? LEAF3 : LEAF2} />
            ))}
            <Pot color="#2f3532" w={22} />
          </g>
          <g transform="translate(40 2) scale(.66)">
            <Pot color="#d9cbb6" w={22} />
            <path d="M44 66c-4 6-4 14-2 20M56 66c4 6 4 14 2 22" stroke={LEAF3} strokeWidth="1" fill="none" />
            <ellipse cx="42" cy="78" rx="4" ry="3" fill={LEAF} />
            <ellipse cx="58" cy="84" rx="4" ry="3" fill={LEAF2} />
          </g>
        </g>
      )}
        </g>
      </g>
      <rect width="100" height="100" filter={`url(#${g}-grain)`} />
    </svg>
  );
}
