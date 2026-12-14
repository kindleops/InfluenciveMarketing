/*
 * Light room · host · Copyright (c) 2026 Ascervon · MIT licence
 *
 * Runs the light-room shader with the same contract as the Labs GPU surface
 * (src/labs/lib/ascervon-gpu.ts): poster first, revealed only after the first
 * frame; nothing drawn off screen or in a hidden tab; a capped pixel ratio; a
 * lost context leaves the poster in place. On top of that, because this is a
 * full-screen ray tracer rather than a light ambient shader:
 *
 * - WebGL2 first (GLSL ES 3.00), WebGL1 as the fallback, the same source for
 *   both. No highp in the fragment stage means the poster stays.
 * - Frames are drawn only while something moves. When the light has settled,
 *   one frame is drawn at full resolution and the loop stops (zero frames
 *   while idle). Ambient drift, when allowed, runs at a capped rate.
 * - A resolution governor watches the frame interval and lowers the render
 *   scale while things move; on devices that stay slow (software rendering),
 *   ambient drift turns off and only interaction draws frames.
 * - Reduced motion: one designed still frame; input still moves the sun, by
 *   jumps rather than glides.
 * - Per frame the main thread sets a dozen uniforms and issues one draw. No
 *   reads back from the GPU, no React state.
 */

import { LIGHT_ROOM_FRAGMENT } from "./light-room-shader";

export type LightPreset = {
  id: string;
  label: string;
  /** Sun elevation in radians. */
  el: number;
  /** Where the sun stands along the sea, in radians (0 = straight out of the window). */
  az: number;
  sun: [number, number, number];
  skyLo: [number, number, number];
  skyHi: [number, number, number];
  sea: [number, number, number];
  expo: number;
};

const deg = Math.PI / 180;

export const PRESETS: LightPreset[] = [
  { id: "morning", label: "Morning", el: 4.2 * deg, az: -0.06, sun: [8.4, 4.9, 2.4], skyLo: [0.4, 0.22, 0.13], skyHi: [0.05, 0.075, 0.17], sea: [0.006, 0.011, 0.018], expo: 0.42 },
  { id: "noon", label: "Noon", el: 13 * deg, az: 0.3, sun: [6.8, 6.6, 6.2], skyLo: [0.5, 0.58, 0.66], skyHi: [0.08, 0.17, 0.4], sea: [0.006, 0.02, 0.032], expo: 0.38 },
  { id: "dusk", label: "Dusk", el: 2.4 * deg, az: -0.34, sun: [6.6, 2.4, 1.5], skyLo: [0.6, 0.24, 0.2], skyHi: [0.03, 0.035, 0.11], sea: [0.004, 0.005, 0.014], expo: 0.5 },
];

/** The stand of columns: x, z, radius, height (metres, floor at y = 0). */
export const COLUMNS: [number, number, number, number][] = [
  [-2.75, -4.7, 0.3, 5.6],
  [-1.7, -3.5, 0.44, 5.6],
  [-0.75, -5.5, 0.26, 5.6],
  [0.25, -4.1, 0.52, 5.6],
  [1.35, -5.6, 0.34, 5.6],
  [2.15, -3.4, 0.28, 5.6],
  [3.05, -4.9, 0.4, 5.6],
];

const SLOT_Y = [0.3, 3.0];

/** Framings: tall for portrait screens, wide otherwise. `aspect` is the poster's. */
const CAMERAS = {
  wide: { cam: [0, 1.2, 3.4], look: [0.15, 1.75, -4.5], fov: 0.42, parallax: 0.55, aspect: 1600 / 930 },
  tall: { cam: [0.2, 1.0, 4.2], look: [0.3, 1.45, -4.5], fov: 0.62, parallax: 0.35, aspect: 640 / 1285 },
};
/** Keep in step with the poster's <source media> in HomeHero. */
export const TALL_QUERY = "(max-aspect-ratio: 4/5)";
const BACK = -9;
const AZ_MAX = 0.62;
/** Lowest render scale while the light moves: hardware, and software rasterisers. */
const MIN_SCALE = 0.5;
const SOFT_SCALE = 0.42;

export type LightState = { az: number; el: number; preset: number };

export type LightRoom = {
  /** Steer by a point in the stage, 0..1 each way (pointer or touch). */
  point: (x: number, y: number) => void;
  /** Pointer left the stage: ambient drift may resume after a pause. */
  release: () => void;
  /** Keyboard steps: azimuth and elevation, in radians. */
  nudge: (daz: number, del: number) => void;
  setPreset: (i: number) => void;
  setPaused: (paused: boolean) => void;
  state: () => LightState;
  dispose: () => void;
};

