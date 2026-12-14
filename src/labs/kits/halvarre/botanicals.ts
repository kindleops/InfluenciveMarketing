/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
   Halvarre kit: botanical drawings, drawn procedurally from a seeded
   generator so every render is identical. Original drawings by Ascervon Labs
   for a fictional brand; no tracing, no photography, no generated images.

   Drawn the way a pen-and-ink plate is drawn: strokes are filled ribbons
   whose width swells and tapers (heavy stems, hairline veins, needles that
   come to a point), shade is laid as hatching or stipple on the side away
   from a north window (light from the upper left), and only the lingonberry
   carries the accent. Each sprig fills a 200 × 240 box; each also returns
   anchor points so a plate can annotate its parts (see campaign.ts). */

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

const f = (n: number) => (Math.round(n * 100) / 100).toString();
export type P = [number, number];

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
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const norm = (v: P): P => {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
};

/** A filled ribbon along a sampled curve: the pen stroke. `w(t)` is the half-width. */
function ribbon(pts: P[], w: (t: number) => number): string {
  const n = pts.length;
  if (n < 2) return "";
  const left: P[] = [];
  const right: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const d = norm([b[0] - a[0], b[1] - a[1]]);
    const nrm: P = [-d[1], d[0]];
    const hw = w(i / (n - 1));
    left.push(add(pts[i], nrm, hw));
    right.push(add(pts[i], nrm, -hw));
  }
  const all = [...left, ...right.reverse()];
  return `M${all.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}Z`;
}

const sampleQuad = (p0: P, c: P, p1: P, n = 14): P[] => Array.from({ length: n + 1 }, (_, i) => quad(p0, c, p1, i / n));
const sampleLine = (a: P, b: P, n = 4): P[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as P);

/** A needle or a hair: sharp at the tip, slightly narrowed at the base. */
const pointed = (max: number) => (t: number) => max * Math.min(1, 0.45 + t * 3) * Math.pow(1 - t, 0.75);
/** A stem: heavy at the base, fine at the tip. */
const stem = (base: number, tip: number) => (t: number) => base + (tip - base) * t;

type Style = { ink: string; accent: string; paper?: string; weight?: number };
export type Drawn = { svg: string; anchors: Record<string, P> };

/* ------------------------------------------------------------- spruce */

/** Spruce sprig (Picea abies): a curved shoot with side shoots. The
    four-angled needles stand all round the twig, so the ones pointing at
    you are drawn short and thin; they lean forward, towards the bud. */
export function spruceDrawn({ ink, weight = 1 }: Style): Drawn {
  const r = rng(7);
  const fills: string[] = [];
  const hair: string[] = [];
  const twig = (p0: P, c: P, p1: P, len: number, density: number, base: number) => {
    fills.push(ribbon(sampleQuad(p0, c, p1, 24), stem(base * weight, 0.45 * weight)));
    let k = 0;
    for (let t = 0.035; t <= 0.975; t += density) {
      const p = quad(p0, c, p1, t);
      const tan = quadTan(p0, c, p1, t);
      k++;
      const taper = t > 0.82 ? Math.max(0.25, 1 - (t - 0.82) * 4.4) : 1;
      for (const side of [1, -1, k % 2 ? 0.3 : -0.3]) {
        const fore = Math.abs(side) < 1;
        const a = fore ? side * 4.6 : side * (0.72 + r() * 0.2);
        const d = rot(tan, a);
        const L = len * taper * (fore ? 0.4 : 0.92 + r() * 0.24);
        if (L < 1.4) continue;
        const q = add(p, d, L);
        // a gentle forward curve: the control point is pulled towards the tip
        const mid = add(add(p, d, L * 0.5), tan, L * 0.12);
        fills.push(ribbon(sampleQuad(p, mid, q, 6), pointed((fore ? 0.2 : 0.3) * weight)));
      }
    }
    // the terminal bud: a pointed ovoid with one scale line
    const tip = quad(p0, c, p1, 1);
    const tt = quadTan(p0, c, p1, 1);
    const end = add(tip, tt, 6);
    fills.push(ribbon(sampleLine(tip, end, 10), (u) => 1.7 * weight * Math.sin(Math.PI * Math.pow(u, 0.75)) * (u < 0.1 ? 0.7 : 1)));
    const nb: P = [-tt[1], tt[0]];
    const m1 = add(add(tip, tt, 2.4), nb, 1.5);
    const m2 = add(add(tip, tt, 2.4), nb, -1.5);
    hair.push(`<path d="M${f(m1[0])} ${f(m1[1])}Q${f(tip[0] + tt[0] * 3.6)} ${f(tip[1] + tt[1] * 3.6)} ${f(m2[0])} ${f(m2[1])}" stroke="#ffffff"/>`);
    return add(tip, tt, 3);
  };
  const bud = twig([58, 236], [74, 130], [138, 22], 11.5, 0.0128, 1.7);
  twig([69, 172], [46, 138], [26, 92], 9.2, 0.021, 1.1);
  twig([90, 120], [124, 104], [174, 102], 9.2, 0.022, 1.1);
  twig([106, 78], [92, 58], [82, 36], 7.6, 0.034, 0.8);
  return {
    svg: `<g><g fill="${ink}" stroke="none">${fills.map((d) => `<path d="${d}"/>`).join("")}</g><g fill="none" stroke="${ink}" stroke-width="${f(0.4 * weight)}">${hair.join("")}</g></g>`,
    anchors: { needle: [150, 100], bud, shoot: [36, 104], stem: [66, 210] },
  };
}

