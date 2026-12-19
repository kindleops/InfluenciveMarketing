"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FRAG, SIGMAS, STRENGTHS, VERT, spotAt, toLab } from "./shader";
import g from "./gradient.module.css";

/*
 * A gradient canvas: a rounded field of soft, slowly flowing colour with a
 * fine grain (the palette is six tokens in gradient.module.css), and on it,
 * optionally, one glass pane: any descendant marked data-pane. The canvas
 * draws the pane's glass itself, a smoked body that keeps the field's hue
 * and a rim that bends the field at full colour, so the glass refracts
 * in every browser that has WebGL and costs one cheap pass a frame.
 *
 * The server renders a finished still (the same spots, as CSS gradients,
 * with grain), and the pane frosts it (its own CSS), so the first frame and
 * the no-script page are complete. Once the canvas nears the screen a
 * WebGL canvas fades in over the still, and the pane hands its frost over
 * to it (data-gl="on", then "live" once the frost is gone). The field flows only while the canvas is on screen
 * and the tab is visible, at 30 frames a second (full rate while the pane
 * moves), and holds still while the page scrolls; with reduced motion it is
 * drawn once, as a still.
 */

type Props = {
  /** 0..1: mirrors the layout and offsets the spots' orbits. */
  seed: number;
  className?: string;
  children?: ReactNode;
  /** The pane's rim, px. */
  bevel?: number;
  /** How far the rim bends the field, px. */
  bend?: number;
  /** The dot matrix's strength, 0..1 (0: none). */
  dots?: number;
  /** The pane body's lightness ceiling (OKLab L): lower is darker. */
  cap?: number;
  /** Turns the layout upside down, so the warm light is at the top. */
  flip?: boolean;
};

/** The moment the still shows, and the field starts from: seconds into the flow. */
const T0 = 4;

export function Gradient({ seed, className, children, bevel = 16, bend = 40, dots = 0, cap = 0.43, flip = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gl, setGl] = useState<"off" | "on" | "live">("off");

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let r: Renderer | null = null;
    let raf = 0;
    let visible = false;
    let time = T0;
    let last = 0;
    let lastDraw = 0;
    let dead = false;
    let liveTimer = 0;
    let scrolledAt = -1e9;
    const onScroll = () => {
      scrolledAt = performance.now();
    };

    const frame = (now: number) => {
      raf = 0;
      if (!r || dead) return;
      const dt = last ? Math.min(now - last, 50) : 0;
      last = now;
      const moved = r.measure();
      // While the page scrolls the field holds still (scrolling moves the
      // canvas and its pane together, so nothing on it changes): only a
      // pane that moves on its canvas, such as a card settling, redraws.
      const scrolling = now - scrolledAt < 220;
      if (!scrolling) time += dt / 1000;
      if (moved || (!scrolling && now - lastDraw >= 32)) {
        r.draw(time);
        lastDraw = now;
      }
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (dead || raf || !visible || document.hidden) return;
      if (!r) {
        r = makeRenderer(canvas, root, { seed, bevel, bend, dots, cap, flip });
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
          // The field has faded in and the pane's frost let go: drop the frost.
          liveTimer = window.setTimeout(() => setGl("live"), 1400);
        }
      }
      last = 0;
      if (still) {
        r.measure();
        r.draw(time);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = !!e?.isIntersecting;
        if (visible) start();
        else stop();
      },
      { rootMargin: "120px 0px" },
    );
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
    window.addEventListener("scroll", onScroll, { passive: true });
    io.observe(root);
    ro.observe(root);
    document.addEventListener("visibilitychange", vis);
    return () => {
      dead = true;
      clearTimeout(liveTimer);
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
      canvas.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("scroll", onScroll);
      r?.dispose();
    };
  }, [seed, bevel, bend, dots, cap, flip]);

  return (
    <div ref={ref} className={`${g.root} ${className ?? ""}`} data-gl={gl} style={stillStyle(seed, flip)}>
      <div aria-hidden="true" className={g.canvas}>
        <span className={g.still} />
        <canvas ref={canvasRef} className={g.gl} />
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
  /** Reads the canvas and pane boxes; true when the pane moved or resized. */
  measure: () => boolean;
  resize: () => void;
  draw: (t: number) => void;
  dispose: () => void;
};

function makeRenderer(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  o: { seed: number; bevel: number; bend: number; dots: number; cap: number; flip: boolean },
): Renderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: false });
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
    pane: u("uPane"),
    radius: u("uRadius"),
    bevel: u("uBevel"),
    disp: u("uDisp"),
    cap: u("uCap"),
    dots: u("uDots"),
    lab: u("uLab"),
  };

  // The palette, from the tokens.
  const cs = getComputedStyle(root);
  const lab = new Float32Array(18);
  for (let i = 0; i < 6; i++) {
    const v = cs.getPropertyValue(`--g-${i}`).trim().split(/[\s,]+/).map(Number);
    lab.set(toLab(v.length === 3 && v.every(Number.isFinite) ? v : [20, 20, 30]), i * 3);
  }
  gl.uniform3fv(U.lab, lab);
  gl.uniform1f(U.seed, o.seed);
  gl.uniform1f(U.flip, o.flip ? 1 : 0);
  gl.uniform1f(U.bevel, o.bevel);
  gl.uniform1f(U.disp, o.bend);
  gl.uniform1f(U.cap, o.cap);
  gl.uniform1f(U.dots, o.dots);

  let scale = 1;
  const resize = () => {
    scale = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl!.viewport(0, 0, w, h);
    gl!.uniform2f(U.res, w, h);
    gl!.uniform1f(U.scale, w / Math.max(1, canvas.clientWidth));
  };
  resize();

  let key = "";
  const measure = () => {
    const pane = root.querySelector<HTMLElement>("[data-pane]");
    if (!pane) {
      if (key !== "none") gl!.uniform4f(U.pane, 0, 0, 0, 0);
      const moved = key !== "none";
      key = "none";
      return moved;
    }
    const c = canvas.getBoundingClientRect();
    const p = pane.getBoundingClientRect();
    // The canvas may be drawn at a different size from its box (a scaled
    // ancestor): measure in its own css px.
    const k = canvas.clientWidth / Math.max(1, c.width);
    const x = (p.left - c.left) * k;
    const y = (p.top - c.top) * k;
    const w = p.width * k;
    const h = p.height * k;
    const next = `${x.toFixed(1)},${y.toFixed(1)},${w.toFixed(1)},${h.toFixed(1)}`;
    if (next === key) return false;
    key = next;
    const radius = parseFloat(getComputedStyle(pane).borderTopLeftRadius) || 0;
    gl!.uniform4f(U.pane, x, y, w, h);
    gl!.uniform1f(U.radius, radius * (p.width / Math.max(1, pane.offsetWidth)) * k);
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
