/*
 * Optical glass · optics and contrast · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Pure functions, no DOM except `glassSupport` and `displacementMap`.
 *
 * Refraction (Snell's law, vector form): a ray from the viewer, I = (0, 0, -1),
 * meets the glass surface with normal N and bends by eta = 1 / n. The lateral
 * part of the refracted ray, carried through `thickness` pixels of glass,
 * says where on the backdrop that point of the glass looks. The surface is
 * flat except for the bezel, whose height follows a profile curve, so N only
 * tilts there: that is why light bends at the edge of real glass.
 *
 * Contrast (WCAG 2 relative luminance and contrast ratio): the substrate is
 * a tint layer of opacity a over an unknown backdrop B. Compositing happens in
 * sRGB-encoded values, channel by channel: C = a·T + (1 − a)·B. Luminance is
 * increasing in every channel, so whatever B is, the luminance of C lies
 * between the cases B = black and B = white. Blur, saturation and refraction
 * only rearrange or clamp backdrop colours, so the bound still holds. The
 * smallest a for which both ends of that range clear the target ratio
 * against the ink is the floor; the component never paints less.
 */

export type Profile = "convex" | "squircle" | "chamfer";
export type Tier = "refract" | "frost" | "solid";
export type Rgb = [number, number, number];

/** Slope of the unit bezel profile h(t), t = 0 at the outer edge, 1 where the face turns flat. */
export function profileSlope(profile: Profile, t: number): number {
  const u = 1 - Math.min(1, Math.max(0.004, t));
  if (profile === "chamfer") return 1;
  if (profile === "squircle") return (u * u * u) / Math.pow(1 - u * u * u * u, 0.75);
  return u / Math.sqrt(1 - u * u); // convex: a quarter circle
}

/** Lateral offset (px) of the refracted ray, for slope s = dh/ds, through `thickness` px of glass of index n. */
export function refractOffset(s: number, n: number, thickness: number): number {
  // Normal tilted by the slope: N = (s, 0, 1) / |..|. Incident I = (0, 0, -1).
  const len = Math.hypot(s, 1);
  const nx = s / len;
  const nz = 1 / len;
  const eta = 1 / Math.max(1, n);
  const cosi = nz;
  const k = 1 - eta * eta * (1 - cosi * cosi);
  const f = eta * cosi - Math.sqrt(Math.max(0, k));
  const rx = f * nx; // negative: the ray turns inward
  const rz = -eta + f * nz;
  return (thickness * -rx) / Math.max(0.05, -rz);
}

export type MapSpec = { width: number; height: number; radius: number; bezel: number; thickness: number; refraction: number; profile: Profile };

/**
 * Draws the displacement map for an SVG feDisplacementMap: red and green
 * carry the x and y offset, 128 is "no shift". Blue carries how far into the
 * bezel a pixel lies (255 at the outer edge, 0 on the flat face); the filter
 * uses it to soften only the curved edge, where dispersion spreads the image.
 * Returns a data: URL and the filter `scale` that decodes it. Only the bezel
 * ring is computed; the face is neutral. Coordinates are CSS pixels, matching
 * the filter's user space.
 */
export function displacementMap(spec: MapSpec): { href: string; scale: number } | null {
  const w = Math.max(1, Math.round(spec.width));
  const h = Math.max(1, Math.round(spec.height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const bezel = Math.max(1, Math.min(spec.bezel, w / 2, h / 2));
  const steps = 128;
  const lut = new Float32Array(steps + 1);
  let max = 0;
  for (let i = 0; i <= steps; i++) {
    const s = (spec.thickness / bezel) * profileSlope(spec.profile, i / steps);
    lut[i] = refractOffset(s, spec.refraction, spec.thickness);
    max = Math.max(max, lut[i]);
  }
  const scale = Math.max(1, max * 2.04);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    d[i] = 128;
    d[i + 1] = 128;
    d[i + 2] = 0;
    d[i + 3] = 255;
  }
  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(spec.radius, hw, hh);
  for (let y = 0; y < h; y++) {
    const py = y + 0.5 - hh;
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw;
      // Rounded-rectangle distance and its outward gradient.
      const qx = Math.abs(px) - (hw - r);
      const qy = Math.abs(py) - (hh - r);
      let dist: number;
      let gx: number;
      let gy: number;
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy);
        dist = l - r;
        gx = (qx / l) * Math.sign(px);
        gy = (qy / l) * Math.sign(py);
      } else if (qx > qy) {
        dist = qx - r;
        gx = Math.sign(px);
        gy = 0;
      } else {
        dist = qy - r;
        gx = 0;
        gy = Math.sign(py);
      }
      const inward = -dist;
      if (inward < 0 || inward > bezel) continue;
      // Never sample past the far side of the glass: on a short or narrow
      // piece a steep bezel would otherwise reach outside the backdrop and
      // read undefined pixels. The extent is measured along the gradient,
      // and 1.5 leaves room for the widest dispersion channel.
      const extent = gx !== 0 && gy !== 0 ? Math.min(w, h) : gx !== 0 ? w : h;
      const room = Math.max(0, extent - inward - 2) / 1.5;
      const m = Math.min(lut[Math.round((inward / bezel) * steps)], room);
      const o = (y * w + x) * 4;
      // Sample from further in: offset points against the outward gradient.
      d[o] = Math.round(255 * (0.5 - (gx * m) / scale));
      d[o + 1] = Math.round(255 * (0.5 - (gy * m) / scale));
      d[o + 2] = Math.round(255 * Math.pow(1 - inward / bezel, 0.7));
    }
  }
  ctx.putImageData(img, 0, 0);
  return { href: canvas.toDataURL("image/png"), scale };
}