/* -------------------------------------------------------------- birch */

function birchLeaf(base: P, dir: number, len: number, width: number, teeth: number, r: () => number, shade: 1 | -1, weight: number) {
  // Triangular-ovate, doubly serrate, drawn by its outline, a tapering
  // midrib, paired veins that run straight to the teeth and fine hatching
  // on the half turned from the light.
  const pts: P[] = [];
  const steps = teeth * 2;
  const halfW = (t: number) => width * Math.sin(Math.PI * Math.pow(t, 0.6)) * (1 - 0.2 * t);
  for (const side of [1, -1]) {
    const half: P[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const tooth = i % 2 === 1 && t > 0.08 && t < 0.95 ? (i % 4 === 1 ? 1.5 : 0.8) * (0.8 + r() * 0.4) : 0;
      half.push([len * t, side * (halfW(t) + tooth)]);
    }
    if (side === -1) half.reverse();
    pts.push(...half);
  }
  const tr = (p: P): P => add(base, rot(p, dir));
  const outline = `M${pts.map((p) => tr(p).map(f).join(" ")).join("L")}Z`;
  const fills: string[] = [ribbon(sampleLine(tr([0, 0]), tr([len * 0.96, 0]), 10), stem(0.62 * weight, 0.08))];
  const lines: string[] = [];
  for (let i = 1; i < teeth; i++) {
    const t = i / teeth;
    for (const side of [1, -1]) {
      const a = tr([len * t * 0.9, 0]);
      const b = tr([len * Math.min(0.97, t + 0.13), side * halfW(Math.min(0.97, t + 0.13)) * 0.92]);
      fills.push(ribbon(sampleLine(a, b, 4), stem(0.26 * weight, 0.06)));
      if (side === shade) {
        // hatching between this vein and the next, in the shaded half
        for (let h = 1; h <= 2; h++) {
          const tt = t + (h / 3) * (1 / teeth);
          if (tt > 0.92) continue;
          const a2 = tr([len * tt * 0.9 + 0.8, side * 1.1]);
          const b2 = tr([len * Math.min(0.95, tt + 0.05), side * halfW(Math.min(0.95, tt + 0.05)) * 0.36]);
          lines.push(`M${f(a2[0])} ${f(a2[1])}L${f(b2[0])} ${f(b2[1])}`);
        }
      }
    }
  }
  return { outline, fills, hatch: lines.join("") };
}

/** Birch twig (Betula pendula): a zigzag twig with lenticels, three leaves
    and two hanging male catkins made of overlapping scales. */
