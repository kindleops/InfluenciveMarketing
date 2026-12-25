import type { Stage } from "./climb";

/*
 * Where the towns fall in the two photographs, in percent of the frame, as
 * the camera that drew them projects their coordinates. A name stands above
 * its town on a leader, set to the right of it ("up") or to the left
 * ("back"), or beside the town where the ground there is dark, before it
 * ("side") or after it ("after").
 */
/** x, y: where the leader lands. at: where the name stands. heart: the middle of the town, where that is not the same point. quiet: it stands where the words do, and gives way to them (on a phone, only beside the title). */
export type Mark = { x: number; y: number; at: number | string; as?: "up" | "back" | "side" | "after"; heart?: [number, number]; quiet?: boolean };
export type Box = [left: number, top: number, width: number, height: number];
export type Spot = { layer: string; wide: Mark; tall: Mark };

/** Rows for the names, in the last of the sky, clear of the site's header and of the title. */
const A = "max(11.6%, 6.4rem)";
const B = "max(13.9%, 7.7rem)";
const T1 = "calc(37.4% - 2 * max(1.1rem, 2%))";
const T2 = "calc(37.4% - max(1.1rem, 2%))";
const T3 = "37.4%";

export const SPOTS: Record<string, Spot> = {
  Austin: { layer: "austin", wide: { x: 83.8, y: 42.2, at: B }, tall: { x: 60.5, y: 59, at: T2 } },
  "Round Rock": { layer: "round-rock", wide: { x: 80.1, y: 33.7, at: A }, tall: { x: 57.7, y: 53.6, at: T1 } },
  "Cedar Park": { layer: "cedar-park", wide: { x: 65.7, y: 33.8, at: B }, tall: { x: 42.4, y: 54.1, at: T2, as: "back" } },
  Georgetown: { layer: "georgetown", wide: { x: 76, y: 31, at: A, as: "back" }, tall: { x: 53.7, y: 51.8, at: T1, as: "back" } },
  Pflugerville: { layer: "pflugerville", wide: { x: 89.5, y: 35.6, at: B }, tall: { x: 67, y: 54.6, at: T3 } },
  Leander: { layer: "cedar-park", wide: { x: 61.1, y: 32.1, at: B, as: "back", quiet: true }, tall: { x: 37.3, y: 53.1, at: T3, as: "back", quiet: true } },
  Lakeway: { layer: "lakeway", wide: { x: 49.5, y: 38.2, at: B, quiet: true }, tall: { x: 24.6, y: 57.8, at: T3 } },
  Kyle: { layer: "kyle", wide: { x: 70, y: 62.6, at: 67.4, as: "side", heart: [76, 65] }, tall: { x: 46, y: 72, at: 42.4, as: "side", heart: [51, 72] } },
  "San Marcos": { layer: "san-marcos", wide: { x: 73.4, y: 95.6, at: 75.4, as: "after", heart: [67, 92] }, tall: { x: 36.5, y: 83.4, at: 76, as: "back", heart: [43, 85] } },
};

/** The town nearest a point on the picture, if one is near. The ground is seen low, so up and down count for more. */
export function near(x: number, y: number, kind: "wide" | "tall") {
  const aspect = kind === "wide" ? 16 / 9 : 11 / 16;
  let best: string | null = null;
  let least = kind === "wide" ? 15 : 20;
  for (const [name, spot] of Object.entries(SPOTS)) {
    const [cx, cy] = spot[kind].heart ?? [spot[kind].x, spot[kind].y];
    const d = Math.hypot(x - cx, ((y - cy) / aspect) * 1.9);
    if (d < least) [best, least] = [name, d];
  }
  return best;
}

/** Where the camera stood for each photograph: latitude, longitude, height in km, heading, pitch, field of view. */
const ABOUT: [number, number] = [30.267, -97.743];
export const STAGES: Record<"wide" | "tall", Stage> = {
  wide: { aspect: 16 / 9, about: ABOUT, low: [29.666, -97.999, 12, 1.637, -12.687, 30.777], high: [19.21, -103.4, 2000, -0.84, -60.06, 50.08] },
  tall: { aspect: 11 / 16, about: ABOUT, low: [29.563, -98.008, 22, 13.203, -9.4, 58.88], high: [16.07, -100.08, 5000, 1, -62.96, 72.15] },
};

/** The order a car going north meets them. */
export const ORDER = ["san-marcos", "kyle", "austin", "lakeway", "pflugerville", "round-rock", "cedar-park", "georgetown"];

/** Each town's shade, cut to where its lights are. */
export const SHADES: Record<string, { wide: Box; tall: Box }> = {
  austin: { wide: [51.417, 25.185, 48.583, 45.778], tall: [15.545, 43.875, 84.455, 41.812] },
  "round-rock": { wide: [69.417, 27.111, 22.5, 10.741], tall: [45.364, 48.75, 25.636, 7.25] },
  "cedar-park": { wide: [49.625, 25.63, 25.333, 20.519], tall: [19.364, 47.812, 33.818, 19.125] },
  georgetown: { wide: [58.208, 25.185, 28.75, 13.037], tall: [33.364, 45.938, 32.545, 9.812] },
  pflugerville: { wide: [82.75, 29.481, 17.25, 11.037], tall: [59.636, 49.938, 25.727, 8.75] },
  lakeway: { wide: [37.875, 29.778, 19.042, 17.259], tall: [10, 51.312, 24.273, 14.375] },
  kyle: { wide: [47.458, 49.704, 52.542, 38.444], tall: [23.273, 63.375, 63, 23.188] },
  "san-marcos": { wide: [41.833, 67.556, 58.167, 32.444], tall: [9.545, 65.312, 77.818, 34.688] },
};
