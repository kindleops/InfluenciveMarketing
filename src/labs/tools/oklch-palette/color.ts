/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Colour maths for the OKLCH palette tool. No dependencies.
 *
 * Sources (primary):
 *   - OKLab: Björn Ottosson, "A perceptual color space for image processing"
 *     (2020), https://bottosson.github.io/posts/oklab/ — the linear sRGB to
 *     LMS and LMS to OKLab matrices below are the reference matrices from
 *     that post.
 *   - sRGB transfer function and the OKLCH form: CSS Color Module Level 4,
 *     https://www.w3.org/TR/css-color-4/
 *   - Display P3 shares the sRGB transfer function and the D65 white point;
 *     its RGB to XYZ matrix is derived below from its primaries
 *     (R 0.680/0.320, G 0.265/0.690, B 0.150/0.060), as is sRGB's
 *     (R 0.64/0.33, G 0.30/0.60, B 0.15/0.06), white D65 0.3127/0.3290.
 *   - Relative luminance and contrast ratio: WCAG 2.2,
 *     https://www.w3.org/TR/WCAG22/#dfn-relative-luminance and
 *     https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 *
 * This file is self-contained (no imports) so that `node color.test.mjs`
 * can run its self-test directly.
 */

export type Oklch = { l: number; c: number; h: number };
export type Oklab = { l: number; a: number; b: number };
/** Gamma-encoded RGB, nominal range 0..1 (may fall outside when out of gamut). */
export type Rgb = [number, number, number];
export type Gamut = "srgb" | "p3";

type M3 = [[number, number, number], [number, number, number], [number, number, number]];

const mul = (m: M3, v: Rgb): Rgb => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];

const mulM = (a: M3, b: M3): M3 =>
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j])) as M3;

function inv(m: M3): M3 {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

/** RGB to XYZ matrix from chromaticities of the primaries and the white point. */
export function rgbToXyzMatrix(xr: number, yr: number, xg: number, yg: number, xb: number, yb: number, xw: number, yw: number): M3 {
  const col = (x: number, y: number): Rgb => [x / y, 1, (1 - x - y) / y];
  const R = col(xr, yr);
  const G = col(xg, yg);
  const B = col(xb, yb);
  const P: M3 = [
    [R[0], G[0], B[0]],
    [R[1], G[1], B[1]],
    [R[2], G[2], B[2]],
  ];
  const W = col(xw, yw);
  const S = mul(inv(P), W);
  return [
    [P[0][0] * S[0], P[0][1] * S[1], P[0][2] * S[2]],
    [P[1][0] * S[0], P[1][1] * S[1], P[1][2] * S[2]],
    [P[2][0] * S[0], P[2][1] * S[1], P[2][2] * S[2]],
  ];
}

const D65 = [0.3127, 0.329] as const;
export const SRGB_TO_XYZ = rgbToXyzMatrix(0.64, 0.33, 0.3, 0.6, 0.15, 0.06, D65[0], D65[1]);
export const P3_TO_XYZ = rgbToXyzMatrix(0.68, 0.32, 0.265, 0.69, 0.15, 0.06, D65[0], D65[1]);
export const XYZ_TO_SRGB = inv(SRGB_TO_XYZ);
const SRGB_TO_P3 = mulM(inv(P3_TO_XYZ), SRGB_TO_XYZ);

/* Ottosson's reference matrices (linear sRGB, D65). */
const LRGB_TO_LMS: M3 = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];
const LMS_TO_LAB: M3 = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];
const LAB_TO_LMS: M3 = [
  [1, 0.3963377774, 0.2158037573],
  [1, -0.1055613458, -0.0638541728],
  [1, -0.0894841775, -1.291485548],
];
const LMS_TO_LRGB: M3 = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.707614701],
];

/** sRGB (and Display P3) transfer function, extended to negative values by symmetry as in CSS Color 4. */
export function toLinear(v: number): number {
  const a = Math.abs(v);
  return a <= 0.04045 ? v / 12.92 : Math.sign(v) * Math.pow((a + 0.055) / 1.055, 2.4);
}
export function fromLinear(v: number): number {
  const a = Math.abs(v);
  return a <= 0.0031308 ? 12.92 * v : Math.sign(v) * (1.055 * Math.pow(a, 1 / 2.4) - 0.055);
}

export function linearSrgbToOklab(rgb: Rgb): Oklab {
  const [l, m, s] = mul(LRGB_TO_LMS, rgb).map(Math.cbrt) as Rgb;
  const [L, a, b] = mul(LMS_TO_LAB, [l, m, s]);
  return { l: L, a, b };
}

export function oklabToLinearSrgb(lab: Oklab): Rgb {
  const [l, m, s] = mul(LAB_TO_LMS, [lab.l, lab.a, lab.b]).map((x) => x * x * x) as Rgb;
  return mul(LMS_TO_LRGB, [l, m, s]);
}