export function birchDrawn({ ink, weight = 1, paper = "none" }: Style): Drawn {
  const r = rng(19);
  const fills: string[] = [];
  const outlines: string[] = [];
  const hatch: string[] = [];
  const lent: string[] = [];
  const nodes: P[] = [
    [12, 24],
    [58, 40],
    [100, 46],
    [140, 60],
    [178, 66],
  ];
  for (let i = 0; i < nodes.length - 1; i++) {
    fills.push(ribbon(sampleLine(nodes[i], nodes[i + 1], 6), stem((1.25 - i * 0.18) * weight, (1.1 - i * 0.18) * weight)));
    for (let k = 1; k < 3; k++) {
      const t = k / 3 + (r() - 0.5) * 0.1;
      const p: P = [nodes[i][0] + (nodes[i + 1][0] - nodes[i][0]) * t, nodes[i][1] + (nodes[i + 1][1] - nodes[i][1]) * t];
      lent.push(`M${f(p[0] - 1.2)} ${f(p[1] - 0.15)}l2.4 0.3`);
    }
  }
  const leaf = (at: P, dir: number, len: number, w: number, shade: 1 | -1) => {
    const stalkEnd: P = [at[0] + Math.cos(dir) * 13, at[1] + Math.sin(dir) * 13];
    fills.push(ribbon(sampleQuad(at, [(at[0] + stalkEnd[0]) / 2 + 2, (at[1] + stalkEnd[1]) / 2], stalkEnd, 8), stem(0.55 * weight, 0.4 * weight)));
    const lf = birchLeaf(stalkEnd, dir, len, w, 8, r, shade, weight);
    outlines.push(`<path d="${lf.outline}" fill="${paper}"/>`);
    fills.push(...lf.fills);
    hatch.push(lf.hatch);
    return stalkEnd;
  };
  leaf(nodes[1], 1.95, 66, 25, 1);
  const leafB = leaf(nodes[2], 1.35, 74, 27, -1);
  leaf(nodes[3], -0.75, 44, 16, 1);
  const catkin = (at: P, len: number, sway: number) => {
    const p1: P = [at[0] + sway, at[1] + len];
    const c: P = [at[0] + sway * 0.15, at[1] + len * 0.5];
    const w = (t: number) => 3.3 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)) + 0.8;
    const sides: string[] = [];
    for (const side of [1, -1]) {
      const pts: P[] = [];
      for (let t = 0.04; t <= 1.0001; t += 0.04) {
        const p = quad(at, c, p1, t);
        const tan = quadTan(at, c, p1, t);
        pts.push(add(p, [-tan[1], tan[0]], side * w(t)));
      }
      sides.push(ribbon(pts, stem((side === 1 ? 0.18 : 0.42) * weight, 0.12 * weight)));
    }
    fills.push(...sides);
    // scales in a staggered lattice: small cupped arcs, heavier on the shaded side
    let row = 0;
    for (let t = 0.06; t < 0.97; t += 0.03) {
      const p = quad(at, c, p1, t);
      const tan = quadTan(at, c, p1, t);
      const nrm: P = [-tan[1], tan[0]];
      const ww = w(t) * 0.9;
      const xs = row++ % 2 ? [-0.36, 0.36] : [-0.72, 0, 0.72];
      for (const x of xs) {
        const half = ww * (xs.length === 3 ? 0.3 : 0.34);
        const a = add(p, nrm, x * ww - half);
        const b = add(p, nrm, x * ww + half);
        const m = add(add(p, nrm, x * ww), tan, 2);
        fills.push(ribbon(sampleQuad(a, m, b, 6), (tt) => (0.06 + 0.17 * Math.sin(Math.PI * tt)) * weight * (x > 0 ? 1.25 : 0.85)));
      }
    }
    return p1;
  };
  const catkinTip = catkin(nodes[4], 116, -10);
  catkin([158, 63], 90, 7);
  return {
    svg:
      `<g>` +
      outlines.join("").replace(/<path /g, `<path stroke="${ink}" stroke-width="${f(0.42 * weight)}" stroke-linejoin="round" `) +
      `<g fill="${ink}">${fills.map((d) => `<path d="${d}"/>`).join("")}</g>` +
      `<path d="${hatch.join("")}" fill="none" stroke="${ink}" stroke-width="${f(0.2 * weight)}" stroke-linecap="round"/>` +
      `<path d="${lent.join("")}" fill="none" stroke="#ffffff" stroke-width="${f(0.4 * weight)}" stroke-linecap="round"/>` +
      `</g>`,
    anchors: { leaf: leafB, catkin: catkinTip, lenticel: [120, 53], twig: [30, 30] },
  };
}

/* -------------------------------------------------------- lingonberry */

/** Lingonberry sprig (Vaccinium vitis-idaea): a woody stem, small leathery
    leaves with rolled margins (two turned to show the dotted underside),
    and a hanging cluster of berries shaded in stipple. The only drawing
    that carries the accent. */
