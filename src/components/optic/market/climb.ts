/*
 * The climb between the two photographs. Both were drawn by a camera at a
 * known place over a round Earth, so the way from one to the other is real:
 * at every moment each photograph is laid on the ground it shows and seen
 * again from where the camera has got to, and the lights it does not cover
 * are drawn from the same survey. At either end the picture is the
 * photograph itself, point for point.
 */

const R = 6371.0088; // km
const RAD = Math.PI / 180;

type V = [number, number, number];
/** Latitude, longitude, height in km, heading, pitch, vertical field of view. */
export type View = [lat: number, lon: number, alt: number, az: number, pitch: number, fov: number];
type Cam = { p: V; r: V; u: V; f: V; up: V; hz: V; alt: number; tan: number };
export type Stage = { aspect: number; low: View; high: View; about: [lat: number, lon: number] };
export type Climb = {
  /** Fly there from wherever the camera is; dim: with the towns out. */
  go: (to: 0 | 1, dim: boolean) => void;
  /** Be there. */
  rest: (at: 0 | 1) => void;
  end: () => void;
};

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lmix = (a: number, b: number, t: number) => Math.exp(mix(Math.log(a), Math.log(b), t));
const step = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const over = (lat: number, lon: number): V => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];

function camera([lat, lon, alt, az, pitch, fov]: View): Cam {
  const up = over(lat, lon);
  const east: V = [-Math.sin(lon * RAD), Math.cos(lon * RAD), 0];
  const hz = add(mul(east, Math.sin(az * RAD)), mul(cross(up, east), Math.cos(az * RAD)));
  const f = add(mul(hz, Math.cos(pitch * RAD)), mul(up, Math.sin(pitch * RAD)));
  const r = cross(hz, up);
  return { p: mul(up, R + alt), r, u: cross(r, f), f, up, hz, alt, tan: Math.tan((fov * RAD) / 2) };
}
/** Where a point falls in the frame, 0 to 1. */
function seen(c: Cam, q: V, aspect: number): [number, number] {
  const d = sub(q, c.p);
  const z = dot(d, c.f) * c.tan * 2;
  return [0.5 + dot(d, c.r) / z / aspect, 0.5 - dot(d, c.u) / z];
}

