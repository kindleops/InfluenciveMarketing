/*
 * The gradient canvas's shader (./Gradient.tsx): a soft, slowly flowing
 * field of colour with a fine film grain, and, where a glass pane floats on
 * it, the pane itself: a smoked body that keeps the field's hue at a low,
 * readable lightness, and a rim that bends the field (Snell's law over a
 * rounded bevel) and lets it through at full colour.
 *
 * The field is six colours in OKLab (so warm into cool passes through soft
 * mauve, never grey): a deep base and five soft spots, each drifting on its
 * own slow orbit (21–39s), the whole plane gently warped like a liquid. A
 * seed mirrors the layout and offsets every orbit, so no two canvases are
 * the same and all of them belong together. `spot` below is mirrored in
 * Gradient.tsx for the CSS-only frame; keep the two in step.
 */

export const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const FRAG = `
precision highp float;

uniform vec2 uRes;      // canvas size, device px
uniform float uScale;   // device px per css px
uniform float uTime;    // seconds
uniform float uSeed;    // 0..1
uniform float uFlip;    // 1: the layout turned upside down (warm light on top)
uniform vec4 uPane;     // css px: x, y, w, h from the top left; w <= 0: no pane
uniform float uRadius;  // the pane's corner radius, css px
uniform float uBevel;   // the rim's width, css px
uniform float uDisp;    // how far the rim bends the field, css px
uniform float uCap;     // the body's lightness ceiling (OKLab L)
uniform float uDots;    // 0..1: the dot matrix's strength
uniform vec3 uLab[6];   // the palette in OKLab: base, then the five spots

const float TAU = 6.2831853;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 labToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

// Spot i's centre at time t, in the canvas's 0..1 space (y down).
vec2 spot(float i, float t) {
  vec2 base;
  vec2 amp;
  vec2 per;
  if (i < 0.5) { base = vec2(0.16, 0.30); amp = vec2(0.10, 0.08); per = vec2(31.0, 37.0); }
  else if (i < 1.5) { base = vec2(0.52, 0.06); amp = vec2(0.12, 0.06); per = vec2(23.0, 29.0); }
  else if (i < 2.5) { base = vec2(0.80, 0.74); amp = vec2(0.09, 0.10); per = vec2(27.0, 33.0); }
  else if (i < 3.5) { base = vec2(0.58, 0.98); amp = vec2(0.12, 0.05); per = vec2(21.0, 26.0); }
  else { base = vec2(0.90, 0.18); amp = vec2(0.06, 0.09); per = vec2(25.0, 39.0); }
  float ph = uSeed * TAU * 7.0 + i * 1.7;
  vec2 p = base + amp * vec2(sin(t * TAU / per.x + ph), cos(t * TAU / per.y + ph * 1.3));
  if (uSeed >= 0.5) p.x = 1.0 - p.x;
  if (uFlip > 0.5) p.y = 1.0 - p.y;
  return p;
}

float sigma(float i) {
  if (i < 0.5) return 0.32;
  if (i < 1.5) return 0.22;
  if (i < 2.5) return 0.33;
  if (i < 3.5) return 0.20;
  return 0.19;
}

float strength(float i) {
  if (i < 0.5) return 1.0;
  if (i < 1.5) return 0.7;
  if (i < 2.5) return 1.0;
  if (i < 3.5) return 0.9;
  return 0.65;
}

// The field, in OKLab, at css-px position p.
vec3 field(vec2 p) {
  vec2 size = uRes / uScale;
  vec2 uv = p / size;
  float a = size.x / size.y;
  vec2 k = vec2(sqrt(a), 1.0 / sqrt(a));
  float t = uTime;
  float ph = uSeed * TAU;
  uv += 0.045 * vec2(sin(uv.y * 3.3 + t * 0.23 + ph), sin(uv.x * 2.9 - t * 0.19 + ph * 1.7));
  uv += 0.022 * vec2(sin(uv.y * 6.1 - t * 0.31 + ph * 2.3), sin(uv.x * 5.3 + t * 0.27 + ph * 0.6));
  // Weighted in OKLab, with the chroma averaged on its own so warm into
  // cool passes through rose and mauve instead of grey.
  vec3 acc = uLab[0] * 0.3;
  float chroma = length(uLab[0].yz) * 0.3;
  float sum = 0.3;
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    vec2 d = (uv - spot(fi, t)) * k;
    float s = sigma(fi);
    float w = strength(fi) * exp(-dot(d, d) / (2.0 * s * s));
    w *= w;
    acc += uLab[i + 1] * w;
    chroma += length(uLab[i + 1].yz) * w;
    sum += w;
  }
  acc /= sum;
  chroma /= sum;
  float c = length(acc.yz);
  if (c > 1e-4) acc.yz *= mix(1.0, chroma / c, 0.85);
  return acc;
}

// Smoked glass: the lightness eased under a ceiling, the hue kept at
// the given share of its strength.
vec3 smoke(vec3 lab, float cap, float tint) {
  float l = max(lab.x, 1e-4);
  float nl = cap * (1.0 - exp(-l / cap));
  float c = pow(nl / l, 0.25) * tint;
  return vec3(nl, lab.y * c, lab.z * c);
}

// A squircle bevel's slope, refracted (n = 1.5): 1 at the rim, 0 on the flat.
float bend(float t) {
  float u = 1.0 - clamp(t, 0.0, 1.0);
  float den = pow(max(1.0 - pow(u, 4.0), 1e-6), 0.75);
  float slope = min(pow(u, 3.0) / den, 8.0);
  float ti = atan(slope);
  float st = sin(ti) / 1.5;
  return min(1.0, sin(ti - asin(st)) * 1.6);
}

// What the canvas shows at p: the field and, over it, the dot matrix, a
// sparse grid lit here and there by a slow swell. The rim bends this, so
// the dots curve at the glass's edge.
vec3 scene(vec2 p) {
  vec3 c = toSrgb(labToLinear(field(p)));
  if (uDots > 0.0) {
    vec2 cell = floor(p / 13.0);
    vec2 f = p - (cell + 0.5) * 13.0;
    float d = 1.0 - smoothstep(0.55, 1.35, length(f));
    float swell = sin(cell.x * 0.37 + uTime * 0.21 + uSeed * 9.0) * sin(cell.y * 0.29 - uTime * 0.17 + uSeed * 4.0);
    float lit = 0.22 + 0.78 * smoothstep(0.35, 0.95, swell);
    c = mix(c, vec3(1.0), d * lit * uDots * 0.3);
  }
  return c;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = vec2(frag.x, uRes.y - frag.y) / uScale;
  float grain = hash(frag) - 0.5;

  vec3 open = scene(p);
  open += grain * 0.05;

  vec3 col = open;
  if (uPane.z > 0.0) {
    vec2 half_ = uPane.zw * 0.5;
    vec2 local = p - (uPane.xy + half_);
    float r = min(uRadius, min(half_.x, half_.y));
    vec2 q = abs(local) - half_ + r;
    float outer = length(max(q, 0.0));
    float sd = min(max(q.x, q.y), 0.0) + outer - r;
    float cover = clamp(0.5 - sd * uScale, 0.0, 1.0);
    if (cover > 0.0) {
      float depth = max(-sd, 0.0);
      vec2 n = vec2(0.0);
      if (q.x > 0.0 && q.y > 0.0) n = q / max(outer, 1e-4);
      else if (q.x > q.y) n = vec2(1.0, 0.0);
      else n = vec2(0.0, 1.0);
      n *= sign(local + 1e-4);
      float t = depth / uBevel;
      float m = bend(t);
      vec3 body = toSrgb(labToLinear(smoke(field(p), uCap, 0.5)));
      vec3 glass = body;
      float rim = 1.0 - smoothstep(0.0, 1.0, t);
      if (rim > 0.0) {
        vec2 d = n * m * uDisp;
        vec3 r1 = scene(p + d);
        vec3 r2 = scene(p + d * 1.08);
        vec3 r3 = scene(p + d * 1.16);
        vec3 bent = vec3(r1.r, r2.g, r3.b);
        bent += (hash(floor((p + d) * uScale)) - 0.5) * 0.05;
        // Light caught at the very lip.
        bent += vec3(pow(1.0 - clamp(t, 0.0, 1.0), 6.0) * 0.18);
        glass = mix(body, bent, rim * rim * (3.0 - 2.0 * rim));
      }
      glass += grain * 0.012;
      col = mix(open, glass, cover);
    }
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Spot centres for the CSS-only frame: the same orbits as `spot` in FRAG. */
const BASES: [number, number, number, number, number, number][] = [
  // base x, base y, amp x, amp y, period x, period y
  [0.16, 0.3, 0.1, 0.08, 31, 37],
  [0.52, 0.06, 0.12, 0.06, 23, 29],
  [0.8, 0.74, 0.09, 0.1, 27, 33],
  [0.58, 0.98, 0.12, 0.05, 21, 26],
  [0.9, 0.18, 0.06, 0.09, 25, 39],
];
export const SIGMAS = [0.32, 0.22, 0.33, 0.2, 0.19];
export const STRENGTHS = [1, 0.7, 1, 0.9, 0.65];

export function spotAt(i: number, t: number, seed: number, flip = false): [number, number] {
  const [bx, by, ax, ay, px, py] = BASES[i];
  const TAU = Math.PI * 2;
  const ph = seed * TAU * 7 + i * 1.7;
  let x = bx + ax * Math.sin((t * TAU) / px + ph);
  let y = by + ay * Math.cos((t * TAU) / py + ph * 1.3);
  if (seed >= 0.5) x = 1 - x;
  if (flip) y = 1 - y;
  return [x, y];
}

/** sRGB 0–255 to OKLab. */
export function toLab([r, g, b]: number[]): [number, number, number] {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const R = lin(r);
  const G = lin(g);
  const B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** A stable 0..1 seed from a string. */
export function seedOf(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10007) / 10007;
}
