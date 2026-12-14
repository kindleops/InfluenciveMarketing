/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
   Halvarre kit: the rooms the campaign film is set in, drawn as SVG in a
   1600 × 1000 frame. A north window with snow and spruce outside, a wall and
   a birch table. Everything is procedural (seeded, so the same settings
   always draw the same room); no photography and no generated images.
   Fictional brand · example by Ascervon Labs. */

import type { Ctx } from "./art";
import { mix } from "./color";

const n = (v: number) => (Math.round(v * 100) / 100).toString();

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const FRAME = { w: 1600, h: 1000, table: 720, window: { x0: 140, x1: 560, y0: 110, y1: 600 } };

export type Tone = "night" | "dawn" | "day";

/** The colours of the room at a time of day, from the kit palette. */
export function roomColours(c: Ctx, tone: Tone) {
  const { pal } = c;
  const night = tone === "night";
  return {
    wallTop: night ? mix(pal.night, "#000000", 0.25) : tone === "dawn" ? mix(pal.paper, pal.ink, 0.34) : mix(pal.paper, pal.frost, 0.35),
    wall: night ? pal.night : tone === "dawn" ? mix(pal.paper, pal.ink, 0.2) : pal.paper,
    tableBack: night ? mix(pal.board, pal.night, 0.78) : mix(pal.board, pal.ink, tone === "dawn" ? 0.32 : 0.12),
    table: night ? mix(pal.board, pal.night, 0.7) : tone === "dawn" ? mix(pal.board, pal.ink, 0.16) : pal.board,
    sky0: night ? mix(pal.night, "#0c1a2a", 0.5) : tone === "dawn" ? mix("#9fb6c8", pal.paper, 0.35) : mix("#c9d7e0", pal.paper, 0.4),
    sky1: night ? mix(pal.night, "#3a5874", 0.55) : tone === "dawn" ? mix("#f2d9bd", pal.paper, 0.3) : mix("#eef2f3", pal.paper, 0.4),
    snow: night ? mix(pal.night, "#b8c7d2", 0.38) : mix("#ffffff", pal.frost, 0.3),
    spruce: night ? mix(pal.night, "#000000", 0.35) : mix(pal.ink, pal.frost, 0.45),
    frame: night ? mix(pal.night, "#ffffff", 0.08) : mix(pal.paper, "#ffffff", 0.5),
    reveal: night ? mix(pal.night, "#000000", 0.4) : mix(pal.paper, pal.ink, 0.12),
    grain: night ? "#000000" : mix(pal.board, pal.ink, 0.35),
  };
}

/** Spruce on a ridge: stacked tiers that narrow to a tip, seeded. */
function spruces(seed: number, x0: number, x1: number, base: number, fill: string, scale = 1): string {
  const r = rng(seed);
  const out: string[] = [];
  for (let x = x0; x < x1; x += 14 + r() * 26) {
    const h = (40 + r() * 70) * scale;
    const w = h * (0.3 + r() * 0.08);
    const b = base + r() * 10;
    const tiers = 5;
    const pts: string[] = [`${n(x)},${n(b - h)}`];
    for (let i = 1; i <= tiers; i++) {
      const y = b - h + (h * i) / tiers;
      const half = (w / 2) * (i / tiers);
      pts.push(`${n(x + half)},${n(y)}`, `${n(x + half * 0.55)},${n(y - 2)}`);
    }
    for (let i = tiers; i >= 1; i--) {
      const y = b - h + (h * i) / tiers;
      const half = (w / 2) * (i / tiers);
      pts.push(`${n(x - half * 0.55)},${n(y - 2)}`, `${n(x - half)},${n(y)}`);
    }
    out.push(`<polygon points="${pts.join(" ")}"/>`);
    out.push(`<rect x="${n(x - 1.4)}" y="${n(b - 2)}" width="2.8" height="7"/>`);
  }
  return `<g fill="${fill}">${out.join("")}</g>`;
}