/** The way up. The camera backs off along one bearing, height and distance growing in step, and keeps the city where the eye expects it. */
function route({ aspect, low, high, about }: Stage) {
  const city = mul(over(...about), R);
  const from = ([lat, lon]: View) => {
    const a = about[0] * RAD, b = lat * RAD, l = (lon - about[1]) * RAD;
    return { arc: Math.acos(Math.min(1, Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(l))), bearing: Math.atan2(Math.sin(l) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(l)) };
  };
  const [a, b] = [from(low), from(high)];
  const [pa, pb] = [seen(camera(low), city, aspect), seen(camera(high), city, aspect)];
  const turn = ((b.bearing - a.bearing + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return (t: number): Cam => {
    if (t <= 0) return camera(low);
    if (t >= 1) return camera(high);
    const arc = lmix(a.arc, b.arc, t), way = a.bearing + turn * t, s = about[0] * RAD;
    const lat = Math.asin(Math.sin(s) * Math.cos(arc) + Math.cos(s) * Math.sin(arc) * Math.cos(way));
    const lon = about[1] * RAD + Math.atan2(Math.sin(way) * Math.sin(arc) * Math.cos(s), Math.cos(arc) - Math.sin(s) * Math.sin(lat));
    const fov = (Math.atan(lmix(Math.tan((low[5] * RAD) / 2), Math.tan((high[5] * RAD) / 2), t)) * 2) / RAD;
    const want = [mix(pa[0], pb[0], t), mix(pa[1], pb[1], t)];
    let az = mix(low[3], high[3], t), pitch = mix(low[4], high[4], t);
    const at = (z: number, p: number) => camera([lat / RAD, lon / RAD, lmix(low[2], high[2], t), z, p, fov]);
    for (let i = 0; i < 8; i++) {
      const q = seen(at(az, pitch), city, aspect), ex = want[0] - q[0], ey = want[1] - q[1];
      if (Math.abs(ex) + Math.abs(ey) < 1e-6) break;
      const h = 0.02, qz = seen(at(az + h, pitch), city, aspect), qp = seen(at(az, pitch + h), city, aspect);
      const [m, n, o, p] = [(qz[0] - q[0]) / h, (qp[0] - q[0]) / h, (qz[1] - q[1]) / h, (qp[1] - q[1]) / h], det = m * p - n * o;
      az += (ex * p - ey * n) / det;
      pitch += (ey * m - ex * o) / det;
    }
    return at(az, pitch);
  };
}

/* ---- Drawing -------------------------------------------------------------- */

/* What both programs know: the camera now, and the low photograph's own camera and how much of the ground it can stand for. */
const SHARED = `#version 300 es
precision highp float;
precision highp int;
const float R = 6371.0088;
struct Cam { vec3 to; mat3 m; vec2 t; vec3 up; vec3 hz; float dip; float far; };
uniform Cam now, low, high;
uniform vec4 uAmount; // the low photograph, its soft edge, the sky's change, the lights
uniform vec3 uFade; // how far off the low photograph is still clear, km, and how much that counts
vec2 look(vec3 v, Cam c) { vec3 q = v * c.m; return .5 + .5 * vec2(q.x, -q.y) / (c.t * max(q.z, 1e-5)); }
float held(vec3 v, vec3 n, float r, float mu) {
  float d = length(v), m = -dot(v, n) / d;
  if (m <= 0. || dot(v, low.m[2]) <= 0.) return 0.;
  vec2 uv = look(v, low), e = min(uv, 1. - uv);
  float soft = uAmount.y, sharp = (m / d) / (mu / r) * now.t.y / low.t.y;
  return uAmount.x * smoothstep(.12, .5, sharp) * smoothstep(-1e-3, soft, e.x) * smoothstep(-1e-3, soft, e.y) * (1. - uFade.z * smoothstep(uFade.x, uFade.y, d));
}
`;

const SCENE_V = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;

const SCENE_F = `${SHARED}
out vec4 color;
uniform sampler2D uLow, uDark, uHigh, uLights;
uniform float uDim;
uniform vec3 uAt; // the camera, from the Earth's centre
uniform float uOut; // how far outside the sphere it is, squared
uniform float uLod;
uniform float uGround; // the high photograph's share of the ground
uniform vec2 uSize;
uniform vec4 uFrame; // the photograph's own rectangle on the canvas, which may be larger or stand lower
const vec3 DARK = vec3(.0014, .0019, .0142), COLD = vec3(.0036, .0040, .0290);
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 dis(vec3 c) { return pow(c, vec3(1. / 2.2)); }
vec3 town(vec2 p, float lod) { return mix(textureLod(uLow, p, lod).rgb, textureLod(uDark, p, lod).rgb, uDim); }
vec3 toward(Cam c, float lift, float az) {
  float e = lift / c.far - c.dip;
  return cos(e) * (cos(az) * c.hz + sin(az) * c.m[0]) + sin(e) * c.up;
}
/* The sky, lift km above the edge of the land. */
vec3 above(float lift, float az) {
  vec2 a = look(toward(low, min(lift, low.far * .7), az), low), h = look(toward(high, min(lift, high.far * .5), az), high);
  return mix(town(clamp(a, .002, .998), 0.), textureLod(uHigh, clamp(h, .002, .998), 0.).rgb, uAmount.z);
}
vec3 near(float lod) {
  vec2 s = gl_FragCoord.xy / uSize, h = .5 * exp2(lod) / uSize;
  return .25 * (textureLod(uLights, s + h, lod) + textureLod(uLights, s - h, lod) + textureLod(uLights, s + vec2(h.x, -h.y), lod) + textureLod(uLights, s - vec2(h.x, -h.y), lod)).rgb;
}
void main() {
  vec3 d = normalize(now.m * vec3(((gl_FragCoord.xy - uFrame.xy) / uFrame.zw * 2. - 1.) * now.t, 1.));
  float b = dot(uAt, d), k = b * b - uOut, az = atan(dot(d, now.m[0]), dot(d, now.hz));
  vec3 c;
  if (b < 0. && k > 0.) {
    float s = uOut / (sqrt(k) - b);
    vec3 n = (uAt + d * s) / R;
    float mu = -dot(d, n), f = 1. - exp(-.065 / max(mu, .004)), f7 = pow(f, 7.);
    /* Bare ground under the air it is seen through, then the photograph from above, then the one from below. */
    c = dis(DARK * (1. - f) + lin(above(3. * uFade.z, az)) * f7 + COLD * pow(f, 1.5) * (1. - f7));
    c = mix(c, textureLod(uHigh, look(high.to + d * s, high), 0.).rgb, uGround);
    c = mix(c, town(look(low.to + d * s, low), uLod), held(low.to + d * s, n, s, mu));
  } else {
    c = above(max((asin(clamp(dot(d, now.up), -1., 1.)) + now.dip) * now.far, 3. * uFade.z), az);
  }
  if (uAmount.w > 0.) {
    vec3 l = (texelFetch(uLights, ivec2(gl_FragCoord.xy), 0).rgb * .86 + near(1.6) * .10 + near(3.) * .06 + near(4.4) * .045 + near(5.8) * .035) * uAmount.w;
    c = mix(c, dis(1. - exp(log(1. - lin(min(c, .995))) - l)), min(1., uAmount.w * 8.));
  }
  color = vec4(c, 1);
}`;

const LIGHT_V = `${SHARED}
in vec3 aFrom; // km from the city
in vec3 aLight; // how much, of what kind, a number of its own
uniform vec3 uCity;
uniform vec4 uLens; // pixels to a unit of slope, spread, streets, places over the streets
uniform float uPlaces; // places beyond them
out vec3 vCol;
out float vS;
void main() {
  vec3 v = now.to + aFrom, n = (uCity + aFrom) / R, q = v * now.m;
  float d = length(v), mu = -dot(v, n) / d;
  gl_Position = vec4(2, 2, 0, 1); gl_PointSize = 1.; vCol = vec3(0); vS = 1.;
  if (mu < .004 || q.z <= 0.) return;
  float f, wide;
  vec3 col = aLight.z < .74 ? vec3(.90, .93, 1.17) : aLight.z < .93 ? vec3(1.0, .97, 1.03) : vec3(1.10, .97, .93);
  if (aLight.y < 2.) {
    bool road = aLight.y < 1.;
    f = aLight.x * pow(uLens.x / 60., 2.) * pow(60. / d, road ? 1.1 : 1.45) * 6.6e-4 * exp(-.065 / max(mu, .02)) * uLens.z * (road ? 1. : smoothstep(8., 70., d));
    if (road) { f *= .9 * (1. - smoothstep(100., 200., length(aFrom))); col = vec3(1.75, .74, .51); }
    wide = road ? .06 : .10;
  } else {
    f = aLight.x * pow(uLens.x / 1770., 2.) * pow(4300. / d, 1.4) * .072 * exp(-.16 * max(1. / mu - .8, 0.)) * mix(uLens.w, uPlaces, smoothstep(150., 230., length(aFrom))) * smoothstep(40., 260., d);
    wide = .14;
    if (aLight.y > 2.5) { f *= 2.6; col = vec3(1.75, .74, .46); }
  }
  f *= 1. - held(low.to + aFrom, n, d, mu);
  if (f < 1e-4) return;
  gl_Position = vec4(q.xy / now.t, 0, q.z);
  /* Each stands for a few streets: close to, their light is as wide as they are. */
  vS = clamp(wide * uLens.x / d, uLens.y, uLens.y * 1.5);
  gl_PointSize = ceil(vS * 5.) + 1.;
  vCol = col * f * 1.15 / (6.2832 * vS * vS);
}`;

const LIGHT_F = `#version 300 es
precision highp float;
in vec3 vCol;
in float vS;
out vec4 color;
void main() { vec2 p = (gl_PointCoord - .5) * (ceil(vS * 5.) + 1.); color = vec4(vCol * exp(-dot(p, p) / (2. * vS * vS)), 1); }`;

/** The two boxes the sample's positions are written in: the metro's, and the country's. */
const BOXES = [
  [28.9, 32.3, -99.8, -95.7],
  [24.3, 49.6, -125, -66.7],
];

type Points = { n: number; out: Float32Array };
const read = new Map<string, Promise<Points>>();
/** Read once, however often the flight is made. */
function lights(url: string, about: [number, number]) {
  const kept = read.get(url) ?? survey(url, about);
  read.set(url, kept);
  kept.catch(() => read.delete(url));
  return kept;
}
async function survey(url: string, about: [number, number]): Promise<Points> {
  const raw = await (await fetch(url)).arrayBuffer();
  const head = new Uint16Array(raw, 0, 4), n = head[0] + head[1] + head[2] + head[3];
  const lat = new Uint16Array(raw, 8, n), lon = new Uint16Array(raw, 8 + n * 2, n), flux = new Uint8Array(raw, 8 + n * 4, n);
  const city = over(...about), out = new Float32Array(n * 6);
  for (let i = 0, kind = 0, end = head[0]; i < n; i++) {
    while (i >= end) end += head[++kind];
    const box = BOXES[kind < 2 ? 0 : 1];
    const q = mul(sub(over(mix(box[0], box[1], lat[i] / 65535), mix(box[2], box[3], lon[i] / 65535)), city), R);
    out.set([...q, 2 ** (flux[i] / 12 - 6), kind, (i * 0.618034) % 1], i * 6);
  }
  return { n, out };
}

/** Milliseconds from one end to the other. */
export const TIME = 2400;

const breath = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/** Sets the flight up over the two photographs, or returns null where it cannot be drawn. It is made while somebody scrolls, so it takes one small step to a frame. */
export async function climb(air: HTMLElement, host: HTMLElement, stage: Stage, file: string, lost: () => void): Promise<Climb | null> {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float"))) return null;
  const [low, high] = ["metro", "nation"].map((k) => air.querySelector<HTMLElement>(`[data-shot="${k}"]`)!);
  const [lit, ...shades] = low.querySelectorAll("img");
  const [far] = high.querySelectorAll("img");

  /* The browser compiles beside the page where it can; asked too early, it would hold everything up. */
  const beside = gl.getExtension("KHR_parallel_shader_compile");
  const build = (v: string, f: string) => {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ] as const) {
      const x = gl.createShader(type)!;
      gl.shaderSource(x, src);
      gl.compileShader(x);
      gl.attachShader(p, x);
    }
    gl.linkProgram(p);
    const known = new Map<string, WebGLUniformLocation | null>();
    const u = (n: string) => {
      if (!known.has(n)) known.set(n, gl.getUniformLocation(p, n));
      return known.get(n)!;
    };
    return { p, u };
  };
  const scene = build(SCENE_V, SCENE_F);
  const light = build(LIGHT_V, LIGHT_F);

  const [data] = await Promise.all([lights(file, stage.about), ...[lit, far, ...shades].map((i) => i.decode())]);
  for (const { p } of [scene, light]) {
    while (beside && !gl.getProgramParameter(p, beside.COMPLETION_STATUS_KHR)) await breath();
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "shader");
  }

  const hold = (t: WebGLTexture) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const picture = (src: TexImageSource) => {
    const t = hold(gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  /* The same photograph with every town out, for the way down. */
  const out = document.createElement("canvas");
  [out.width, out.height] = [lit.naturalWidth, lit.naturalHeight];
  const pen = out.getContext("2d")!;
  pen.drawImage(lit, 0, 0);
  pen.globalCompositeOperation = "multiply";
  const [sx, sy] = [out.width / low.offsetWidth, out.height / low.offsetHeight];
  for (const x of shades) pen.drawImage(x, x.offsetLeft * sx, x.offsetTop * sy, x.offsetWidth * sx, x.offsetHeight * sy);
  const photos: WebGLTexture[] = [];
  for (const src of [lit, out, far]) {
    await breath();
    photos.push(picture(src));
  }
  await breath();

  const points = gl.createVertexArray();
  gl.bindVertexArray(points);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data.out, gl.STATIC_DRAW);
  ["aFrom", "aLight"].forEach((n, i) => {
    const at = gl.getAttribLocation(light.p, n);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, i * 12);
  });
  const none = gl.createVertexArray();
  const glow = hold(gl.createTexture());
  const room = gl.createFramebuffer();

  const { aspect } = stage;
  const path = route(stage);
  const city = mul(over(...stage.about), R);
  const ends = [camera(stage.low), camera(stage.high)];
  const near = Math.hypot(...sub(city, ends[0].p));
  const reach = (q: Cam) => Math.hypot(...sub(city, q.p)) * q.tan;

  let t = 0;
  let raf = 0;
  /* How far the towns are out, and how far they should be. */
  let dim = 0;
  let dimmer = 0;
  const frame = { x: 0, y: 0, w: 1, h: 1 };

  /* The photograph's own rectangle, of which the screen shows a part: held to the right when wide; centred when tall, with the words' own sky above it. */
  const fit = () => {
    const k = Math.min(window.devicePixelRatio || 1, 1.5);
    const [w, h] = [Math.round(air.clientWidth * k), Math.round(air.clientHeight * k)];
    const [fw, fh] = [low.offsetWidth * k, low.offsetHeight * k];
    Object.assign(frame, { x: aspect > 1 ? w - fw : (w - fw) / 2, y: h - fh - low.offsetTop * k, w: fw, h: fh });
    if (canvas.width === w && canvas.height === h) return;
    [canvas.width, canvas.height] = [w, h];
    gl.bindTexture(gl.TEXTURE_2D, glow);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, room);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, glow, 0);
  };

  const draw = () => {
    fit();
    const c = path(t);
    const know = (p: typeof scene, from: V) => {
      gl.useProgram(p.p);
      (
        [
          ["now", c],
          ["low", ends[0]],
          ["high", ends[1]],
        ] as [string, Cam][]
      ).forEach(([n, q]) => {
        gl.uniform3fv(p.u(`${n}.to`), sub(from, q.p));
        gl.uniformMatrix3fv(p.u(`${n}.m`), false, [...q.r, ...q.u, ...q.f]);
        gl.uniform2f(p.u(`${n}.t`), q.tan * aspect, q.tan);
        gl.uniform3fv(p.u(`${n}.up`), q.up);
        gl.uniform3fv(p.u(`${n}.hz`), q.hz);
        gl.uniform1f(p.u(`${n}.dip`), Math.acos(R / (R + q.alt)));
        gl.uniform1f(p.u(`${n}.far`), Math.sqrt(q.alt * (2 * R + q.alt)));
      });
      gl.uniform3f(p.u("uFade"), near * 1.45, near * 2.5, step(0, 0.2, t));
      gl.uniform4f(p.u("uAmount"), 1 - step(0.55, 0.82, t), 1e-4 + 0.1 * step(0, 0.03, t) + 0.12 * step(0, 0.2, t), step(0.2, 0.8, t), step(0, 0.05, t) * (1 - step(0.84, 0.995, t)));
    };
    /* The lights, added up. */
    know(light, city);
    gl.bindFramebuffer(gl.FRAMEBUFFER, room);
    gl.viewport(frame.x, frame.y, frame.w, frame.h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3fv(light.u("uCity"), city);
    gl.uniform4f(light.u("uLens"), frame.h / 2 / c.tan, Math.max(0.85, (0.8 * frame.h) / 1350), 1 - step(0.5, 0.78, t), step(0.45, 0.7, t));
    gl.uniform1f(light.u("uPlaces"), step(0.06, 0.3, t));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(points);
    gl.drawArrays(gl.POINTS, 0, data.n);
    gl.disable(gl.BLEND);
    /* The ground and the sky, and the lights through one lens. */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    know(scene, c.p);
    [...photos, glow].forEach((x, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.uniform1i(scene.u(["uLow", "uDark", "uHigh", "uLights"][i]), i);
    });
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1f(scene.u("uDim"), dim);
    gl.uniform3fv(scene.u("uAt"), c.p);
    gl.uniform1f(scene.u("uOut"), c.alt * (2 * R + c.alt));
    gl.uniform1f(scene.u("uLod"), Math.max(0, Math.log2(reach(c) / reach(ends[0])) - 1.2) * step(0, 0.2, t));
    gl.uniform1f(scene.u("uGround"), step(0.4, 0.9, t));
    gl.uniform2f(scene.u("uSize"), canvas.width, canvas.height);
    gl.uniform4f(scene.u("uFrame"), frame.x, frame.y, frame.w, frame.h);
    gl.bindVertexArray(none);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const ease = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
  const flying = () => canvas.dataset.on !== undefined;
  const stop = () => {
    cancelAnimationFrame(raf);
    delete canvas.dataset.on;
  };
  canvas.addEventListener("webglcontextlost", () => {
    stop();
    lost();
  });
  host.append(canvas);
  t = 0;
  draw();
  return {
    go(to, dark) {
      dimmer = dark ? 1 : 0;
      if (!flying()) dim = dimmer;
      if (t === to) return stop();
      cancelAnimationFrame(raf);
      const from = t;
      const time = TIME * Math.sqrt(Math.abs(to - from));
      let first = 0;
      let last = 0;
      draw();
      canvas.dataset.on = "";
      const tick = (now: number) => {
        first ||= now;
        dim += Math.max(-1, Math.min(1, dimmer - dim)) * Math.min(1, (now - (last || now)) / 220);
        last = now;
        const x = Math.min(1, (now - first) / time);
        t = x < 1 ? from + (to - from) * ease(x) : to;
        draw();
        if (x < 1) raf = requestAnimationFrame(tick);
        else stop();
      };
      raf = requestAnimationFrame(tick);
    },
    rest(at) {
      stop();
      t = at;
    },
    end() {
      stop();
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