export function lingonberryDrawn({ ink, accent, weight = 1, paper = "none" }: Style): Drawn {
  const r = rng(31);
  const fills: string[] = [];
  const leaves: string[] = [];
  const dots: string[] = [];
  const p0: P = [40, 232];
  const c: P = [70, 122];
  const p1: P = [118, 54];
  const stemD = ribbon(sampleQuad(p0, c, p1, 30), stem(1.45 * weight, 0.55 * weight));
  let side = 1;
  let under: P = [0, 0];
  let n = 0;
  for (let t = 0.06; t < 0.9; t += 0.068) {
    const p = quad(p0, c, p1, t);
    const tan = quadTan(p0, c, p1, t);
    side = -side;
    n++;
    const d = rot(tan, side * (0.62 + r() * 0.34));
    const L = 27 - t * 8 + r() * 4;
    const W = L * 0.3;
    const nrm: P = [-d[1], d[0]];
    // obovate: narrow at the stalk, widest two-thirds out, a blunt, slightly notched tip
    const outline: P[] = [];
    for (const s of [1, -1]) {
      const half: P[] = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const wv = W * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.3)), 0.62);
        half.push(add(add(p, d, L * u), nrm, s * wv));
      }
      if (s === -1) half.reverse();
      outline.push(...half);
    }
    const path = `M${outline.map((q) => `${f(q[0])} ${f(q[1])}`).join("L")}Z`;
    leaves.push(`<path d="${path}" fill="${paper}"/>`);
    // rolled margin: an inner line along the shaded edge
    const roll: P[] = [];
    for (let i = 3; i <= 14; i++) {
      const u = i / 16;
      roll.push(add(add(p, d, L * u), nrm, -side * (W * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.3)), 0.62) - 0.8)));
    }
    fills.push(ribbon(roll, (tt) => 0.16 * weight * Math.sin(Math.PI * tt) + 0.04));
    fills.push(ribbon(sampleLine(p, add(p, d, L * 0.9), 8), stem(0.5 * weight, 0.06)));
    if (n === 4 || n === 9) {
      // the underside: dotted glands
      under = add(p, d, L * 0.55);
      for (let k = 0; k < 26; k++) {
        const u = 0.15 + r() * 0.75;
        const v = (r() * 2 - 1) * 0.78;
        const q = add(add(p, d, L * u), nrm, v * W * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.3)), 0.62));
        dots.push(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(0.32 * weight)}"/>`);
      }
    }
  }
  const cluster: [number, number, number][] = [
    [136, 46, 11],
    [151, 66, 10],
    [128, 72, 9.5],
    [156, 39, 8.5],
    [146, 90, 8],
  ];
  const berries: string[] = [];
  for (const [x, y, rad] of cluster) {
    fills.push(ribbon(sampleQuad(p1, [(p1[0] + x) / 2, Math.min(p1[1], y) - 8], [x, y - rad], 10), stem(0.5 * weight, 0.3 * weight)));
    berries.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${accent}"/>`);
    // stipple on the side away from the light (upper left), denser at the rim
    const rb = rng(Math.round(x * 13 + y));
    for (let k = 0; k < rad * rad * 2.4; k++) {
      const a = rb() * Math.PI * 2;
      const rr = Math.sqrt(rb()) * rad * 0.94;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      const shade = ((px - x) * 0.7 + (py - y) * 0.7) / rad + (rr / rad) * 0.55;
      if (shade > 0.2 + rb() * 0.55) berries.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(0.3 * weight)}" fill="${ink}"/>`);
    }
    berries.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="none" stroke="${ink}" stroke-width="${f(0.55 * weight)}"/>`);
    // the cold window highlight, left as paper
    berries.push(`<ellipse cx="${f(x - rad * 0.38)}" cy="${f(y - rad * 0.4)}" rx="${f(rad * 0.2)}" ry="${f(rad * 0.13)}" transform="rotate(-35 ${f(x - rad * 0.38)} ${f(y - rad * 0.4)})" fill="#ffffff" fill-opacity="0.85"/>`);
    // the calyx remnant at the blossom end: four small points
    const cx = x + rad * 0.3;
    const cy = y + rad * 0.5;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      berries.push(`<path d="${ribbon(sampleLine([cx, cy], [cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2], 3), pointed(0.45 * weight))}" fill="${ink}"/>`);
    }
  }
  return {
    svg:
      `<g>` +
      `<path d="${stemD}" fill="${ink}"/>` +
      leaves.join("").replace(/<path /g, `<path stroke="${ink}" stroke-width="${f(0.5 * weight)}" stroke-linejoin="round" `) +
      `<g fill="${ink}">${fills.map((d) => `<path d="${d}"/>`).join("")}${dots.join("")}</g>` +
      berries.join("") +
      `</g>`,
    anchors: { berry: [151, 66], underside: under, leaf: quad(p0, c, p1, 0.2), stem: quad(p0, c, p1, 0.55) },
  };
}

/* ------------------------------------------------- details for the plates */

/** Spruce needle in section: four-angled, with its resin canals. Centred at 0, 0, about 30 across. */
export function needleSection(ink: string, paper: string): string {
  return `<path d="M0 -10L15 0L0 10L-15 0Z" fill="${paper}" stroke="${ink}" stroke-width="0.6" stroke-linejoin="round"/><path d="M0 -6.4L9.6 0L0 6.4L-9.6 0Z" fill="none" stroke="${ink}" stroke-width="0.25"/><circle cx="-6" cy="0" r="1.1" fill="${ink}"/><circle cx="6" cy="0" r="1.1" fill="${ink}"/><ellipse cx="0" cy="0" rx="2.4" ry="1.6" fill="none" stroke="${ink}" stroke-width="0.35"/>`;
}

/** Birch fruit scale: three-lobed, with two winged nutlets. Centred, about 40 across. */
export function birchBract(ink: string, paper: string): string {
  const lobe = (a: number, l: number) => {
    const tip = rot([0, -l], a);
    const s1 = rot([4.5, -l * 0.5], a);
    const s2 = rot([-4.5, -l * 0.5], a);
    return `M0 6Q${f(s1[0])} ${f(s1[1])} ${f(tip[0])} ${f(tip[1])}Q${f(s2[0])} ${f(s2[1])} 0 6`;
  };
  const nut = (x: number) => `<ellipse cx="${x}" cy="12" rx="7" ry="5" fill="${paper}" stroke="${ink}" stroke-width="0.35"/><ellipse cx="${x}" cy="12" rx="2" ry="3.2" fill="${ink}"/>`;
  return `<path d="${lobe(-0.9, 15)}${lobe(0, 18)}${lobe(0.9, 15)}" fill="${paper}" stroke="${ink}" stroke-width="0.6" stroke-linejoin="round"/><path d="M0 6V-14M0 6L-10 -6M0 6L10 -6" stroke="${ink}" stroke-width="0.25" fill="none"/>${nut(-11)}${nut(11)}`;
}

/** Lingonberry berry in section: four chambers with seeds. Centred, about 34 across. */
export function berrySection(ink: string, accent: string, paper: string): string {
  const seeds: string[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    for (const k of [-0.32, 0.32]) {
      const p = rot([0, -9], a + k);
      seeds.push(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="1.3" ry="2" transform="rotate(${f(((a + k) * 180) / Math.PI)} ${f(p[0])} ${f(p[1])})" fill="${ink}"/>`);
    }
  }
  return `<circle r="16" fill="${accent}" stroke="${ink}" stroke-width="0.6"/><circle r="13.6" fill="${paper}" stroke="${ink}" stroke-width="0.25"/><path d="M0 -13.6V13.6M-13.6 0H13.6" stroke="${accent}" stroke-width="1.2"/>${seeds.join("")}`;
}

/* ------------------------------------------------ the simple interface */

export function spruce(s: Style): string {
  return spruceDrawn(s).svg;
}
export function birch(s: Style): string {
  return birchDrawn(s).svg;
}
export function lingonberry(s: Style): string {
  return lingonberryDrawn(s).svg;
}

export const BOTANICALS = [
  { id: "lingonberry", name: "Lingonberry", latin: "Vaccinium vitis-idaea", plate: "I", draw: lingonberry, note: "The only drawing that carries the accent. Berries in stipple; two leaves turned to show the dotted underside." },
  { id: "birch", name: "Birch", latin: "Betula pendula", plate: "II", draw: birch, note: "Doubly serrate leaves hatched on the shaded half, lenticels, two catkins of overlapping scales." },
  { id: "spruce", name: "Spruce", latin: "Picea abies", plate: "III", draw: spruce, note: "Needles drawn as single tapering strokes, never outlined; the ones facing you are short." },
] as const;
