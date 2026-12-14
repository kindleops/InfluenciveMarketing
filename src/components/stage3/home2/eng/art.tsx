"use client";

import { memo, useId } from "react";
import type { Art } from "./feData";

/*
 * Room imagery for the Hollowmere front desk, drawn in SVG: each room has a
 * view (a lake at dusk, an orchard, the fells, a library window...). Painted
 * with layered gradients so it reads as a photograph's colour at thumbnail
 * size and as an illustration at full width. No raster assets.
 */

type Pal = { sky: [string, string]; sun: string; far: string; near: string; ground: string; accent: string };

const PAL: Record<Art, Pal> = {
  boathouse: { sky: ["#e9b48f", "#f2e4d0"], sun: "#fbe9cf", far: "#a49c92", near: "#5f6a62", ground: "#8fa3a6", accent: "#2f2c29" },
  orchard: { sky: ["#dfe6cf", "#f6f0df"], sun: "#fff6dc", far: "#b4bf94", near: "#8a9a62", ground: "#c7bf86", accent: "#5f7444" },
  fell: { sky: ["#bccbd4", "#eef0ea"], sun: "#ffffff", far: "#8e9ca6", near: "#57656e", ground: "#7f8b66", accent: "#f4f3ef" },
  library: { sky: ["#c9d6dc", "#eef1ec"], sun: "#ffffff", far: "#a3b0a0", near: "#7b8a6c", ground: "#a98b67", accent: "#e8dcc6" },
  heron: { sky: ["#d4ddd9", "#eef0ea"], sun: "#f7f4ea", far: "#a9b4ad", near: "#7f8c84", ground: "#b8c4c0", accent: "#56634f" },
  garden: { sky: ["#e7d9c0", "#f5efe3"], sun: "#fff3da", far: "#86a06d", near: "#5d7a4b", ground: "#d8c5a2", accent: "#a85f42" },
  wren: { sky: ["#e8cfae", "#f3e7d6"], sun: "#fbe6c4", far: "#7d8a6a", near: "#46543f", ground: "#6f7a55", accent: "#f2c46b" },
};

function RoomArtImpl({ art, className }: { art: Art; className?: string }) {
  const id = useId().replace(/:/g, "");
  const p = PAL[art];
  const sky = `sky${id}`;
  const haze = `hz${id}`;
  return (
    <svg className={className} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="1" stopColor={p.sky[1]} />
        </linearGradient>
        <linearGradient id={haze} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {art === "library" ? <Library p={p} sky={sky} /> : art === "garden" ? <Garden p={p} sky={sky} brick={`br${id}`} /> : <Land art={art} p={p} sky={sky} haze={haze} />}
    </svg>
  );
}

function Land({ art, p, sky, haze }: { art: Art; p: Pal; sky: string; haze: string }) {
  const water = art === "boathouse" || art === "heron";
  return (
    <>
      <rect width="160" height="100" fill={`url(#${sky})`} />
      <circle cx={art === "fell" ? 118 : 112} cy={art === "boathouse" ? 52 : 30} r={art === "boathouse" ? 13 : 10} fill={p.sun} opacity="0.95" />
      {art === "fell" ? (
        <>
          <path d="M-4 70 L34 30 L52 44 L78 18 L108 52 L128 38 L166 70 V100 H-4z" fill={p.far} />
          <path d="M70 26 L78 18 L86 28 L81 26 L77 30z M30 34 L34 30 L38 35z" fill={p.accent} />
          <path d="M-4 78 C30 62 58 74 86 66 S136 56 166 70 V100 H-4z" fill={p.near} />
          <path d="M-4 90 C40 80 90 92 166 82 V100 H-4z" fill={p.ground} />
        </>
      ) : (
        <>
          <path d="M-4 62 C22 50 44 56 66 50 S110 42 132 50 S156 54 166 52 V100 H-4z" fill={p.far} />
          <rect y="44" width="160" height="22" fill={`url(#${haze})`} />
          <path d="M-4 68 C24 60 52 66 78 62 S128 58 166 64 V100 H-4z" fill={p.near} />
        </>
      )}
      {water ? (
        <>
          <rect y="66" width="160" height="34" fill={p.ground} />
          {[72, 78, 85, 92].map((y, k) => (
            <path key={y} d={`M${10 + k * 14} ${y}h${46 - k * 6}M${90 - k * 8} ${y + 2}h${30 + k * 4}`} stroke="#fff" strokeOpacity={0.35 - k * 0.06} strokeWidth="0.8" />
          ))}
          {art === "boathouse" ? (
            <g fill={p.accent}>
              <path d="M98 66 V54 L110 45 L122 54 V66z" />
              <rect x="96" y="66" width="28" height="2" />
              <path d="M100 68v7M108 68v8M116 68v8M122 68v6" stroke={p.accent} strokeWidth="1.2" />
              <path d="M98 68 V78 L110 86 L122 78 V68z" opacity="0.18" />
              <rect x="106" y="57" width="8" height="9" fill={p.sun} opacity="0.9" />
            </g>
          ) : (
            <g stroke={p.accent} strokeWidth="1" strokeLinecap="round">
              {[14, 20, 25, 31, 36, 128, 133, 139, 146].map((x, k) => (
                <path key={x} d={`M${x} 92 q${k % 2 ? 2 : -2} -10 ${k % 3} -${16 + (k % 4) * 3}`} fill="none" />
              ))}
              <path d="M84 70 q4 -10 9 -12 q2 -1 3 1 l-4 2 q-2 4 -3 9z" fill={p.accent} stroke="none" />
            </g>
          )}
        </>
      ) : art === "orchard" ? (
        <>
          <rect y="74" width="160" height="26" fill={p.ground} />
          {[12, 40, 68, 96, 124, 150].map((x, k) => (
            <g key={x}>
              <rect x={x - 1} y={70 - (k % 2) * 2} width="2.4" height="12" fill="#6b5a40" />
              <circle cx={x} cy={64 - (k % 2) * 2} r={10 + (k % 3)} fill={k % 2 ? p.near : p.accent} />
              <circle cx={x - 3} cy={60 - (k % 2) * 2} r="1.6" fill="#c8553d" opacity="0.8" />
              <circle cx={x + 4} cy={66 - (k % 2) * 2} r="1.4" fill="#c8553d" opacity="0.7" />
            </g>
          ))}
          <path d="M-4 86 C40 80 110 92 166 84 V100 H-4z" fill={p.accent} opacity="0.35" />
        </>
      ) : art === "wren" ? (
        <>
          {[8, 22, 38, 126, 140, 154].map((x, k) => (
            <path key={x} d={`M${x} ${88 - (k % 2) * 6} l10 0 l-5 -${30 + (k % 3) * 6}z`} fill={p.near} />
          ))}
          <path d="M56 80 V64 L74 52 L92 64 V80z" fill="#3a3530" />
          <path d="M52 66 L74 50 L96 66" stroke="#2a2622" strokeWidth="2.4" fill="none" />
          <rect x="63" y="67" width="7" height="7" fill={p.accent} />
          <rect x="78" y="67" width="7" height="7" fill={p.accent} />
          <rect x="84" y="50" width="4" height="9" fill="#2a2622" />
          <path d="M-4 84 C40 78 110 90 166 82 V100 H-4z" fill={p.ground} />
        </>
      ) : null}
    </>
  );
}

