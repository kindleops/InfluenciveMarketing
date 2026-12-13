/* MIT licence · Copyright (c) 2026 Ascervon
   Halvarre kit (fictional brand · example by Ascervon Labs): colour maths.

   Provenance: sRGB transfer functions and relative luminance from IEC 61966-2-1
   as used by WCAG 2 (contrast ratio = (L1 + 0.05) / (L2 + 0.05)); OKLab from
   Björn Ottosson's published OKLab definition (2020); colour-vision
   simulation uses the full-severity matrices of Machado, Oliveira and
   Fernandes (2009), applied in linear RGB. Written from those definitions. */

export type Rgb = [number, number, number];

export const HEX = /^#?([0-9a-f]{6})$/i;

export function normHex(input: string, fallback: string): string {
  const m = HEX.exec(input.trim());
  return m ? `#${m[1].toLowerCase()}` : fallback;
}

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((c) => Math.round(clamp01(c) * 255).toString(16).padStart(2, "0")).join("")}`;
}

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export type Oklch = { l: number; c: number; h: number };

function linToOklab([r, g, b]: Rgb): Rgb {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

function oklabToLin([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

export function hexToOklab(hex: string): Rgb {
  return linToOklab(hexToRgb(hex).map(toLin) as Rgb);
}

export function hexToOklch(hex: string): Oklch {
  const [l, a, b] = hexToOklab(hex);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return { l, c: Math.hypot(a, b), h: h < 0 ? h + 360 : h };
}

/** OKLCH to hex; reduces chroma until the colour sits inside sRGB. */
export function oklchToHex({ l, c, h }: Oklch): string {
  let chroma = c;
  for (let i = 0; i < 40; i++) {
    const rad = (h * Math.PI) / 180;
    const lin = oklabToLin([l, chroma * Math.cos(rad), chroma * Math.sin(rad)]);
    if (lin.every((v) => v >= -0.0005 && v <= 1.0005) || chroma < 0.001) return rgbToHex(lin.map((v) => toGam(clamp01(v))) as Rgb);
    chroma *= 0.92;
  }
  return rgbToHex([l, l, l]);
}

/** Mix two colours in OKLab; t = share of b. */
export function mix(a: string, b: string, t: number): string {
  const A = hexToOklab(a);
  const B = hexToOklab(b);
  const lab = A.map((v, i) => v + (B[i] - v) * t) as Rgb;
  return rgbToHex(oklabToLin(lab).map((v) => toGam(clamp01(v))) as Rgb);
}

/** Moves `fg` towards `toward` in OKLab until it reaches `ratio` against `bg`. */
export function reachContrast(fg: string, bg: string, ratio: number, toward: string): string {
  if (contrast(fg, bg) >= ratio) return fg;
  for (let t = 0.04; t <= 1.0001; t += 0.04) {
    const c = mix(fg, toward, t);
    if (contrast(c, bg) >= ratio) return c;
  }
  return toward;
}

export function oklchCss(hex: string): string {
  const { l, c, h } = hexToOklch(hex);
  return `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${c < 0.002 ? 0 : h.toFixed(1)})`;
}

export function rgbCss(hex: string): string {
  return hexToRgb(hex)
    .map((v) => Math.round(v * 255))
    .join(" ");
}

export type Vision = "protanopia" | "deuteranopia" | "tritanopia";

const MACHADO: Record<Vision, number[]> = {
  protanopia: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deuteranopia: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritanopia: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};

export function simulate(hex: string, vision: Vision): string {
  const [r, g, b] = hexToRgb(hex).map(toLin);
  const m = MACHADO[vision];
  const out: Rgb = [m[0] * r + m[1] * g + m[2] * b, m[3] * r + m[4] * g + m[5] * b, m[6] * r + m[7] * g + m[8] * b];
  return rgbToHex(out.map((v) => toGam(clamp01(v))) as Rgb);
}

/** Euclidean distance in OKLab (0 = identical; about 0.02 is a just-visible step). */
export function deltaOk(a: string, b: string): number {
  const A = hexToOklab(a);
  const B = hexToOklab(b);
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}