/** The view out of the window: sky, a far ridge of spruce, snow. In window coordinates. */
export function windowView(c: Ctx, id: string, tone: Tone): string {
  const k = roomColours(c, tone);
  const { x0, x1, y0, y1 } = FRAME.window;
  return (
    `<defs><linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.sky0}"/><stop offset="0.72" stop-color="${k.sky1}"/></linearGradient>` +
    `<clipPath id="${id}-win"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath></defs>` +
    `<g clip-path="url(#${id}-win)">` +
    `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#${id}-sky)"/>` +
    spruces(7, x0 - 20, x1 + 20, 430, mix(k.spruce, k.sky1, 0.45), 0.6) +
    `<path d="M${x0} 440C${x0 + 120} 418 ${x0 + 260} 446 ${x1} 426V${y1}H${x0}Z" fill="${mix(k.snow, k.sky1, 0.25)}"/>` +
    spruces(19, x0 - 30, x1 + 30, 520, k.spruce, 1.25) +
    `<path d="M${x0} 520C${x0 + 140} 506 ${x0 + 300} 528 ${x1} 512V${y1}H${x0}Z" fill="${k.snow}"/>` +
    `</g>`
  );
}

/** The room: wall, the window in its reveal, the sill and a birch table. */
export function room(c: Ctx, id: string, tone: Tone, opts: { window?: boolean } = {}): string {
  const k = roomColours(c, tone);
  const { w, h, table } = FRAME;
  const { x0, x1, y0, y1 } = FRAME.window;
  const r = rng(31);
  const grain: string[] = [];
  for (let i = 0; i < 46; i++) {
    const y = table + 6 + Math.pow(r(), 1.4) * (h - table - 6);
    const amp = 1 + r() * 3;
    const len = 300 + r() * 900;
    const sx = -100 + r() * (w - 200);
    grain.push(`M${n(sx)} ${n(y)}c${n(len * 0.3)} ${n(-amp)} ${n(len * 0.6)} ${n(amp)} ${n(len)} 0`);
  }
  const win =
    opts.window === false
      ? ""
      : windowView(c, id, tone) +
        // reveal (the depth of the wall) on the side away from the light, then the frame and bars
        `<path d="M${x1} ${y0}l26 -18V${y1 + 18}l-26 -18Z" fill="${k.reveal}"/>` +
        `<path d="M${x0} ${y0}h${x1 - x0}l26 -18H${x0 - 14}Z" fill="${mix(k.reveal, k.wall, 0.4)}"/>` +
        `<g fill="none" stroke="${k.frame}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" stroke-width="14"/><path d="M${(x0 + x1) / 2} ${y0}V${y1}M${x0} ${y0 + (y1 - y0) * 0.42}H${x1}" stroke-width="10"/></g>` +
        `<rect x="${x0 - 30}" y="${y1 + 4}" width="${x1 - x0 + 70}" height="16" fill="${k.frame}"/>` +
        `<rect x="${x0 - 30}" y="${y1 + 20}" width="${x1 - x0 + 70}" height="5" fill="${k.reveal}" opacity="0.6"/>`;
  return (
    `<defs>` +
    `<linearGradient id="${id}-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.wallTop}"/><stop offset="1" stop-color="${k.wall}"/></linearGradient>` +
    `<linearGradient id="${id}-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.tableBack}"/><stop offset="1" stop-color="${k.table}"/></linearGradient>` +
    `</defs>` +
    `<rect width="${w}" height="${table}" fill="url(#${id}-wall)"/>` +
    win +
    // the table runs on below the frame, for the taller phone framing
    `<rect y="${table}" width="${w}" height="${h - table}" fill="url(#${id}-table)"/><rect y="${h}" width="${w}" height="400" fill="${k.table}"/>` +
    `<path d="${grain.join("")}" fill="none" stroke="${k.grain}" stroke-opacity="${tone === "night" ? 0.25 : 0.12}" stroke-width="1.1"/>` +
    `<rect y="${table}" width="${w}" height="3" fill="#ffffff" fill-opacity="${tone === "night" ? 0.05 : 0.4}"/>` +
    `<rect y="${table - 6}" width="${w}" height="6" fill="#000000" fill-opacity="0.08"/>`
  );
}

/** Specks of dust in the window light, at their resting places. */
export function motes(seed: number, count: number, box: [number, number, number, number]): { x: number; y: number; r: number }[] {
  const r = rng(seed);
  const [x, y, w, h] = box;
  return Array.from({ length: count }, () => ({ x: x + r() * w, y: y + r() * h, r: 0.8 + r() * 1.8 }));
}