function Library({ p, sky }: { p: Pal; sky: string }) {
  const books = ["#8c4a2f", "#3d5a4a", "#b58a3c", "#2f3b52", "#6f2f2a", "#7a6a48", "#41504a"];
  return (
    <>
      <rect width="160" height="100" fill={p.accent} />
      <path d="M52 92 V36 a28 28 0 0 1 56 0 V92z" fill={`url(#${sky})`} />
      <path d="M52 70 C70 62 90 66 108 60 V92 H52z" fill={p.near} />
      <path d="M52 62 C66 56 86 58 108 52 V64 C90 68 70 64 52 72z" fill={p.far} opacity="0.7" />
      <path d="M52 92 V36 a28 28 0 0 1 56 0 V92 M80 8 V92 M52 52 H108" fill="none" stroke="#5a4636" strokeWidth="2" />
      {[0, 1].map((side) =>
        [14, 34, 54, 74].map((y, r) => (
          <g key={`${side}${y}`}>
            {books.map((c, k) => (
              <rect key={k} x={(side ? 116 : 4) + k * 5.4} y={y + ((k + r) % 3)} width="4.6" height={16 - ((k + r) % 3)} fill={books[(k + r * 2 + side) % books.length]} />
            ))}
            <rect x={side ? 114 : 2} y={y + 16} width="42" height="2.4" fill="#5a4636" />
          </g>
        )),
      )}
      <rect y="92" width="160" height="8" fill={p.ground} />
    </>
  );
}

function Garden({ p, sky, brick }: { p: Pal; sky: string; brick: string }) {
  return (
    <>
      <defs>
        <pattern id={brick} width="12" height="10" patternUnits="userSpaceOnUse" y="38">
          <path d="M0 4.6h12M0 9.6h12M6 0v4.6M0 4.6v5M12 4.6v5" stroke="#000" strokeOpacity="0.16" strokeWidth="0.8" fill="none" />
        </pattern>
      </defs>
      <rect width="160" height="100" fill={`url(#${sky})`} />
      <path d="M-4 54 C30 44 60 52 90 46 S140 44 166 50 V100 H-4z" fill={p.far} />
      <rect x="0" y="38" width="160" height="62" fill={p.accent} />
      <rect x="0" y="38" width="160" height="62" fill={`url(#${brick})`} />
      <path d="M58 100 V62 a22 22 0 0 1 44 0 V100z" fill={`url(#${sky})`} />
      <path d="M58 100 V62 a22 22 0 0 1 44 0 V100z" fill={p.far} opacity="0.55" />
      <path d="M58 100 V80 C70 74 90 74 102 80 V100z" fill={p.near} />
      <path d="M72 100 L78 80 H82 L88 100z" fill={p.ground} />
      <path d="M58 100 V62 a22 22 0 0 1 44 0 V100" fill="none" stroke="#6e3a28" strokeWidth="2.2" />
      <path d="M-4 100 V84 C10 78 30 80 52 86 V100z M108 86 C128 78 150 80 166 84 V100 H108z" fill={p.near} />
    </>
  );
}

export const RoomArt = memo(RoomArtImpl);
