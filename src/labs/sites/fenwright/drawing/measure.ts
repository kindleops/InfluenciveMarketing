/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Measurements taken from a building model: areas from its rooms, extents
 * from its solids. Every figure quoted on the site comes from here. */

import type { Building, Range, Room } from "./geometry";

/** Gross internal area of the whole building (m², one decimal). */
export function grossArea(b: Building): number {
  return Math.round(b.levels.reduce((sum, _l, i) => sum + levelArea(b, i), 0) * 10) / 10;
}

/** Gross internal area of a level, from its rooms (m², one decimal). */
export function levelArea(b: Building, level: number): number {
  return Math.round(b.rooms.filter((r) => r.level === level && !r.note).reduce((s, r) => s + (r.x[1] - r.x[0]) * (r.y[1] - r.y[0]), 0) * 10) / 10;
}

export function roomArea(r: Room): number {
  return Math.round((r.x[1] - r.x[0]) * (r.y[1] - r.y[0]) * 10) / 10;
}

/** Extent of the building (layer 0, the site works, excluded unless `site`). */
export function footprint(b: Building, site = false): { x: Range; y: Range } {
  const s = b.solids.filter((e) => e.kind !== "ground" && e.kind !== "fit" && (site || e.layer > 0));
  return {
    x: [Math.min(...s.map((e) => e.x[0])), Math.max(...s.map((e) => e.x[1]))],
    y: [Math.min(...s.map((e) => e.y[0])), Math.max(...s.map((e) => e.y[1]))],
  };
}

export function height(b: Building): number {
  return Math.max(...b.solids.map((e) => e.z[1]));
}

