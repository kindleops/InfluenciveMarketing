/*
 * Optical glass playground renderer: raw WebGL 1, one full-screen triangle,
 * the typographic plate as a texture. Not shipped.
 *
 * Provenance of the techniques (all written here from the published maths):
 * - Refraction: Snell's law in vector form (GLSL's built-in refract), one
 *   ray per wavelength, seven from red to violet, each with its own index
 *   and a smooth share of red, green and blue, so dispersion is a spectrum
 *   rather than three hard copies.
 * - Surface: a rounded-rectangle signed distance field; inside the bezel the
 *   height follows a profile curve, and its slope tilts the normal.
 * - Reflection: Schlick's approximation of the Fresnel term (1994) over a
 *   studio environment: a key softbox on the light's side and a weaker fill
 *   opposite, so the curved glass carries the rounded window reflections of
 *   product photography; Blinn-Phong specular (1977).
 * - Frost: a twelve-tap disc on Vogel's golden-angle spiral (1979).
 * - Glass tint: Beer-Lambert absorption along the path through the glass.
 * - Cast light: the glass's shadow on the plate loses light under the bezel,
 *   because rays there are bent inward, and gains it in a line just inside,
 *   where they gather (an approximation of the caustic, not traced).
 */

export type Shape = "lens" | "pill" | "slab";
export type Profile = "convex" | "squircle" | "chamfer";

export type Scene = {
  x: number; // CSS px
  y: number;
  shape: Shape;
  size: number;
  bezel: number;
  thick: number;
  ior: number;
  disp: number;
  frost: number;
  light: number; // degrees clockwise from the top
  spec: number;
  profile: Profile;
  tone: "paper" | "obsidian";
};