export function oklabToOklch({ l, a, b }: Oklab): Oklch {
  const c = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l, c, h: c < 1e-7 ? 0 : h };
}

export function oklchToOklab({ l, c, h }: Oklch): Oklab {
  const r = (h * Math.PI) / 180;
  return { l, a: c * Math.cos(r), b: c * Math.sin(r) };
}

export const srgbToOklch = (rgb: Rgb): Oklch => oklabToOklch(linearSrgbToOklab(rgb.map(toLinear) as Rgb));
export const oklchToSrgb = (lch: Oklch): Rgb => oklabToLinearSrgb(oklchToOklab(lch)).map(fromLinear) as Rgb;
export const oklchToP3 = (lch: Oklch): Rgb => mul(SRGB_TO_P3, oklabToLinearSrgb(oklchToOklab(lch))).map(fromLinear) as Rgb;

const EPS = 1e-6;
const within = (rgb: Rgb) => rgb.every((v) => v >= -EPS && v <= 1 + EPS);

export function inGamut(lch: Oklch, gamut: Gamut): boolean {
  return within(gamut === "srgb" ? oklchToSrgb(lch) : oklchToP3(lch));
}

/**
 * Gamut mapping as this tool defines it: keep lightness and hue, reduce
 * chroma (bisection, to 1e-6) until the colour is inside the target gamut.
 * Lightness outside 0..1 is clamped first. This is simpler than the CSS
 * Color 4 algorithm (which also allows a small deltaE OK and clips), and it
 * never shifts hue or lightness.
 */
export function mapToGamut(lch: Oklch, gamut: Gamut): Oklch {
  const l = Math.min(1, Math.max(0, lch.l));
  if (l >= 1) return { l: 1, c: 0, h: lch.h };
  if (l <= 0) return { l: 0, c: 0, h: lch.h };
  const base = { l, c: Math.max(0, lch.c), h: lch.h };
  if (inGamut(base, gamut)) return base;
  let lo = 0;
  let hi = base.c;
  while (hi - lo > 1e-6) {
    const mid = (lo + hi) / 2;
    if (inGamut({ l, c: mid, h: lch.h }, gamut)) lo = mid;
    else hi = mid;
  }
  return { l, c: lo, h: lch.h };
}

/** The largest chroma at this lightness and hue that fits the gamut. */
export const maxChroma = (l: number, h: number, gamut: Gamut) => mapToGamut({ l, c: 0.5, h }, gamut).c;

export function parseHex(input: string): Rgb | null {
  const s = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(s)) return [0, 1, 2].map((i) => parseInt(s[i] + s[i], 16) / 255) as Rgb;
  if (/^[0-9a-f]{6}$/i.test(s)) return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as Rgb;
  return null;
}

/** 6-digit CSS hex of a gamma-encoded RGB triple, clamped to 0..1. */
export function toHex(rgb: Rgb): string {
  return `#${rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("")}`;
}

export const hexToOklch = (hex: string): Oklch | null => {
  const rgb = parseHex(hex);
  return rgb ? srgbToOklch(rgb) : null;
};

