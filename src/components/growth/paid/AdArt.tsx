import { useId } from "react";
import type { Art } from "./model";

/*
 * The brand's ads, drawn in SVG: enamel camp cookware photographed the way
 * outdoor brands shoot it (first light on a ridge, a stack of pots on moss,
 * breakfast from above, the kit laid flat, a mug by the fire). Square, so
 * the same drawing is the feed preview and the table's thumbnail; `bare`
 * drops the type for thumbnails.
 */

function Mug({ x, y, s = 1, body = "#efe9dc", rim = "#1f3b5a" }: { x: number; y: number; s?: number; body?: string; rim?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-11 -12h22l-1.6 21a3 3 0 0 1-3 2.8h-12.8a3 3 0 0 1-3-2.8z" fill={body} />
      <path d="M-11 -12h22" stroke={rim} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10.6 -6.5h3.4a4.6 4.6 0 0 1 0 9.2h-4.1" fill="none" stroke={body} strokeWidth="2.6" />
      <path d="M-8.6 -8.5l-.4 6" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="0" cy="12.6" rx="11" ry="1.6" fill="#000" opacity="0.18" />
    </g>
  );
}

function Pot({ x, y, w, h, body, rim = "#1d2a33" }: { x: number; y: number; w: number; h: number; body: string; rim?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h} width={w} height={h} rx="2.4" fill={body} />
      <rect x={x - w / 2 - 1} y={y - h - 1.4} width={w + 2} height="2.6" rx="1.3" fill={rim} />
      <rect x={x - w / 2 + 2} y={y - h + 3} width="2.2" height={h - 6} rx="1.1" fill="#fff" opacity="0.28" />
    </g>
  );
}

export function AdArt({ art, bare = false }: { art: Art; bare?: boolean }) {
  const id = `ad-${art}-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {art === "pour" && (
        <>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f3c58e" />
              <stop offset="0.55" stopColor="#e99a74" />
              <stop offset="1" stopColor="#b76a63" />
            </linearGradient>
          </defs>
          <rect width="100" height="100" fill={`url(#${id}-sky)`} />
          <circle cx="66" cy="50" r="11" fill="#fbe3b8" opacity="0.9" />
          <path d="M0 62l18-14 12 8 16-17 16 15 10-7 28 18v35H0z" fill="#6f4a57" />
          <path d="M0 74l22-10 18 7 20-12 22 11 18-6v36H0z" fill="#3f2f44" />
          <path d="M0 100V84h100v16z" fill="#2a2231" />
          <Mug x={50} y={80} s={1.35} />
          <path d="M45 56c-2 3 2 5 0 8M51 54c-2 3 2 5 0 8M57 56c-2 3 2 5 0 8" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />
          {!bare && (
            <text x="8" y="17" fontSize="10.5" fontWeight="700" fill="#2a2231" fontFamily="var(--font-sans), sans-serif" letterSpacing="-0.3">
              <tspan x="8">Morning,</tspan>
              <tspan x="8" dy="11">sorted.</tspan>
            </text>
          )}
        </>
      )}
      {art === "nest" && (
        <>
          <rect width="100" height="100" fill="#cfd5c3" />
          <path d="M0 70c20-6 40-4 60 0s30 2 40-2v32H0z" fill="#7c8f63" />
          <path d="M0 82c25-4 55-3 100 0v18H0z" fill="#5d6f48" />
          <Pot x={50} y={80} w={46} h={24} body="#2f5d57" />
          <Pot x={50} y={54.5} w={36} h={18} body="#d9cfb8" />
          <Pot x={50} y={35} w={26} h={13} body="#b7553a" />
          <ellipse cx="50" cy="81" rx="25" ry="2.4" fill="#000" opacity="0.18" />
          {!bare && (
            <text x="8" y="16" fontSize="10.5" fontWeight="700" fill="#22312a" fontFamily="var(--font-sans), sans-serif" letterSpacing="-0.2">
              Three pots.
            </text>
          )}
        </>
      )}
      {art === "breakfast" && (
        <>
          <rect width="100" height="100" fill="#6a5442" />
          <path d="M0 0h100v100H0z" fill="#5c4838" opacity="0.6" />
          <path d="M0 18l100-6M0 46l100-8M0 76l100-10" stroke="#4a392c" strokeWidth="3" opacity="0.6" />
          <circle cx="42" cy="56" r="24" fill="#22262b" />
          <circle cx="42" cy="56" r="20.5" fill="#2f343a" />
          <path d="M62 50l24-8" stroke="#22262b" strokeWidth="5" strokeLinecap="round" />
          <circle cx="35" cy="51" r="8" fill="#f7f3ea" />
          <circle cx="36" cy="50" r="3.4" fill="#f1a42c" />
          <circle cx="49" cy="62" r="7.5" fill="#f7f3ea" />
          <circle cx="48.5" cy="62.5" r="3.2" fill="#f1a42c" />
          <Mug x={80} y={80} s={1} body="#2c5d57" rim="#e9e3d6" />
          {!bare && (
            <>
              <rect x="7" y="8" width="72" height="15" rx="7.5" fill="#fff" />
              <text x="12.5" y="18.4" fontSize="8.2" fontWeight="650" fill="#1d1d1f" fontFamily="var(--font-sans), sans-serif">
                breakfast at 6am
              </text>
            </>
          )}
        </>
      )}
      {art === "kit" && (
        <>
          <rect width="100" height="100" fill="#ece4d3" />
          <circle cx="30" cy="34" r="17" fill="#d9cfb8" stroke="#1f3b5a" strokeWidth="1.6" />
          <circle cx="30" cy="34" r="11" fill="#e8e0cd" />
          <Pot x={72} y={44} w={26} h={16} body="#2f5d57" />
          <Mug x={30} y={76} s={0.95} />
          <circle cx="70" cy="74" r="13" fill="#2a2e33" />
          <path d="M82 70l12-5" stroke="#2a2e33" strokeWidth="3.4" strokeLinecap="round" />
          {!bare && (
            <text x="44" y="16" fontSize="8.8" fontWeight="700" fill="#1f3b5a" fontFamily="var(--font-sans), sans-serif">
              The full kit
            </text>
          )}
        </>
      )}
      {art === "fireside" && (
        <>
          <defs>
            <radialGradient id={`${id}-fire`} cx="0.3" cy="0.72" r="0.7">
              <stop offset="0" stopColor="#c9693a" />
              <stop offset="0.45" stopColor="#5a2f2c" />
              <stop offset="1" stopColor="#1b1a24" />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill={`url(#${id}-fire)`} />
          <path d="M14 84c2-12 8-14 10-24 4 8 10 10 9 24z" fill="#e58a3c" />
          <path d="M19 84c1-6 4-8 5-13 3 5 5 7 4 13z" fill="#f6c177" />
          <path d="M4 86l36-4M8 82l32 6" stroke="#3a2a22" strokeWidth="3.4" strokeLinecap="round" />
          <Mug x={64} y={78} s={1.4} body="#c2473a" rim="#f0e6d6" />
          {!bare && (
            <text x="8" y="17" fontSize="10.5" fontWeight="700" fill="#f4ead9" fontFamily="var(--font-sans), sans-serif">
              <tspan x="8">Last pour</tspan>
              <tspan x="8" dy="11">of the night.</tspan>
            </text>
          )}
        </>
      )}
    </svg>
  );
}