export function halfSize(shape: Shape, size: number): [number, number, number] {
  const s = size / 2;
  if (shape === "pill") return [s * 1.7, s * 0.62, s * 0.62];
  if (shape === "slab") return [s * 1.45, s * 0.95, Math.max(4, s * 0.06)];
  return [s, s, s];
}

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = `precision highp float;
uniform sampler2D u_tex;
uniform vec2 u_res;
uniform vec2 u_center;
uniform vec2 u_half;
uniform float u_radius;
uniform float u_bezel;
uniform float u_thick;
uniform float u_ior;
uniform float u_disp;
uniform float u_frost;
uniform float u_spec;
uniform float u_profile;
uniform float u_tone;
uniform float u_dpr;
uniform vec2 u_light;

float sdBox(vec2 p, vec2 b, float r, out vec2 g) {
  vec2 q = abs(p) - (b - r);
  vec2 sg = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  if (q.x > 0.0 && q.y > 0.0) {
    float l = length(q);
    g = q / l * sg;
    return l - r;
  }
  if (q.x > q.y) { g = vec2(sg.x, 0.0); return q.x - r; }
  g = vec2(0.0, sg.y);
  return q.y - r;
}

float slope(float t) {
  float u = 1.0 - clamp(t, 0.004, 1.0);
  if (u_profile > 1.5) return 1.0;
  if (u_profile > 0.5) return u * u * u / pow(max(1e-4, 1.0 - u * u * u * u), 0.75);
  return u / sqrt(max(1e-4, 1.0 - u * u));
}

// Share of red, green and blue for a wavelength t, 0 at the red end and 1 at violet.
vec3 spectrum(float t) {
  vec3 d = (vec3(t) - vec3(0.08, 0.5, 0.92)) / vec3(0.22, 0.2, 0.22);
  return exp(-d * d);
}

vec3 tap(vec2 q) { return texture2D(u_tex, q / u_res).rgb; }

vec3 frosted(vec2 q) {
  if (u_frost < 0.5) return tap(q);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 12; i++) {
    float fi = float(i) + 0.5;
    float a = fi * 2.39996;
    acc += tap(q + vec2(cos(a), sin(a)) * sqrt(fi / 12.0) * u_frost);
  }
  return acc / 12.0;
}

// Light reaching the plate at q, given the glass above it.
vec3 castLight(vec2 q) {
  vec2 sc = u_center - u_light * (u_thick * 1.2 + 12.0 * u_dpr);
  vec2 g;
  float ds = sdBox(q - sc, u_half, u_radius, g);
  float s = -ds;
  float soft = 4.0 * u_dpr + u_thick * 0.25;
  float inside = smoothstep(soft, -soft, ds);
  float bz = max(1.0, min(u_bezel, min(u_half.x, u_half.y)));
  float band = clamp(s / bz, 0.0, 1.0);
  float lost = inside * (1.0 - smoothstep(0.0, 0.85, band)) * 0.34;
  float w = bz * 0.14 + soft * 0.5;
  vec3 at = vec3(s) + vec3(-1.0, 0.0, 1.0) * u_disp * bz * 2.0;
  vec3 z = (at - bz * 0.9) / w;
  vec3 gather = exp(-z * z) * (u_tone > 0.5 ? 0.55 : 0.4);
  float contact = 1.0 - 0.12 * exp(-max(ds, 0.0) / (36.0 * u_dpr)) * (1.0 - inside);
  return vec3(contact - lost) + gather;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec3 warm = vec3(1.0, 0.97, 0.9);
  vec3 plate = tap(p);
  vec3 lit = castLight(p);
  vec3 outside = plate * min(lit, vec3(1.0)) + max(lit - 1.0, 0.0) * warm;

  vec2 g;
  float d = sdBox(p - u_center, u_half, u_radius, g);
  float cover = smoothstep(0.8 * u_dpr, -0.8 * u_dpr, d);
  if (cover <= 0.0) { gl_FragColor = vec4(outside, 1.0); return; }

  float bz = max(1.0, min(u_bezel, min(u_half.x, u_half.y)));
  float t = clamp(-d / bz, 0.0, 1.0);
  float sl = t < 1.0 ? (u_thick / bz) * slope(t) : 0.0;
  vec3 N = normalize(vec3(g * sl, 1.0));
  vec3 I = vec3(0.0, 0.0, -1.0);

  // Seven wavelengths, red end to violet end; each channel's weights sum to 1.
  vec3 col = vec3(0.0);
  vec3 path = vec3(0.0);
  for (int c = 0; c < 7; c++) {
    float t = float(c) / 6.0;
    float n = u_ior + (t - 0.5) * 2.0 * u_disp;
    vec3 w = spectrum(t);
    vec3 r = refract(I, N, 1.0 / max(1.0, n));
    vec2 q = p + r.xy / max(0.05, -r.z) * u_thick;
    vec3 lq = castLight(q);
    vec3 seen = frosted(q) * min(lq, vec3(1.0)) + max(lq - 1.0, 0.0) * warm;
    col += seen * w;
    path += w * u_thick / max(0.05, -r.z);
  }
  // Normalise by the summed weights of each channel.
  vec3 wsum = vec3(0.0);
  for (int c = 0; c < 7; c++) {
    float t = float(c) / 6.0;
    wsum += spectrum(t);
  }
  col /= wsum;
  path /= wsum;
  // Soda-lime glass absorbs a little red and blue: its thick edges look green.
  col *= exp(-path / u_dpr * vec3(0.0016, 0.0007, 0.0012));

  vec3 L = normalize(vec3(u_light, 0.85));
  float f0 = pow((u_ior - 1.0) / (u_ior + 1.0), 2.0);
  float fres = f0 + (1.0 - f0) * pow(1.0 - N.z, 5.0);
  vec3 R = reflect(I, N);
  // The studio, projected onto a plane above the glass: a key softbox towards the light, a fill opposite.
  vec2 a = R.xy / max(R.z, 0.08);
  vec2 ax = normalize(u_light + vec2(1e-4));
  vec2 ay = vec2(-ax.y, ax.x);
  vec2 k = a - ax * 1.15;
  float key = smoothstep(0.36, 0.22, abs(dot(k, ax))) * smoothstep(0.78, 0.58, abs(dot(k, ay)));
  vec2 f = a + ax * 1.5;
  float fill = smoothstep(0.5, 0.3, abs(dot(f, ax))) * smoothstep(0.9, 0.6, abs(dot(f, ay)));
  float facing = max(dot(normalize(R), L), 0.0);
  vec3 base = vec3(u_tone > 0.5 ? 0.02 : 0.12);
  vec3 env = base + warm * (key * 1.1 + fill * 0.32) + vec3(pow(facing, 6.0) * 0.25);
  col = mix(col, env, clamp(fres, 0.0, 1.0));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float nh = max(dot(N, H), 0.0);
  col += warm * u_spec * (pow(nh, 120.0) * 1.2 + pow(nh, 14.0) * 0.06);

  gl_FragColor = vec4(mix(outside, col, cover), 1.0);
}`;