/** WCAG 2.2 relative luminance of an 8-bit sRGB colour given as hex. */
export function relativeLuminance(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.2 contrast ratio, (L1 + 0.05) / (L2 + 0.05), 1 to 21. Not rounded. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export type Verdict = { aaNormal: boolean; aaaNormal: boolean; aaLarge: boolean; aaaLarge: boolean; label: "AAA" | "AA" | "AA large" | "Fail" };

/**
 * WCAG 2.2 thresholds: 1.4.3 (AA) 4.5:1 normal text, 3:1 large text;
 * 1.4.6 (AAA) 7:1 normal, 4.5:1 large. The ratio is compared unrounded,
 * so 4.499 fails AA.
 */
export function verdict(ratio: number): Verdict {
  const aaNormal = ratio >= 4.5;
  const aaaNormal = ratio >= 7;
  const aaLarge = ratio >= 3;
  const aaaLarge = ratio >= 4.5;
  return { aaNormal, aaaNormal, aaLarge, aaaLarge, label: aaaNormal ? "AAA" : aaNormal ? "AA" : aaLarge ? "AA large" : "Fail" };
}

/** Ratio for display: truncated (never rounded up) to two decimals. */
export const formatRatio = (r: number) => (Math.floor(r * 100) / 100).toFixed(2);

const round = (v: number, d: number) => {
  const f = Math.pow(10, d);
  return Math.round(v * f) / f;
};

/**
 * Rounds an in-gamut OKLCH value for output (L and C to 4 decimals, h to 2)
 * without leaving the gamut: chroma is rounded down when rounding to nearest
 * would step outside.
 */
export function roundOklch(lch: Oklch, gamut: Gamut): Oklch {
  const l = round(lch.l, 4);
  const h = round(lch.h, 2) % 360;
  let c = round(lch.c, 4);
  if (!inGamut({ l, c, h }, gamut)) c = Math.floor(lch.c * 1e4) / 1e4;
  while (c > 0 && !inGamut({ l, c, h }, gamut)) c = round(c - 0.0001, 4);
  return { l, c, h: c === 0 ? 0 : h };
}

export const cssOklch = (lch: Oklch) => `oklch(${+lch.l.toFixed(4)} ${+lch.c.toFixed(4)} ${+lch.h.toFixed(2)})`;

/** Self-test against published reference values. Returns one row per check. */
export function selfTest(): { name: string; ok: boolean; got: string; want: string }[] {
  const rows: { name: string; ok: boolean; got: string; want: string }[] = [];
  const near = (name: string, got: number[], want: number[], tol: number) =>
    rows.push({ name, ok: got.every((g, i) => Math.abs(g - want[i]) <= tol), got: got.map((g) => g.toFixed(4)).join(", "), want: want.join(", ") });

  // Ottosson's table of XYZ (D65) to OKLab pairs, given to 3 decimals.
  const xyzPairs: [Rgb, number[]][] = [
    [[0.95, 1.0, 1.089], [1.0, 0.0, 0.0]],
    [[1, 0, 0], [0.45, 1.236, -0.019]],
    [[0, 1, 0], [0.922, -0.671, 0.263]],
    [[0, 0, 1], [0.153, -1.415, -0.449]],
  ];
  for (const [xyz, lab] of xyzPairs) {
    const o = linearSrgbToOklab(mul(XYZ_TO_SRGB, xyz));
    near(`OKLab reference: XYZ ${xyz.join(" ")}`, [o.l, o.a, o.b], lab, 0.002);
  }
  // DTCG Color Module 2025.10 examples 10 and 11: #ff00ff.
  const m = srgbToOklch(parseHex("#ff00ff")!);
  const mlab = linearSrgbToOklab((parseHex("#ff00ff") as Rgb).map(toLinear) as Rgb);
  near("#ff00ff to OKLab (DTCG example 10)", [mlab.l, mlab.a, mlab.b], [0.701, 0.2746, -0.169], 0.0015);
  near("#ff00ff to OKLCH (DTCG example 11)", [m.l, m.c, m.h], [0.7016, 0.3225, 328.363], 0.002);
  // CSS Color 4 sample: sRGB red is oklch(0.62796 0.25768 29.23389).
  const r = srgbToOklch([1, 0, 0]);
  near("#ff0000 to OKLCH (CSS Color 4)", [r.l, r.c, r.h], [0.62796, 0.25768, 29.23389], 0.001);
  // Round trips.
  for (const hex of ["#000000", "#ffffff", "#2f5bff", "#6fcf9f", "#808080"]) {
    const back = toHex(oklchToSrgb(hexToOklch(hex)!));
    rows.push({ name: `round trip ${hex}`, ok: back === hex, got: back, want: hex });
  }
  // White in OKLab is L 1, a 0, b 0.
  const w = srgbToOklch([1, 1, 1]);
  near("white is L 1, C 0", [w.l, w.c], [1, 0], 1e-4);
  // P3 primaries: sRGB red sits inside P3; P3 red does not fit sRGB.
  const p3red = { l: 0.6486, c: 0.2995, h: 28.96 };
  rows.push({ name: "sRGB red is inside P3", ok: inGamut(r, "p3"), got: String(inGamut(r, "p3")), want: "true" });
  rows.push({ name: "P3 red is outside sRGB", ok: !inGamut(p3red, "srgb") && inGamut(mapToGamut(p3red, "p3"), "p3"), got: String(inGamut(p3red, "srgb")), want: "false" });
  // Gamut mapping keeps L and h, lands on the boundary.
  const mapped = mapToGamut({ l: 0.7, c: 0.35, h: 150 }, "srgb");
  rows.push({
    name: "gamut map keeps L and h, ends in sRGB",
    ok: mapped.l === 0.7 && mapped.h === 150 && inGamut(mapped, "srgb") && !inGamut({ ...mapped, c: mapped.c + 0.001 }, "srgb"),
    got: cssOklch(mapped),
    want: "oklch(0.7 <boundary> 150)",
  });
  // WCAG: black on white is 21:1; #777 on white is just under 4.5:1.
  near("contrast #000 on #fff", [contrastRatio("#000000", "#ffffff")], [21], 1e-9);
  near("contrast #777777 on #fff (fails AA)", [contrastRatio("#777777", "#ffffff")], [4.478], 0.001);
  rows.push({ name: "4.48 is not AA", ok: verdict(contrastRatio("#777777", "#ffffff")).label === "AA large", got: verdict(contrastRatio("#777777", "#ffffff")).label, want: "AA large" });
  return rows;
}
