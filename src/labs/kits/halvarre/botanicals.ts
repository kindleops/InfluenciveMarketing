/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit: botanical line drawings, drawn procedurally from a seeded
   generator so every render is identical (spruce sprig, birch twig with
   catkins, lingonberry sprig). Original drawings by Ascervon Labs for a
   fictional brand. Each function returns SVG markup for a 200 × 240 box. */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();
type P = [number, number];

function quad(p0: P, c: P, p1: P, t: number): P {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
}
function quadTan(p0: P, c: P, p1: P, t: number): P {
  const x = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
  const y = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
}
const rot = ([x, y]: P, a: number): P => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

type Style = { ink: string; accent: string; weight?: number };

/** Spruce sprig: a curved shoot with two side shoots. Needles are short,
    dense and set all round the twig, so some point forward and look shorter. */
export function spruce({ ink, weight = 1 }: Style): string {
  const r = rng(7);
  const out: string[] = [];
  const twig = (p0: P, c: P, p1: P, len: number, density: number) => {
    out.push(`<path d="M${f(p0[0])} ${f(p0[1])}Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}" stroke-width="${f(1.5 * weight)}"/>`);
    let k = 0;
    for (let t = 0.04; t <= 0.985; t += density) {
      const p = quad(p0, c, p1, t);
      const tan = quadTan(p0, c, p1, t);
      k++;
      // three needles per step: left, right, and one foreshortened toward the viewer
      const sides = [1, -1, k % 2 ? 0.35 : -0.35];
      for (const side of sides) {
        const taper = t > 0.86 ? 1 - (t - 0.86) * 4.2 : 1;
        const fore = Math.abs(side) < 1;
        const a = side * (fore ? 1.4 : 0.62 + r() * 0.22);
        const d = rot(tan, a);
        const L = len * taper * (fore ? 0.5 : 0.85 + r() * 0.3);
        if (L < 1.5) continue;
        const q: P = [p[0] + d[0] * L, p[1] + d[1] * L];
        out.push(`<path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}"/>`);
      }
    }
    // the terminal bud
    const tip = quad(p0, c, p1, 1);
    const tt = quadTan(p0, c, p1, 1);
    out.push(`<ellipse cx="${f(tip[0] + tt[0] * 2.4)}" cy="${f(tip[1] + tt[1] * 2.4)}" rx="2.8" ry="1.8" transform="rotate(${f((Math.atan2(tt[1], tt[0]) * 180) / Math.PI)} ${f(tip[0] + tt[0] * 2.4)} ${f(tip[1] + tt[1] * 2.4)})"/>`);
  };
  twig([58, 236], [74, 130], [138, 22], 10.5, 0.0115);
  twig([70, 170], [46, 138], [26, 92], 8.5, 0.02);
  twig([90, 118], [124, 104], [174, 102], 8.5, 0.021);
  twig([104, 76], [92, 58], [82, 36], 7, 0.034);
  return `<g fill="none" stroke="${ink}" stroke-width="${f(0.62 * weight)}" stroke-linecap="round">${out.join("")}</g>`;
}