export type GlassRenderer = {
  setPlate: (source: HTMLCanvasElement) => void;
  render: (scene: Scene, dpr: number) => void;
  dispose: () => void;
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "compile");
  return sh;
}

/** Null when WebGL is unavailable or the shader cannot compile: the caller keeps its poster. */
export function createGlassRenderer(canvas: HTMLCanvasElement, onLost: () => void): GlassRenderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const g = gl;
  let prog: WebGLProgram;
  try {
    const p = g.createProgram();
    if (!p) return null;
    g.attachShader(p, compile(g, g.VERTEX_SHADER, VERT));
    g.attachShader(p, compile(g, g.FRAGMENT_SHADER, FRAG));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    prog = p;
  } catch {
    return null;
  }
  g.useProgram(prog);
  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const loc = g.getAttribLocation(prog, "p");
  g.enableVertexAttribArray(loc);
  g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  const tex = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, tex);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
  const u = (n: string) => g.getUniformLocation(prog, n);
  const U = {
    res: u("u_res"),
    center: u("u_center"),
    half: u("u_half"),
    radius: u("u_radius"),
    bezel: u("u_bezel"),
    thick: u("u_thick"),
    ior: u("u_ior"),
    disp: u("u_disp"),
    frost: u("u_frost"),
    spec: u("u_spec"),
    profile: u("u_profile"),
    tone: u("u_tone"),
    dpr: u("u_dpr"),
    light: u("u_light"),
  };
  g.uniform1i(u("u_tex"), 0);
  let alive = true;
  const lost = (e: Event) => {
    e.preventDefault();
    alive = false;
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  return {
    setPlate(source) {
      if (!alive) return;
      canvas.width = source.width;
      canvas.height = source.height;
      g.viewport(0, 0, canvas.width, canvas.height);
      g.bindTexture(g.TEXTURE_2D, tex);
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, source);
    },
    render(sc, dpr) {
      if (!alive) return;
      const [hx, hy, r] = halfSize(sc.shape, sc.size);
      const a = (sc.light * Math.PI) / 180;
      g.uniform2f(U.res, canvas.width, canvas.height);
      g.uniform2f(U.center, sc.x * dpr, sc.y * dpr);
      g.uniform2f(U.half, hx * dpr, hy * dpr);
      g.uniform1f(U.radius, r * dpr);
      g.uniform1f(U.bezel, sc.bezel * dpr);
      g.uniform1f(U.thick, sc.thick * dpr);
      g.uniform1f(U.ior, sc.ior);
      g.uniform1f(U.disp, sc.disp);
      g.uniform1f(U.frost, sc.frost * dpr);
      g.uniform1f(U.spec, sc.spec);
      g.uniform1f(U.profile, sc.profile === "chamfer" ? 2 : sc.profile === "squircle" ? 1 : 0);
      g.uniform1f(U.tone, sc.tone === "obsidian" ? 1 : 0);
      g.uniform1f(U.dpr, dpr);
      g.uniform2f(U.light, Math.sin(a), -Math.cos(a));
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
    dispose() {
      alive = false;
      canvas.removeEventListener("webglcontextlost", lost);
      g.deleteTexture(tex);
      g.deleteBuffer(buf);
      g.deleteProgram(prog);
    },
  };
}
