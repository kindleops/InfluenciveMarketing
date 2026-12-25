/*
 * The glass. A dome of optical glass resting on paper, drawn by tracing it:
 *
 *   - its height at every point is one curve, 1.35 radii tall at the middle,
 *     falling to nothing at the edge;
 *   - a line of sight enters it, bends by Snell's law and lands on the paper
 *     somewhere else. Over most of the glass that makes the print twice as
 *     large; in the last fifth the outside folds into the rim;
 *   - red, green and blue bend by slightly different amounts;
 *   - the lamp's light goes through the same curve. Where it gathers and
 *     where it is missing was traced once, photon by photon (glow.webp), so
 *     the bright crescent is this glass's own;
 *   - what the skin reflects follows Fresnel: a strip light from the upper
 *     left, the room's lavender and peach at the very rim.
 *
 * The canvas is only as large as the glass and is drawn only when something
 * under it or in it has moved. It samples the same pictures the page shows.
 *
 * Getting ready never holds the page up: the program is compiled beside it,
 * each picture is decoded off its thread and handed over in a quiet moment.
 */

/** Paper units: a hundredth of an inch. A picture covers this box of its paper. */
export type Box = readonly [left: number, top: number, right: number, bottom: number];
export type Picture = { image: HTMLImageElement; box: Box };
export type Paper = { sheet: Picture; ink: Picture };
/** Where a paper lies: its top left corner on the stage in css px, and its turn in radians. */
export type Pose = { x: number; y: number; turn: number };
export type View = {
  /** The glass on the stage, css px. */
  x: number;
  y: number;
  r: number;
  /** Css px to a paper unit. */
  unit: number;
  /** The camera: how far the desk is shifted in the frame, and how close it is. */
  frame: readonly [tx: number, ty: number, zoom: number];
  /** The stage, css px. */
  w: number;
  h: number;
  /** The picture of the desk, css px on the stage: left, top, width, height. */
  wood: readonly [x: number, y: number, w: number, h: number];
  /** One pose per paper, in the order the papers were given, top paper first. */
  poses: readonly Pose[];
  /** How much of the pen mark on the top paper is there, 0 to 1. */
  pen: number;
};
export type Glass = {
  draw: (v: View) => void;
  size: (css: number, dpr: number) => void;
  /** What a person has written on the top paper, and where. */
  write: (mark: Picture) => void;
  /** Papers that come in later lie under the ones already there. */
  add: (papers: readonly Paper[]) => Promise<void>;
  dispose: () => void;
};

const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
precision highp int;

uniform float uSize;     // canvas, device px
uniform vec3 uLens;      // x, y, radius: css px on the stage
uniform vec2 uStage;     // css px
uniform vec3 uFrame;     // the camera: shift, zoom. The lamp stays with the frame, not with the desk
uniform vec4 uWood;      // the desk picture's box, css px
uniform float uUnit;     // css px per paper unit
uniform vec4 uPose[3];   // x, y, cos, sin: top paper first
uniform int uPapers;     // how many have come in
uniform vec4 uSheetBox[3];
uniform vec4 uInkBox[3];
uniform sampler2D uDesk;
uniform sampler2D uLamp;
uniform sampler2D uGlow;
uniform sampler2D uSheet[3];
uniform sampler2D uInk[3];
uniform sampler2D uPen;
uniform vec4 uPenBox;
uniform float uPenOn;
out vec4 o;

const float TALL = 1.35;
const float POW = 0.4;                          // height = TALL * (1 - r^2)^POW
const vec3 IOR = vec3(1.5155, 1.520, 1.5265);   // red, green, blue
const float AMBIENT = 0.26;                     // how much of the paper's light is the room's