function leafPath(base: P, dir: number, len: number, width: number, teeth: number, r: () => number): { outline: string; veins: string } {
  // A birch leaf: triangular-ovate, doubly serrate margin, pointed tip.
  const pts: P[] = [];
  const steps = teeth * 2;
  for (const side of [1, -1]) {
    const half: P[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const w = width * Math.sin(Math.PI * Math.pow(t, 0.62)) * (1 - 0.15 * t);
      const tooth = i % 2 === 1 && t > 0.08 && t < 0.96 ? (i % 4 === 1 ? 1.6 : 0.9) * (0.8 + r() * 0.4) : 0;
      half.push([len * t, side * (w + tooth)]);
    }
    if (side === -1) half.reverse();
    pts.push(...half);
  }
  const tr = (p: P): P => {
    const q = rot(p, dir);
    return [base[0] + q[0], base[1] + q[1]];
  };
  const outline = `M${pts.map((p) => tr(p).map(f).join(" ")).join("L")}z`;
  const veins: string[] = [];
  const mid0 = tr([0, 0]);
  const mid1 = tr([len * 0.97, 0]);
  veins.push(`M${f(mid0[0])} ${f(mid0[1])}L${f(mid1[0])} ${f(mid1[1])}`);
  for (let i = 1; i < teeth; i++) {
    const t = i / teeth;
    const w = width * Math.sin(Math.PI * Math.pow(t, 0.62)) * 0.78;
    for (const side of [1, -1]) {
      const a = tr([len * t * 0.92, 0]);
      const b = tr([len * Math.min(0.98, t + 0.12), side * w]);
      veins.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`);
    }
  }
  return { outline, veins: veins.join("") };
}

/** Birch twig with three leaves and two hanging catkins. */
export function birch({ ink, weight = 1 }: Style): string {
  const r = rng(19);
  const out: string[] = [];
  const nodes: P[] = [
    [14, 26],
    [58, 40],
    [100, 46],
    [140, 60],
    [176, 66],
  ];
  out.push(`<path d="M${nodes.map((p) => p.map(f).join(" ")).join("L")}" stroke-width="${f(1.6 * weight)}"/>`);
  for (let i = 0; i < nodes.length - 1; i++) {
    const [a, b] = [nodes[i], nodes[i + 1]];
    for (let k = 1; k < 3; k++) {
      const t = k / 3 + (r() - 0.5) * 0.1;
      const p: P = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      out.push(`<path d="M${f(p[0] - 1.5)} ${f(p[1] - 1.4)}l3 0.3" stroke-width="${f(0.55 * weight)}"/>`);
    }
  }
  const leaf = (at: P, dir: number, len: number, w: number) => {
    const stalkEnd: P = [at[0] + Math.cos(dir) * 13, at[1] + Math.sin(dir) * 13];
    out.push(`<path d="M${f(at[0])} ${f(at[1])}Q${f((at[0] + stalkEnd[0]) / 2 + 2)} ${f((at[1] + stalkEnd[1]) / 2)} ${f(stalkEnd[0])} ${f(stalkEnd[1])}"/>`);
    const l = leafPath(stalkEnd, dir, len, w, 8, r);
    out.push(`<path d="${l.outline}"/>`, `<path d="${l.veins}" stroke-width="${f(0.45 * weight)}"/>`);
  };
  leaf(nodes[1], 1.95, 66, 25);
  leaf(nodes[2], 1.35, 74, 27);
  leaf(nodes[3], -0.75, 44, 16);
  const catkin = (at: P, len: number, sway: number) => {
    const p1: P = [at[0] + sway, at[1] + len];
    const c: P = [at[0] + sway * 0.15, at[1] + len * 0.5];
    out.push(`<path d="M${f(at[0])} ${f(at[1])}Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}" stroke-width="${f(0.5 * weight)}"/>`);
    for (let t = 0.08; t < 0.99; t += 0.032) {
      const p = quad(at, c, p1, t);
      const tan = quadTan(at, c, p1, t);
      const nrm: P = [-tan[1], tan[0]];
      const w = 3.6 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95)) + 0.9;
      const a: P = [p[0] - nrm[0] * w, p[1] - nrm[1] * w];
      const b: P = [p[0] + nrm[0] * w, p[1] + nrm[1] * w];
      const m: P = [p[0] + tan[0] * 2.4, p[1] + tan[1] * 2.4];
      out.push(`<path d="M${f(a[0])} ${f(a[1])}Q${f(m[0])} ${f(m[1])} ${f(b[0])} ${f(b[1])}"/>`);
    }
  };
  catkin(nodes[4], 118, -10);
  catkin([158, 63], 92, 7);
  return `<g fill="none" stroke="${ink}" stroke-width="${f(0.75 * weight)}" stroke-linecap="round" stroke-linejoin="round">${out.join("")}</g>`;
}

/** Lingonberry sprig: woody stem, small leathery leaves, a cluster of berries. */
export function lingonberry({ ink, accent, weight = 1 }: Style): string {
  const r = rng(31);
  const out: string[] = [];
  const berries: string[] = [];
  const p0: P = [40, 230];
  const c: P = [70, 120];
  const p1: P = [118, 52];
  out.push(`<path d="M${f(p0[0])} ${f(p0[1])}Q${f(c[0])} ${f(c[1])} ${f(p1[0])} ${f(p1[1])}" stroke-width="${f(1.5 * weight)}"/>`);
  let side = 1;
  for (let t = 0.08; t < 0.88; t += 0.1) {
    const p = quad(p0, c, p1, t);
    const tan = quadTan(p0, c, p1, t);
    side = -side;
    const d = rot(tan, side * (0.75 + r() * 0.3));
    const L = 34 - t * 10 + r() * 4;
    const W = L * 0.36;
    const tip: P = [p[0] + d[0] * L, p[1] + d[1] * L];
    const n: P = [-d[1], d[0]];
    const m: P = [p[0] + d[0] * L * 0.5, p[1] + d[1] * L * 0.5];
    const a: P = [m[0] + n[0] * W, m[1] + n[1] * W];
    const b: P = [m[0] - n[0] * W, m[1] - n[1] * W];
    out.push(
      `<path d="M${f(p[0])} ${f(p[1])}C${f(a[0] - d[0] * L * 0.3)} ${f(a[1] - d[1] * L * 0.3)} ${f(a[0] + d[0] * L * 0.35)} ${f(a[1] + d[1] * L * 0.35)} ${f(tip[0])} ${f(tip[1])}C${f(b[0] + d[0] * L * 0.35)} ${f(b[1] + d[1] * L * 0.35)} ${f(b[0] - d[0] * L * 0.3)} ${f(b[1] - d[1] * L * 0.3)} ${f(p[0])} ${f(p[1])}z"/>`,
      `<path d="M${f(p[0])} ${f(p[1])}L${f(p[0] + d[0] * L * 0.82)} ${f(p[1] + d[1] * L * 0.82)}" stroke-width="${f(0.5 * weight)}"/>`,
    );
  }
  const cluster: [number, number, number][] = [
    [134, 44, 11],
    [150, 64, 10],
    [128, 70, 9.5],
    [154, 38, 8.5],
    [146, 88, 8],
  ];
  for (const [x, y, rad] of cluster) {
    out.push(`<path d="M${f(p1[0])} ${f(p1[1])}Q${f((p1[0] + x) / 2)} ${f(Math.min(p1[1], y) - 8)} ${f(x)} ${f(y - rad)}"/>`);
    berries.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${accent}" stroke="${ink}" stroke-width="${f(0.8 * weight)}"/>`);
    // light: a small cold highlight; calyx: a tiny star at the blossom end
    berries.push(`<path d="M${f(x - rad * 0.55)} ${f(y - rad * 0.2)}A${f(rad * 0.6)} ${f(rad * 0.6)} 0 0 1 ${f(x - rad * 0.1)} ${f(y - rad * 0.6)}" stroke="#ffffff" stroke-opacity="0.75" stroke-width="${f(1.1 * weight)}" fill="none"/>`);
    const cx = x + rad * 0.25;
    const cy = y + rad * 0.45;
    berries.push(`<path d="M${f(cx - 1.6)} ${f(cy)}h3.2M${f(cx)} ${f(cy - 1.6)}v3.2" stroke="${ink}" stroke-width="${f(0.6 * weight)}"/>`);
  }
  return `<g fill="none" stroke="${ink}" stroke-width="${f(0.8 * weight)}" stroke-linecap="round" stroke-linejoin="round">${out.join("")}${berries.join("")}</g>`;
}

export const BOTANICALS = [
  { id: "spruce", name: "Spruce sprig", draw: spruce, note: "Needles drawn as single strokes, never filled." },
  { id: "birch", name: "Birch twig", draw: birch, note: "Doubly serrate leaves, lenticels, two catkins." },
  { id: "lingonberry", name: "Lingonberry sprig", draw: lingonberry, note: "The only drawing that carries the accent." },
] as const;
