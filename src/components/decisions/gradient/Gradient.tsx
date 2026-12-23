"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FRAG, SIGMAS, STRENGTHS, VERT, spotAt, toLab } from "./shader";
import g from "./gradient.module.css";

/*
 * A gradient canvas: a rounded field of soft, flowing colour (the palette is
 * six tokens in gradient.module.css) under a static film grain and,
 * optionally, a dot matrix that fades in toward the edges. On it float up
 * to three glass panes: descendants marked data-pane, stacked by its value
 * (a higher value is in front; empty is 1). The canvas draws the panes'
 * glass itself, a smoked body that keeps the field's hue and a rim that
 * bends the field at full colour, so the glass refracts in every browser
 * that has WebGL and costs one cheap pass a frame.
 *
 * The server renders a finished still (the same spots, as CSS gradients),
 * and the panes frost it (their own CSS), so the first frame and the
 * no-script page are complete. Once the canvas nears the screen a WebGL
 * canvas fades in over the still, and the panes hand their frost over to it
 * (data-gl="on", then "live" once the frost is gone).
 *
 * The field is soft everywhere, so it is drawn at half the css resolution
 * and scaled up, and at most 30 times a second (every frame while a pane
 * moves on it). It keeps flowing while the page scrolls. It is made ready just
 * before it arrives, and pauses off screen or in a hidden tab; with reduced motion it is drawn once, as a
 * still.
 */

type Props = {
  /** 0..1: mirrors the layout and offsets the spots' orbits. */
  seed: number;
  className?: string;
  children?: ReactNode;
  /** The panes' rim, px. */
  bevel?: number;
  /** How far the rim bends the field, px. */
  bend?: number;
  /** The dot matrix at the canvas's edges: on or off. */
  dots?: boolean;
  /** The pane body's lightness ceiling (OKLab L): lower is darker. */
  cap?: number;
  /** Turns the layout upside down, so the warm light is at the top. */
  flip?: boolean;
};

/** The moment the still shows, and the field starts from: seconds into the flow. */
const T0 = 4;
/** Device px per css px the field is drawn at. */
const RES = 0.5;
/** The longest wait between frames while nothing on the canvas moves, ms. */
const FRAME = 33;

export function Gradient({ seed, className, children, bevel = 16, bend = 40, dots = false, cap = 0.38, flip = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotsRef = useRef<HTMLSpanElement>(null);
  const [gl, setGl] = useState<"off" | "on" | "live">("off");

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let r: Renderer | null = null;
    let raf = 0;
    // Near: within reach, so the field is made ready. Visible: on screen, so it flows.
    let near = false;
    let visible = false;
    let time = T0;
    let last = 0;
    let lastDraw = 0;
    let dead = false;
    let liveTimer = 0;

    const frame = (now: number) => {
      raf = 0;
      if (!r || dead) return;
      const dt = last ? Math.min(now - last, 50) : 0;
      last = now;
      time += dt / 1000;
      const moved = r.measure();
      if (moved || now - lastDraw >= FRAME) {
        r.draw(time);
        lastDraw = now;
      }
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (dead || raf || !near || document.hidden) return;
      if (!r) {
        r = makeRenderer(canvas, root, { seed, bevel, bend, cap, flip, still }, dotsRef.current);
        if (!r) {
          dead = true;
          return;
        }
        r.measure();
        r.draw(time);
        if (still) {
          // Nothing fades: the field and the glass arrive as they will stay.
          setGl("live");
        } else {
          requestAnimationFrame(() => setGl("on"));
          // The field has faded in and the panes' frost let go: drop the frost.
          liveTimer = window.setTimeout(() => setGl("live"), 1400);
        }
      }
      last = 0;
      if (still) {
        r.measure();
        r.draw(time);
        return;
      }
      if (visible) raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const ready = new IntersectionObserver(
      ([e]) => {
        near = !!e?.isIntersecting;
        if (near) start();
      },
      { rootMargin: "120px 0px" },
    );
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      if (visible) {
        near = true;
        start();
      } else stop();
    });
    const ro = new ResizeObserver(() => {
      if (!r) return;
      r.resize();
      r.measure();
      r.draw(time);
    });
    const vis = () => (document.hidden ? stop() : start());
    // A lost context (the GPU reset, or too many canvases) falls back to the still.
    const lost = (e: Event) => {
      e.preventDefault();
      stop();
      dead = true;
      clearTimeout(liveTimer);
      setGl("off");
    };
    canvas.addEventListener("webglcontextlost", lost);
    ready.observe(root);
    io.observe(root);
    ro.observe(root);
    document.addEventListener("visibilitychange", vis);
    return () => {
      dead = true;
      clearTimeout(liveTimer);
      stop();
      ready.disconnect();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
      canvas.removeEventListener("webglcontextlost", lost);
      r?.dispose();
    };
  }, [seed, bevel, bend, cap, flip]);

  return (
    <div ref={ref} className={`${g.root} ${className ?? ""}`} data-gl={gl} style={stillStyle(seed, flip)}>
      <div aria-hidden="true" className={g.canvas}>
        <span className={g.still} />
        <canvas ref={canvasRef} className={g.gl} />
        {dots && <span ref={dotsRef} className={g.dots} />}
        <span className={g.grain} />
      </div>
      {children}
    </div>
  );
}