export type LightRoomOptions = {
  onReady?: () => void;
  onLost?: () => void;
  onError?: (message: string) => void;
  /** Start with this preset. */
  preset?: number;
  paused?: boolean;
  /** Render scale for still frames (posters are rendered at 1 everywhere). */
  restScale?: number;
};

const VERT_1 = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const VERT_2 = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const PRE_1 = "precision highp float;\n#define FRAG_OUT gl_FragColor\n";
const PRE_2 = "#version 300 es\nprecision highp float;\nout vec4 fragOut;\n#define FRAG_OUT fragOut\n";

type GL = WebGLRenderingContext | WebGL2RenderingContext;

function compile(gl: GL, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("Could not create shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) || "Shader failed to compile";
    gl.deleteShader(sh);
    throw new Error(log);
  }
  return sh;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function isSoftware(g: GL): boolean {
  try {
    let name = String(g.getParameter(g.RENDERER) ?? "");
    if (/^webkit webgl$/i.test(name)) {
      const ext = g.getExtension("WEBGL_debug_renderer_info");
      if (ext) name = String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
    }
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/** Returns null when the poster should stay (no WebGL, no highp, Save-Data, compile failure). */
export function createLightRoom(canvas: HTMLCanvasElement, opts: LightRoomOptions = {}): LightRoom | null {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return null;
  const attrs: WebGLContextAttributes = { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "default" };
  let gl: GL | null = canvas.getContext("webgl2", attrs);
  const two = Boolean(gl);
  if (!gl) gl = canvas.getContext("webgl", attrs);
  if (!gl) return null;
  const g = gl;
  if (!two) {
    const hp = g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT);
    if (!hp || hp.precision === 0) return null;
  }

  let prog: WebGLProgram;
  let vs: WebGLShader;
  let fs: WebGLShader;
  try {
    vs = compile(g, g.VERTEX_SHADER, two ? VERT_2 : VERT_1);
    fs = compile(g, g.FRAGMENT_SHADER, (two ? PRE_2 : PRE_1) + LIGHT_ROOM_FRAGMENT);
    const p = g.createProgram();
    if (!p) throw new Error("Could not create program");
    g.attachShader(p, vs);
    g.attachShader(p, fs);
    g.bindAttribLocation(p, 0, "p");
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || "Link failed");
    prog = p;
  } catch (e) {
    opts.onError?.(e instanceof Error ? e.message : String(e));
    return null;
  }

  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.useProgram(prog);
  g.enableVertexAttribArray(0);
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);

  const names = ["u_res", "u_time", "u_cam", "u_look", "u_fov", "u_sun", "u_sunCol", "u_skyLo", "u_skyHi", "u_sea", "u_bounce", "u_q", "u_grain", "u_expo", "u_col"] as const;
  const U = Object.fromEntries(names.map((n) => [n, g.getUniformLocation(prog, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
  g.uniform4fv(U.u_col, new Float32Array(COLUMNS.flat()));

  /* ---------- state ---------- */
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tall = window.matchMedia(TALL_QUERY);
  const isStill = () => reduced.matches;
  let paused = Boolean(opts.paused);
  const start = performance.now();
  const p0 = PRESETS[clamp(opts.preset ?? 0, 0, PRESETS.length - 1)];
  // `target` is where input or drift asks the light to be; `cur` follows it.
  const target = { az: p0.az, elK: 1, px: 0, preset: PRESETS.indexOf(p0) };
  const cur = { az: p0.az, elK: 1, px: 0 };
  const look = { el: p0.el, sun: [...p0.sun], skyLo: [...p0.skyLo], skyHi: [...p0.skyHi], sea: [...p0.sea], expo: p0.expo };
  let lastInput = -1e9;

  // Resolution governor.
  const maxDpr = 1.5;
  // A software rasteriser (SwiftShader, llvmpipe) is told apart up front: it
  // gets the still frame at a lighter scale and draws only for input.
  const software = isSoftware(g);
  let motionScale = software ? SOFT_SCALE : 0.7;
  let slow = software;
  const restScale = opts.restScale ?? (software ? 0.72 : 1);
  const gaps: number[] = [];
  let lastTick = 0;

  let raf = 0;
  let lastDraw = 0;
  let onScreen = true;
  let alive = true;
  let first = true;
  let settled = false;
  // New input since the last frame (when the light jumps rather than glides).
  let dirty = false;
  let drawnScale = 0;

  const ambientOn = () => !isStill() && !paused && !slow;

  const resize = (scale: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * scale;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    g.viewport(0, 0, w, h);
  };

  const sunDir = (az: number, el: number): [number, number, number] => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];

  const draw = (now: number, scale: number, quality: number) => {
    if (!alive) return;
    resize(scale);
    drawnScale = scale;
    const w = canvas.width;
    const h = canvas.height;
    const aspect = w / Math.max(1, h);
    // Two framings, chosen by the same media query as the posters, and both
    // cropped like object-fit: cover, so the live frame lands exactly on the poster.
    const c = tall.matches ? CAMERAS.tall : CAMERAS.wide;
    const cam = [c.cam[0] + cur.px * c.parallax, c.cam[1], c.cam[2]];
    const tgt = c.look;
    const fov = aspect > c.aspect ? (c.fov * c.aspect) / aspect : c.fov;
    const el = look.el * cur.elK;
    const sun = sunDir(cur.az, el);
    // Centre of the window's projection on the floor: where bounced light comes from.
    const kc = (SLOT_Y[0] + SLOT_Y[1]) / 2 / Math.max(sun[1], 0.03);
    const bounce = [clamp(-kc * sun[0], -7, 7), 0.15, clamp(BACK - kc * sun[2], BACK, 12)];
    const t = (now - start) / 1000;

    g.uniform2f(U.u_res, w, h);
    g.uniform1f(U.u_time, t);
    g.uniform3f(U.u_cam, cam[0], cam[1], cam[2]);
    g.uniform3f(U.u_look, tgt[0], tgt[1], tgt[2]);
    g.uniform1f(U.u_fov, fov);
    g.uniform3f(U.u_sun, sun[0], sun[1], sun[2]);
    g.uniform3f(U.u_sunCol, look.sun[0], look.sun[1], look.sun[2]);
    g.uniform3f(U.u_skyLo, look.skyLo[0], look.skyLo[1], look.skyLo[2]);
    g.uniform3f(U.u_skyHi, look.skyHi[0], look.skyHi[1], look.skyHi[2]);
    g.uniform3f(U.u_sea, look.sea[0], look.sea[1], look.sea[2]);
    g.uniform3f(U.u_bounce, bounce[0], bounce[1], bounce[2]);
    g.uniform1f(U.u_q, quality);
    g.uniform1f(U.u_grain, ambientOn() ? 1 : 0);
    g.uniform1f(U.u_expo, look.expo * mix(0.55, 1, smooth(0.3, 1, cur.elK)));
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (first) {
      first = false;
      opts.onReady?.();
    }
  };

  /* Ease `cur` and the look toward their targets. Returns how far is left. */
  const step = (dt: number, now: number) => {
    const t = (now - start) / 1000;
    if (ambientOn() && now - lastInput > 6000) {
      // A slow drift that starts from the still pose (periods of about 80 and 33 seconds).
      target.az = PRESETS[target.preset].az + 0.3 * Math.sin(t * 0.078) + 0.08 * Math.sin(t * 0.19);
      target.px = 0.25 * Math.sin(t * 0.05);
    }
    // Software rasterisers jump straight to the target: fewer coarse frames, then a sharp one.
    const jump = isStill() || software;
    const a = jump ? 1 : 1 - Math.exp(-dt * 3.2);
    const b = jump ? 1 : 1 - Math.exp(-dt * 2.2);
    cur.az += (target.az - cur.az) * a;
    cur.elK += (target.elK - cur.elK) * a;
    cur.px += (target.px - cur.px) * a;
    const p = PRESETS[target.preset];
    look.el += (p.el - look.el) * b;
    look.expo += (p.expo - look.expo) * b;
    for (const key of ["sun", "skyLo", "skyHi", "sea"] as const) for (let i = 0; i < 3; i++) look[key][i] += (p[key][i] - look[key][i]) * b;
    return Math.abs(target.az - cur.az) + Math.abs(target.elK - cur.elK) + Math.abs(target.px - cur.px) + Math.abs(p.el - look.el) + Math.abs(p.expo - look.expo) * 0.2 + Math.abs(p.sun[0] - look.sun[0]) * 0.05;
  };

  const govern = (now: number) => {
    if (lastTick) gaps.push(now - lastTick);
    lastTick = now;
    if (gaps.length < 8) return;
    const sorted = [...gaps].sort((x, y) => x - y);
    const median = sorted[4];
    gaps.length = 0;
    if (median > 26 && motionScale > MIN_SCALE) motionScale = Math.max(MIN_SCALE, motionScale * (median > 80 ? 0.6 : 0.8));
    else if (median < 18.5 && motionScale < 0.9) motionScale = Math.min(0.9, motionScale * 1.1);
    // Still slow at the smallest scale: a software renderer. Draw only for input.
    if (median > 90 && motionScale <= MIN_SCALE) slow = true;
  };

  const loop = (now: number) => {
    raf = 0;
    if (!alive || !onScreen || document.hidden) {
      lastTick = 0;
      return;
    }
    const dt = Math.min(0.1, lastDraw ? (now - lastDraw) / 1000 : 1 / 60);
    const interacting = now - lastInput < 1200;
    const minGap = interacting ? 0 : 1000 / 30 - 2;
    if (now - lastDraw < minGap) {
      govern(now);
      raf = requestAnimationFrame(loop);
      return;
    }
    const left = step(dt, now);
    const moving = left > 2e-4 || dirty || (ambientOn() && now - lastInput > 6000);
    dirty = false;
    if (moving) {
      govern(now);
      lastDraw = now;
      draw(now, motionScale, motionScale > 0.6 ? 1 : 0);
      settled = false;
      raf = requestAnimationFrame(loop);
      return;
    }
    if (now - lastInput < 180) {
      // Input is still arriving: hold the sharp frame until the hand rests.
      raf = requestAnimationFrame(loop);
      return;
    }
    lastTick = 0;
    if (!settled || drawnScale < restScale) {
      // The light has come to rest: one frame at full resolution and quality, then idle.
      draw(now, restScale, 1);
      settled = true;
    }
  };

  const wake = () => {
    if (!alive || raf || !onScreen || document.hidden) return;
    lastDraw = 0;
    raf = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    wake();
  });
  io.observe(canvas);
  let resizeTimer = 0;
  let seen = `${canvas.clientWidth}x${canvas.clientHeight}`;
  const ro = new ResizeObserver(() => {
    const size = `${canvas.clientWidth}x${canvas.clientHeight}`;
    if (size === seen) return;
    seen = size;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      settled = false;
      wake();
    }, 120);
  });
  ro.observe(canvas);
  const onVis = () => wake();
  document.addEventListener("visibilitychange", onVis);
  const onMotionPref = () => {
    settled = false;
    wake();
  };
  reduced.addEventListener("change", onMotionPref);
  const lost = (e: Event) => {
    e.preventDefault();
    alive = false;
    cancelAnimationFrame(raf);
    opts.onLost?.();
  };
  canvas.addEventListener("webglcontextlost", lost);

  // The first frame is the full-quality still, so the poster hands over to an equal image.
  draw(performance.now(), restScale, 1);
  settled = true;
  if (ambientOn()) wake();

  const input = () => {
    lastInput = performance.now();
    settled = false;
    dirty = true;
    wake();
  };

  return {
    point: (x, y) => {
      target.az = clamp((x - 0.5) * 2 * AZ_MAX, -AZ_MAX, AZ_MAX);
      target.elK = clamp(1.55 - y * 1.1, 0.45, 1.6);
      target.px = clamp((x - 0.5) * 1.2, -0.6, 0.6);
      input();
    },
    release: () => {
      lastInput = performance.now();
    },
    nudge: (daz, del) => {
      target.az = clamp(target.az + daz, -AZ_MAX, AZ_MAX);
      const p = PRESETS[target.preset];
      target.elK = clamp(target.elK + del / p.el, 0.45, 1.6);
      input();
    },
    setPreset: (i) => {
      target.preset = clamp(i, 0, PRESETS.length - 1);
      // Each time of day brings its own sun: a new angle across the floor.
      target.az = PRESETS[target.preset].az;
      target.elK = 1;
      input();
    },
    setPaused: (p) => {
      paused = p;
      settled = false;
      wake();
    },
    state: () => ({ az: target.az, el: PRESETS[target.preset].el * target.elK, preset: target.preset }),
    dispose: () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduced.removeEventListener("change", onMotionPref);
      canvas.removeEventListener("webglcontextlost", lost);
      g.deleteBuffer(buf);
      g.deleteProgram(prog);
      g.deleteShader(vs);
      g.deleteShader(fs);
    },
  };
}
