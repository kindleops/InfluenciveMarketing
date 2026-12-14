/* Fig. 2: the object of Fig. 1 drawn in section, as path data.

   The object is three turned strata on one core. It is drawn in an
   orthographic view from 24 degrees above, with a quarter cut away so the
   section shows. Every visible surface is computed exactly (they partition
   the outline), and the strata are painted from the bottom up, so hidden
   lines take care of themselves.

   Pure and deterministic: the server renders the still from it and the live
   installation recomputes it per frame. Units are millimetres; SVG y points
   down. */

export type PracticeId = "build" | "automate" | "grow";

export type Pose = {
  /** View azimuth of the cutaway's centre, in degrees (-35..35). */
  spin: number;
  /** Clear gap between base and glass, and between glass and crown, in mm. */
  gaps: [number, number];
};

type Poly = [number, number][];
type Stratum = {
  id: PracticeId;
  r: number;
  h: number;
  kind: "alu" | "glass";
  /** Material outline in (r, y) local to the stratum, and voids within it. */
  solid: Poly;
  voids: Poly[];
  knurl?: [number, number];
};

const EL = (24 * Math.PI) / 180;
const SE = Math.sin(EL);
const CE = Math.cos(EL);
const D = Math.PI / 180;
const CORE = 8;
const BORE = 8.4;
const SEAT = 36; // the core seats 4 mm into the base

/* Proportions match the render: Ø124 base, Ø113 glass, Ø101 crown. */
export const STRATA: Stratum[] = [
  {
    id: "build",
    r: 62,
    h: 40,
    kind: "alu",
    solid: [[0, 0], [17, 0], [17, 11], [53, 11], [53, 0], [62, 0], [62, 40], [BORE, 40], [BORE, SEAT], [0, SEAT]],
    voids: [],
  },
  {
    id: "automate",
    r: 56.5,
    h: 31,
    kind: "glass",
    solid: [[BORE, 0], [56.5, 0], [56.5, 31], [BORE, 31]],
    voids: [],
  },
  {
    id: "grow",
    r: 50.5,
    h: 32,
    kind: "alu",
    solid: [[BORE, 0], [16, 0], [16, 5], [40, 5], [40, 0], [50.5, 0], [50.5, 32], [BORE, 32]],
    voids: [],
    knurl: [7, 25],
  },
];

export const POSES: Record<"rest" | PracticeId, Pose> = {
  rest: { spin: -12, gaps: [8, 8] },
  build: { spin: -12, gaps: [17, 4] },
  automate: { spin: -12, gaps: [13, 13] },
  grow: { spin: -12, gaps: [4, 17] },
};

const f = (n: number) => (Math.round(n * 100) / 100).toString();

/** Project (r, view azimuth in degrees, height) to SVG coordinates. */
function P(r: number, az: number, y: number): [number, number] {
  const a = az * D;
  return [r * Math.sin(a), -(y * CE - r * Math.cos(a) * SE)];
}

function arc(r: number, y: number, a0: number, a1: number): Poly {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 4));
  const out: Poly = [];
  for (let i = 0; i <= n; i++) out.push(P(r, a0 + ((a1 - a0) * i) / n, y));
  return out;
}

const line = (pts: Poly, close = false) => (pts.length ? `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}${close ? "Z" : ""}` : "");

export type StratumPaths = {
  id: PracticeId;
  kind: "alu" | "glass";
  /** Filled surfaces: outer side, top face, and the two cut faces. */
  side: string;
  top: string;
  cut: string;
  voids: string;
  /** Ink: outline and edges. */
  edge: string;
  /** Hairlines: chamfers, shading, knurl, turned rings. */
  fine: string;
  /** Where its leader starts, on the right silhouette. */
  anchor: [number, number];
};

export type Drawing = {
  strata: StratumPaths[];
  core: { cut: string; side: string; top: string; edge: string };
  axis: string;
  leaders: Record<PracticeId, string>;
};

/* Where the three labels sit, in drawing units (the HTML index matches). */
export const LABEL_X = 84;
/** Leaders end here; the numerals sit just after. */
export const LABEL_Y: Record<PracticeId, number> = { grow: -118, automate: -64, build: -10 };
export const VIEW = { x: -70, y: -150, w: 166, h: 182 };

