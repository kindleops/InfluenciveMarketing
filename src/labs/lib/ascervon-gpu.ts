"use client";

/*
 * Ascervon Labs runtime · GPU surface · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A small raw-WebGL harness for full-surface fragment shaders. No library.
 * The behaviour every Ascervon WebGL component shares:
 *
 * - Poster first: the caller renders a CSS or image poster underneath; the
 *   canvas is revealed (onReady) only after its first frame is drawn.
 * - Starts only on capable devices: WebGL available, no Save-Data.
 * - Reduced motion: exactly one still frame, at `stillTime`.
 * - Pauses when off screen or in a hidden tab; caps device pixel ratio;
 *   optional frame-rate cap for slow ambient motion.
 * - A lost context stops rendering for good and calls onLost, so the poster
 *   stays visible. Everything is released on dispose().
 */

export type Uniforms = Record<string, number | readonly number[]>;

export type GpuSurfaceOptions = {
  /** GLSL ES 1.0 fragment shader. Receives uniforms u_res (vec2), u_time (float) and any you pass. */
  fragment: string;
  /** Read every frame; keep it cheap. */
  uniforms?: () => Uniforms;
  /** Device-pixel-ratio cap. Soft subjects can use less than 1. */
  maxDpr?: number;
  /** Frames per second cap for ambient motion (0 = display rate). */
  fps?: number;
  /** Time used for the single frame under reduced motion. */
  stillTime?: number;
  /** Force the still frame (for previews of the reduced-motion state). */
  still?: boolean;
  onReady?: () => void;
  onLost?: () => void;
  onError?: (message: string) => void;
};

export type GpuSurface = {
  /** Draw one frame now (after uniforms change while paused or still). */
  redraw: () => void;
  dispose: () => void;
};

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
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

/** Returns null when the device should keep the poster (no WebGL, Save-Data, or compile failure). */
export function createGpuSurface(canvas: HTMLCanvasElement, opts: GpuSurfaceOptions): GpuSurface | null {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return null;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;

  let prog: WebGLProgram;
  let vs: WebGLShader;
  let fs: WebGLShader;
  try {
    vs = compile(gl, gl.VERTEX_SHADER, VERT);
    fs = compile(gl, gl.FRAGMENT_SHADER, opts.fragment);
    const p = gl.createProgram();
    if (!p) throw new Error("Could not create program");
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "Link failed");
    prog = p;
  } catch (e) {
    opts.onError?.(e instanceof Error ? e.message : String(e));
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(prog);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const locs = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!locs.has(name)) locs.set(name, gl.getUniformLocation(prog, name));
    return locs.get(name) ?? null;
  };

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isStill = () => Boolean(opts.still) || reduced.matches;
  const maxDpr = opts.maxDpr ?? 1.5;
  const minFrame = opts.fps ? 1000 / opts.fps - 2 : 0;
  const start = performance.now();
  let raf = 0;
  let last = 0;
  let onScreen = true;
  let alive = true;
  let first = true;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (now: number) => {
    if (!alive) return;
    resize();
    const t = isStill() ? (opts.stillTime ?? 0) : (now - start) / 1000;
    gl.uniform2f(uniform("u_res"), canvas.width, canvas.height);
    gl.uniform1f(uniform("u_time"), t);
    const extra = opts.uniforms?.() ?? {};
    for (const [k, v] of Object.entries(extra)) {
      const u = uniform(k);
      if (!u) continue;
      if (typeof v === "number") gl.uniform1f(u, v);
      else if (v.length === 2) gl.uniform2f(u, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(u, v[0], v[1], v[2]);
      else if (v.length === 4) gl.uniform4f(u, v[0], v[1], v[2], v[3]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (first) {
      first = false;
      opts.onReady?.();
    }
  };

  const loop = (now: number) => {
    raf = 0;
    if (!alive || !onScreen || document.hidden || isStill()) return;
    if (!minFrame || now - last >= minFrame) {
      last = now;
      draw(now);
    }
    raf = requestAnimationFrame(loop);
  };

  const wake = () => {
    if (!alive) return;
    if (isStill()) {
      draw(performance.now());
      return;
    }
    if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    wake();
  });
  io.observe(canvas);
  const ro = new ResizeObserver(() => {
    if (isStill() || !raf) draw(performance.now());
  });
  ro.observe(canvas);
  const onVis = () => wake();
  document.addEventListener("visibilitychange", onVis);
  reduced.addEventListener("change", onVis);
  const lost = (e: Event) => {
    e.preventDefault();
    alive = false;
    cancelAnimationFrame(raf);
    opts.onLost?.();
  };
  canvas.addEventListener("webglcontextlost", lost);

  wake();

  return {
    redraw: () => draw(performance.now()),
    dispose: () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduced.removeEventListener("change", onVis);
      canvas.removeEventListener("webglcontextlost", lost);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