vec3 lin(vec3 c) { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
vec4 open(vec4 t) { return vec4(lin(t.rgb / max(t.a, 1e-3)), t.a); }   // stored premultiplied, as a picture is
vec4 inBox(vec2 q, vec4 b) {                    // uv, and whether q is inside
  vec2 uv = (q - b.xy) / (b.zw - b.xy);
  return vec4(uv, step(0.0, min(min(uv.x, uv.y), min(1.0 - uv.x, 1.0 - uv.y))), 0.0);
}
vec4 sheet(int i, vec2 uv, vec2 x, vec2 y) {
  return i == 0 ? textureGrad(uSheet[0], uv, x, y) : i == 1 ? textureGrad(uSheet[1], uv, x, y) : textureGrad(uSheet[2], uv, x, y);
}
vec4 ink(int i, vec2 uv, vec2 x, vec2 y) {
  return i == 0 ? textureGrad(uInk[0], uv, x, y) : i == 1 ? textureGrad(uInk[1], uv, x, y) : textureGrad(uInk[2], uv, x, y);
}
vec2 turned(vec2 d, vec4 pose) { return vec2(d.x * pose.z + d.y * pose.w, -d.x * pose.w + d.y * pose.z) / uUnit; }

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Paper seen this close has a grain: short fibres lying every way.
float fibre(vec2 q) {
  float n = 0.0;
  n += noise(mat2(0.94, 0.34, -0.34, 0.94) * q * vec2(0.55, 3.1));
  n += noise(mat2(0.42, -0.91, 0.91, 0.42) * q * vec2(0.5, 3.3) + 17.0);
  n += noise(mat2(0.77, 0.64, -0.64, 0.77) * q * vec2(0.6, 2.9) + 43.0);
  return n / 3.0 - 0.5;
}

// What lies on the desk at a point of the stage: papers from the top down, then wood. Linear light.
// gx, gy: how far the point moves for a pixel across and a pixel down, so print is filtered as the glass bends it.
vec3 scene(vec2 p, vec2 gx, vec2 gy) {
  vec3 acc = vec3(0.0), pool = lin(texture(uLamp, (p * uFrame.z + uFrame.xy) / uStage).rgb);
  float left = 1.0;
  for (int i = 0; i < 3; i++) {
    if (i >= uPapers) break;
    vec2 q = turned(p - uPose[i].xy, uPose[i]), qx = turned(gx, uPose[i]), qy = turned(gy, uPose[i]);
    vec4 s = inBox(q, uSheetBox[i]);
    if (s.z < 0.5) continue;
    vec2 span = uSheetBox[i].zw - uSheetBox[i].xy;
    vec4 c = open(sheet(i, s.xy, qx / span, qy / span));
    vec4 k = inBox(q, uInkBox[i]);
    if (k.z > 0.5) {
      span = (uInkBox[i].zw - uInkBox[i].xy) * 1.4;
      vec4 t = open(ink(i, k.xy, qx / span, qy / span));
      c.rgb = mix(c.rgb, t.rgb, t.a);
    }
    if (i == 0 && uPenOn > 0.0) {
      vec4 m = inBox(q, uPenBox);
      span = uPenBox.zw - uPenBox.xy;
      vec4 t = open(textureGrad(uPen, m.xy, qx / span, qy / span));
      c.rgb = mix(c.rgb, t.rgb, t.a * m.z * uPenOn);
    }
    if (c.a > 0.98) c.rgb *= 1.0 + 0.085 * fibre(q);
    acc += left * c.rgb * c.a;
    left *= 1.0 - c.a;
    if (left < 0.004) return acc * pool;
  }
  return (acc + left * lin(texture(uDesk, (p - uWood.xy) / uWood.zw).rgb)) * pool;
}

// The lamp, after the glass. 1 is the light the paper had without it.
vec3 lamp(vec2 v) {
  vec3 e = texture(uGlow, v * 0.5 + 0.5).rgb;
  e = e * e * 2.6;
  return AMBIENT + (1.0 - AMBIENT) * e;
}

// The room as the glass sees it: y up, z toward the eye.
vec3 room(vec3 d) {
  float up = clamp(d.z, 0.0, 1.0);
  float from = dot(normalize(d.xy + 1e-5), vec2(-0.7071, 0.7071));   // 1: upper left
  vec3 c = vec3(0.012, 0.012, 0.022);
  c += vec3(0.30, 0.34, 0.86) * smoothstep(-0.1, 1.0, from) * smoothstep(0.75, 0.0, up) * 1.5;
  c += vec3(1.0, 0.44, 0.26) * smoothstep(0.35, 1.0, -from) * smoothstep(0.5, 0.0, up) * 1.7;
  // The strip light: long and low, upper left, brightest at its middle.
  float across = atan(d.y, -d.x) - 0.7854;
  float height = asin(up);
  float s = smoothstep(0.66, 0.60, abs(across)) * smoothstep(0.015, 0.045, height) * smoothstep(0.235, 0.215, height);
  c += vec3(0.86, 0.87, 1.0) * s * mix(9.0, 2.5, smoothstep(0.0, 0.62, abs(across)));
  return c;
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
vec3 shoulder(vec3 c) {
  vec3 over = max(c - 0.7, 0.0);
  return min(c, 0.7) + 0.3 * (1.0 - exp(-over / 0.3));
}

void main() {
  float px = 2.0 / uSize;
  vec2 v = vec2(gl_FragCoord.x, uSize - gl_FragCoord.y) * px - 1.0;   // y down, 1 at the rim
  v *= 1.0 + px * 1.5;
  float r = length(v);
  if (r >= 1.0 + px) { o = vec4(0.0); return; }
  float cover = clamp((1.0 - r) / px + 0.5, 0.0, 1.0);
  r = min(r, 0.9992);
  vec2 dir = v / max(length(v), 1e-4);

  float w = 1.0 - r * r;
  float h = TALL * pow(w, POW);
  float slope = TALL * POW * 2.0 * r * pow(w, POW - 1.0);
  float i = atan(slope);
  vec3 t = asin(sin(i) / IOR);
  vec3 land = r - h * tan(i - t);

  vec2 q = dir * land.g, gx = dFdx(q) * uLens.z, gy = dFdy(q) * uLens.z;
  vec3 c = scene(uLens.xy + q * uLens.z, gx, gy) * lamp(q);
  if (r > 0.42) {
    vec2 a = dir * land.r, b = dir * land.b;
    c.r = scene(uLens.xy + a * uLens.z, gx, gy).r * lamp(a).r;
    c.b = scene(uLens.xy + b * uLens.z, gx, gy).b * lamp(b).b;
  }

  // The skin: how much passes, how much is the room.
  float ci = cos(i), ct = cos(t.g), n = IOR.g;
  float rs = (ci - n * ct) / (ci + n * ct), rp = (ct - n * ci) / (ct + n * ci);
  float f = 0.5 * (rs * rs + rp * rp);
  vec3 nor = normalize(vec3(dir.x * slope, -dir.y * slope, 1.0));
  vec3 bounce = vec3(2.0 * nor.z * nor.xy, 2.0 * nor.z * nor.z - 1.0);
  c *= (1.0 - f) * exp(-vec3(0.055, 0.045, 0.012) * h);
  c += room(bounce) * f;
  o = vec4(toSrgb(shoulder(c)), 1.0) * cover;
}`;

const pause = (ms: number) => new Promise<void>((next) => setTimeout(next, ms));
/** The next moment the browser has nothing better to do, or half a second from now. */
const moment = () => new Promise<void>((next) => ("requestIdleCallback" in window ? window.requestIdleCallback(() => next(), { timeout: 500 }) : setTimeout(next, 40)));

/** The same file the page shows, decoded off the page's thread: colors as written, multiplied by their cover. */
async function unpack(image: HTMLImageElement): Promise<HTMLImageElement | ImageBitmap> {
  try {
    const file = await fetch(image.currentSrc, { cache: "force-cache" });
    return await createImageBitmap(await file.blob(), { premultiplyAlpha: "premultiply", colorSpaceConversion: "none" });
  } catch {
    return image;
  }
}

export async function makeGlass(
  canvas: HTMLCanvasElement,
  pictures: { desk: HTMLImageElement; lamp: HTMLImageElement; glow: HTMLImageElement; papers: readonly Paper[] },
): Promise<Glass | null> {
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const g = gl;

  const compile = (type: number, src: string) => {
    const shader = g.createShader(type);
    if (!shader) return null;
    g.shaderSource(shader, src);
    g.compileShader(shader);
    return shader;
  };
  const beside = g.getExtension("KHR_parallel_shader_compile");
  const vs = compile(g.VERTEX_SHADER, VERT);
  const fs = compile(g.FRAGMENT_SHADER, FRAG);
  const prog = g.createProgram();
  if (!vs || !fs || !prog) return null;
  g.attachShader(prog, vs);
  g.attachShader(prog, fs);
  g.linkProgram(prog);
  for (let n = 0; beside && n < 300 && !g.getProgramParameter(prog, beside.COMPLETION_STATUS_KHR); n++) await pause(20);
  if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
  g.useProgram(prog);

  const buffer = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buffer);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const at = g.getAttribLocation(prog, "a");
  g.enableVertexAttribArray(at);
  g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);

  const u = (name: string) => g.getUniformLocation(prog, name);
  const aniso = g.getExtension("EXT_texture_filter_anisotropic");
  const limit = g.getParameter(g.MAX_TEXTURE_SIZE) as number;
  const textures: (WebGLTexture | null)[] = [];
  let gone = false;
  /** A picture becomes a texture once; the pen mark, whenever it changes. `small`: with smaller copies of it, for print. */
  const load = (picture: HTMLImageElement | ImageBitmap, name: string, small: boolean, again = -1) => {
    const unit = again < 0 ? textures.length : again;
    const tex = again < 0 ? g.createTexture() : textures[again];
    if (again < 0) textures.push(tex);
    g.activeTexture(g.TEXTURE0 + unit);
    g.bindTexture(g.TEXTURE_2D, tex);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    let from: TexImageSource = picture;
    const [w, h] = picture instanceof HTMLImageElement ? [picture.naturalWidth, picture.naturalHeight] : [picture.width, picture.height];
    const big = Math.max(w, h);
    if (big > limit) {
      const c = document.createElement("canvas");
      c.width = Math.floor((w * limit) / big);
      c.height = Math.floor((h * limit) / big);
      c.getContext("2d")?.drawImage(picture, 0, 0, c.width, c.height);
      from = c;
    }
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, from);
    if (!(picture instanceof HTMLImageElement)) picture.close();
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, small ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
    if (small) g.generateMipmap(g.TEXTURE_2D);
    if (small && aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    g.uniform1i(u(name), unit);
  };
  const bring = async (image: HTMLImageElement, name: string, small: boolean) => {
    const picture = await unpack(image);
    await moment();
    if (!gone && !g.isContextLost()) load(picture, name, small);
  };
  /** Until the card has taken in all it was given. Asking it sooner would make the page wait for the answer. */
  const settled = async () => {
    const fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
    g.flush();
    for (let n = 0; fence && n < 400 && !g.isContextLost() && g.getSyncParameter(fence, g.SYNC_STATUS) !== g.SIGNALED; n++) await pause(16);
    g.deleteSync(fence);
  };

  const boxes = { sheet: new Float32Array(12), ink: new Float32Array(12) };
  let count = 0;
  const add = async (papers: readonly Paper[]) => {
    for (const p of papers.slice(0, 3 - count)) {
      await Promise.all([bring(p.sheet.image, `uSheet[${count}]`, false), bring(p.ink.image, `uInk[${count}]`, true)]);
      await settled();
      if (gone || g.isContextLost()) return;
      boxes.sheet.set(p.sheet.box, count * 4);
      boxes.ink.set(p.ink.box, count * 4);
      count++;
      g.uniform4fv(u("uSheetBox"), boxes.sheet);
      g.uniform4fv(u("uInkBox"), boxes.ink);
      g.uniform1i(u("uPapers"), count);
    }
  };

  try {
    await Promise.all([bring(pictures.desk, "uDesk", false), bring(pictures.lamp, "uLamp", false), bring(pictures.glow, "uGlow", false), add(pictures.papers)]);
    await settled();
  } catch {
    return null;
  }
  if (g.isContextLost() || g.getError() !== g.NO_ERROR) return null;

  const U = { size: u("uSize"), lens: u("uLens"), stage: u("uStage"), frame: u("uFrame"), wood: u("uWood"), unit: u("uUnit"), pose: u("uPose"), pen: u("uPenOn"), penBox: u("uPenBox") };
  const poses = new Float32Array(12);
  let pen = -1;

  return {
    size(css, dpr) {
      const n = Math.max(2, Math.round(css * dpr));
      if (canvas.width !== n) canvas.width = canvas.height = n;
      g.viewport(0, 0, n, n);
      g.uniform1f(U.size, n);
    },
    draw(v) {
      g.uniform3f(U.lens, v.x, v.y, v.r);
      g.uniform2f(U.stage, v.w, v.h);
      g.uniform1f(U.unit, v.unit);
      g.uniform3f(U.frame, ...v.frame);
      g.uniform4f(U.wood, ...v.wood);
      g.uniform1f(U.pen, pen < 0 ? 0 : v.pen);
      v.poses.forEach((p, i) => poses.set([p.x, p.y, Math.cos(p.turn), Math.sin(p.turn)], i * 4));
      g.uniform4fv(U.pose, poses);
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
    write(mark) {
      const unit = pen < 0 ? textures.length : pen;
      load(mark.image, "uPen", true, pen);
      pen = unit;
      g.uniform4f(U.penBox, ...mark.box);
    },
    add,
    dispose() {
      gone = true;
      textures.forEach((t) => g.deleteTexture(t));
      g.deleteBuffer(buffer);
      g.deleteProgram(prog);
      g.deleteShader(vs);
      g.deleteShader(fs);
      // A browser keeps only a few contexts. Once the canvas has left the page, this one is given back at once.
      if (!canvas.isConnected) g.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