/** The CSS-only frame: each spot's centre and reach at T0, as custom properties. */
function stillStyle(seed: number, flip: boolean): CSSProperties {
  const style: Record<string, string> = {};
  for (let i = 0; i < 5; i++) {
    const [x, y] = spotAt(i, T0, seed, flip);
    style[`--g-x${i + 1}`] = `${(x * 100).toFixed(1)}%`;
    style[`--g-y${i + 1}`] = `${(y * 100).toFixed(1)}%`;
    style[`--g-s${i + 1}`] = `${Math.round(SIGMAS[i] * 210 * Math.sqrt(STRENGTHS[i]))}%`;
  }
  return style as CSSProperties;
}

/* ---- The renderer ------------------------------------------------------- */

type Renderer = {
  /** Reads the canvas and pane boxes; true when a pane moved or resized. */
  measure: () => boolean;
  resize: () => void;
  draw: (t: number) => void;
  dispose: () => void;
};

const MAX_PANES = 3;

function makeRenderer(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  // still: drawn once, so the frame has to be kept. Safari otherwise lets it go, and the field turns black.
  o: { seed: number; bevel: number; bend: number; cap: number; flip: boolean; still: boolean },
  dots: HTMLElement | null,
): Renderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: o.still });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const shader = (type: number, src: string) => {
    const s = gl!.createShader(type);
    if (!s) return null;
    gl!.shaderSource(s, src);
    gl!.compileShader(s);
    return gl!.getShaderParameter(s, gl!.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl!.getUniformLocation(prog, n);
  const U = {
    res: u("uRes"),
    scale: u("uScale"),
    time: u("uTime"),
    seed: u("uSeed"),
    flip: u("uFlip"),
    panes: u("uPanes"),
    radii: u("uRadii"),
    count: u("uCount"),
    bevel: u("uBevel"),
    disp: u("uDisp"),
    cap: u("uCap"),
    lab: u("uLab"),
  };

  // The palette, from the tokens.
  const cs = getComputedStyle(root);
  const lab = new Float32Array(18);
  for (let i = 0; i < 6; i++) {
    const v = cs.getPropertyValue(`--g-${i}`).trim().split(/[\s,]+/).map(Number);
    const [L, a, b] = toLab(v.length === 3 && v.every(Number.isFinite) ? v : [20, 20, 30]);
    lab.set([L, a, b], i * 3);
  }
  gl.uniform3fv(U.lab, lab);
  gl.uniform1f(U.seed, o.seed);
  gl.uniform1f(U.flip, o.flip ? 1 : 0);
  // A stylesheet may narrow the rim (--g-bevel, px, unitless), e.g. on a
  // phone, where a window's title bar sits close to its top edge.
  const cssBevel = parseFloat(cs.getPropertyValue("--g-bevel"));
  gl.uniform1f(U.bevel, Number.isFinite(cssBevel) ? cssBevel : o.bevel);
  gl.uniform1f(U.disp, o.bend);
  gl.uniform1f(U.cap, o.cap);

  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * RES));
    const h = Math.max(1, Math.round(canvas.clientHeight * RES));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl!.viewport(0, 0, w, h);
    gl!.uniform2f(U.res, w, h);
    gl!.uniform1f(U.scale, w / Math.max(1, canvas.clientWidth));
  };
  resize();

  const boxes = new Float32Array(MAX_PANES * 4);
  const radii = new Float32Array(3);
  let key = "";
  const measure = () => {
    const panes = [...root.querySelectorAll<HTMLElement>("[data-pane]")]
      .map((el, i) => ({ el, z: Number(el.dataset.pane || 1) || 0, i }))
      .sort((a, b) => a.z - b.z || a.i - b.i)
      .slice(-MAX_PANES);
    const c = canvas.getBoundingClientRect();
    // The canvas may be drawn at a different size from its box (a scaled
    // ancestor): measure in its own css px.
    const k = canvas.clientWidth / Math.max(1, c.width);
    let next = "";
    let holes = "";
    panes.forEach(({ el }, i) => {
      const p = el.getBoundingClientRect();
      const x = (p.left - c.left) * k;
      const y = (p.top - c.top) * k;
      const w = p.width * k;
      const h = p.height * k;
      boxes.set([x, y, w, h], i * 4);
      radii[i] = (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) * (p.width / Math.max(1, el.offsetWidth)) * k;
      next += `${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)};`;
      holes += `<rect x='${x.toFixed(1)}' y='${y.toFixed(1)}' width='${w.toFixed(1)}' height='${h.toFixed(1)}' rx='${radii[i].toFixed(1)}'/>`;
    });
    if (next === key) return false;
    key = next;
    // The dot matrix lies under the glass in the DOM, where the canvas's own
    // glass cannot frost it: cut the panes out of it.
    if (dots) {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      // (A css mask reads alpha: the holes are cut by a luminance mask inside.)
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'><mask id='m'><rect width='${W}' height='${H}' fill='white'/><g fill='black'>${holes}</g></mask><rect width='${W}' height='${H}' mask='url(#m)'/></svg>`;
      dots.style.setProperty("--cut", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    }
    gl!.uniform4fv(U.panes, boxes);
    gl!.uniform3fv(U.radii, radii);
    gl!.uniform1f(U.count, panes.length);
    return true;
  };

  return {
    measure,
    resize,
    draw(t) {
      gl!.uniform1f(U.time, t);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    },
    dispose() {
      // The context stays with the canvas (a remount reuses it); only this
      // renderer's program and buffer go.
      gl!.deleteProgram(prog);
      gl!.deleteShader(vs);
      gl!.deleteShader(fs);
      gl!.deleteBuffer(buf);
    },
  };
}