export function draw(pose: Pose): Drawing {
  const c = Math.max(-35, Math.min(35, pose.spin));
  const n0 = c - 45;
  const n1 = c + 45;
  const offs = [0, STRATA[0].h + pose.gaps[0], STRATA[0].h + pose.gaps[0] + STRATA[1].h + pose.gaps[1]];
  const strata: StratumPaths[] = [];
  const leaders = {} as Record<PracticeId, string>;

  STRATA.forEach((s, i) => {
    const y0 = offs[i];
    const y1 = y0 + s.h;
    const R = s.r;
    const pieces: [number, number][] = [[-90, n0], [n1, 90]].filter(([a, b]) => b > a) as [number, number][];

    const side = pieces.map(([a, b]) => line([...arc(R, y0, a, b), ...arc(R, y1, b, a)], true)).join("");
    const top = line([...arc(R, y1, n1, n0 + 360), P(0, 0, y1)], true);
    const face = (poly: Poly, beta: number) => line(poly.map(([r, y]) => P(r, beta, y0 + y)), true);
    const cut = face(s.solid, n0) + face(s.solid, n1);
    const voids = s.voids.map((v) => face(v, n0) + face(v, n1)).join("");

    const edges: string[] = [];
    if (-90 < n0) edges.push(line([P(R, -90, y0), P(R, -90, y1)]));
    if (90 > n1) edges.push(line([P(R, 90, y0), P(R, 90, y1)]));
    for (const [a, b] of pieces) edges.push(line(arc(R, y0, a, b)));
    edges.push(line(arc(R, y1, n1, n0 + 360)));
    edges.push(face(s.solid, n0), face(s.solid, n1));

    const fine: string[] = [];
    // chamfer: a second rim just inside the top edge, and one just below it on the side
    fine.push(line(arc(R - 1.1, y1, n1, n0 + 360)));
    for (const [a, b] of pieces) fine.push(line(arc(R, y1 - 1.1, a, b)));
    if (s.kind === "alu") {
      // engraved shading: the light comes from the left, so the right side darkens
      for (const az of [34, 48, 58, 66, 72, 77, 81, 84.5, 87.5, -86]) {
        if (pieces.some(([a, b]) => az > a + 1 && az < b - 1)) {
          const lo = s.knurl ? [[0, s.knurl[0]], [s.knurl[1], s.h]] : [[0, s.h]];
          for (const [p, q] of lo) fine.push(line([P(R, az, y0 + p + 0.6), P(R, az, y0 + q - 1.4)]));
        }
      }
      if (s.knurl) {
        const [k0, k1] = s.knurl;
        for (const [a, b] of pieces) fine.push(line(arc(R, y0 + k0, a, b)), line(arc(R, y0 + k1, a, b)));
        // the knurl turns with the object, so it carries the rotation
        for (let k = 0; k < 72; k++) {
          const az = n1 + 2.5 + k * 5;
          const v = ((az + 180) % 360) - 180;
          if (pieces.some(([a, b]) => v > a + 0.5 && v < b - 0.5)) fine.push(line([P(R, v, y0 + k0), P(R, v, y0 + k1)]));
        }
      }
      // turned top: two faint rings
      for (const rr of [0.7, 0.42]) fine.push(line(arc(R * rr, y1, n1, n0 + 360)));
    } else {
      // glass: the drafting convention of paired strokes on the lit side
      for (const az of [-74, -69]) if (pieces.some(([a, b]) => az > a && az < b)) fine.push(line([P(R, az, y0 + s.h * 0.22), P(R, az, y0 + s.h * 0.78)]));
      for (const az of [70, 74]) if (pieces.some(([a, b]) => az > a && az < b)) fine.push(line([P(R, az, y0 + s.h * 0.35), P(R, az, y0 + s.h * 0.65)]));
    }

    const ym = y0 + s.h / 2;
    const anchor = P(R, 90, ym);
    strata.push({ id: s.id, kind: s.kind, side, top, cut, voids, edge: edges.join(""), fine: fine.join(""), anchor });
    const ly = LABEL_Y[s.id];
    const kx = R + 8;
    leaders[s.id] = line([anchor, [kx, anchor[1]], [kx + 5, ly], [LABEL_X - 1.5, ly]]);
  });

  // the core: one piece through all three, seated in the base, flush with the crown
  const yc0 = SEAT;
  const yc1 = offs[2] + STRATA[2].h;
  const coreFace = (beta: number) => line([P(0, beta, yc0), P(CORE, beta, yc0), P(CORE, beta, yc1), P(0, beta, yc1)], true);
  const coreCut = coreFace(n0) + coreFace(n1);
  const gapSides: string[] = [];
  const gapEdges: string[] = [];
  for (let g = 0; g < 2; g++) {
    const ya = offs[g] + STRATA[g].h;
    const yb = offs[g + 1];
    if (yb - ya < 0.3) continue;
    for (const [a, b] of [[-90, n0], [n1, 90]] as [number, number][]) {
      if (b <= a) continue;
      gapSides.push(line([...arc(CORE, ya, a, b), ...arc(CORE, yb, b, a)], true));
    }
    gapEdges.push(line([P(CORE, -90, ya), P(CORE, -90, yb)]), line([P(CORE, 90, ya), P(CORE, 90, yb)]));
  }
  const coreTop = line([...arc(CORE, yc1, n1, n0 + 360), P(0, 0, yc1)], true);
  const coreEdge = [coreCut, ...gapEdges, line(arc(CORE, yc1, n1, n0 + 360))].join("");

  // centre line, long dash and dot, past both ends
  const axis = line([[0, 30], [0, -(yc1 * CE) - 34]]);

  return { strata, core: { cut: coreCut, side: gapSides.join(""), top: coreTop, edge: coreEdge }, axis, leaders };
}

/** Linear blend of two poses. */
export function mix(a: Pose, b: Pose, t: number): Pose {
  return { spin: a.spin + (b.spin - a.spin) * t, gaps: [a.gaps[0] + (b.gaps[0] - a.gaps[0]) * t, a.gaps[1] + (b.gaps[1] - a.gaps[1]) * t] };
}