/* ---------- contrast ---------- */

export function parseHex(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const s = m[1].length === 3 ? m[1].replace(/./g, (c) => c + c) : m[1];
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as Rgb;
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
export const luminance = (c: Rgb) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Worst contrast between `ink` and tint T at opacity a, over any backdrop. */
export function worstContrast(tint: Rgb, ink: Rgb, a: number): number {
  const over = (b: number) => tint.map((t) => a * t + (1 - a) * b) as Rgb;
  const lo = luminance(over(0));
  const hi = luminance(over(1));
  const li = luminance(ink);
  if (li >= lo && li <= hi) return 1;
  return li > hi ? ratio(li, hi) : ratio(li, lo);
}

/** Smallest tint opacity that keeps `target` contrast whatever is behind; null when even an opaque tint fails. */
export function substrateFloor(tint: Rgb, ink: Rgb, target: number): number | null {
  if (worstContrast(tint, ink, 1) < target) return null;
  if (worstContrast(tint, ink, 0) >= target) return 0;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (worstContrast(tint, ink, mid) >= target) hi = mid;
    else lo = mid;
  }
  // Browsers store alpha in 1/255 steps: round up, plus one step of margin.
  return Math.min(1, (Math.ceil(hi * 255) + 1) / 255);
}

export const LIGHT_INK = "#f4f2ee";
export const DARK_INK = "#111215";

const toHex = (c: Rgb) => "#" + c.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");

/**
 * The tint, ink and opacity the surface will paint. A requested ink that
 * cannot reach the target is replaced by the better of a light and a dark
 * ink; a mid-grey tint that neither can clear is darkened until one can.
 * `holdsText` false (an empty glass object) drops the floor to zero.
 */
export function resolveSubstrate(tintHex: string, inkHex: string | undefined, target: number, opacity: number, holdsText: boolean) {
  let tint = parseHex(tintHex) ?? (parseHex("#101215") as Rgb);
  const asked = inkHex ? parseHex(inkHex) : null;
  for (let k = 1; k > 0; k -= 0.05) {
    const t = tint.map((v) => v * k) as Rgb;
    const options: [string, number | null][] = [LIGHT_INK, DARK_INK].map((c) => [c, substrateFloor(t, parseHex(c) as Rgb, target)]);
    const own = asked ? substrateFloor(t, asked, target) : null;
    const pick = own !== null && inkHex ? ([inkHex, own] as const) : options.filter((o) => o[1] !== null).sort((a, b) => (a[1] as number) - (b[1] as number))[0];
    if (!pick) continue;
    tint = t;
    const floor = holdsText ? (pick[1] as number) : 0;
    return { tint: toHex(tint), ink: pick[0], floor, opacity: Math.min(1, Math.max(opacity, floor)), adjusted: Boolean(inkHex) && pick[0] !== inkHex, darkened: k < 1 };
  }
  return { tint: "#000000", ink: LIGHT_INK, floor: 1, opacity: 1, adjusted: true, darkened: true };
}

/* ---------- tiers ---------- */

export type Support = { refract: boolean; frost: boolean; forcedSolid: string | null; engine: string };

/**
 * What this browser can honestly draw. A page cannot read back the pixels a
 * backdrop filter produced, so there is no direct test for SVG filter
 * references in backdrop-filter. Refract is offered where the engine is Blink
 * (navigator.userAgentData is a Blink API, so this is a feature test, not a
 * user-agent string match; secure contexts only) and CSS accepts the syntax.
 * Firefox and WebKit parse that syntax but do not draw it.
 */
export function glassSupport(): Support {
  const mq = (q: string) => window.matchMedia(q).matches;
  const forcedSolid = mq("(forced-colors: active)")
    ? "forced colours"
    : mq("(prefers-reduced-transparency: reduce)")
      ? "reduced transparency"
      : mq("(prefers-contrast: more)")
        ? "more contrast"
        : null;
  const frost = CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)");
  const blink = "userAgentData" in navigator;
  const refract = frost && blink && CSS.supports("backdrop-filter", "url(#a)");
  const engine = blink ? "Blink" : CSS.supports("-moz-appearance", "none") ? "Gecko" : CSS.supports("-webkit-backdrop-filter", "none") ? "WebKit" : "this engine";
  return { refract, frost, forcedSolid, engine };
}

export function resolveTier(requested: "auto" | Tier, sup: Support): Tier {
  if (sup.forcedSolid || requested === "solid") return "solid";
  if (requested !== "frost" && sup.refract) return "refract";
  return sup.frost ? "frost" : "solid";
}
