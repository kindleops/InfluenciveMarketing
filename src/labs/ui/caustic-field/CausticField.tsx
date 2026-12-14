"use client";

/*
 * Caustic field · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A procedural background of light caustics, as on the floor of a pool or
 * under a glass of water. Written from first principles; no shader code is
 * borrowed. Provenance of the techniques:
 *
 * - The surface is a sum of twelve plane waves (a standard spectral model of
 *   water), each moving at the deep-water dispersion relation ω = √(g·k), so
 *   long waves travel faster than short ones, as they do on real water.
 * - Light refracting through the surface is displaced in proportion to the
 *   surface slope. Where neighbouring rays converge, the floor brightens by
 *   the inverse of the ray map's Jacobian determinant (energy conservation;
 *   the classical optics of caustics, as in M. V. Berry and J. F. Nye's work
 *   on natural focusing). The Hessian of a sum of sines is exact, so no
 *   derivatives are estimated.
 * - Dispersion: the three colour channels use slightly different refraction
 *   depths, so caustic lines split into a narrow spectrum at their edges.
 * - Interleaved gradient noise (J. Jimenez, 2014) dithers the dark tones.
 * - Ripples (`ripples`): a touch or click on the field's container drops a
 *   ring-shaped wave packet into the same surface. Its Hessian is written in
 *   polar form, h''·uuᵀ + (h'/r)·(I − uuᵀ), with the short-wave
 *   approximation h'' ≈ −k²h, so the ring focuses light exactly as the
 *   ambient waves do. It spreads, weakens and is gone within three seconds.
 *
 * Behaviour, from @/labs/lib/ascervon-gpu: a CSS poster first, the canvas
 * revealed on its first frame, paused off screen and in hidden tabs, one
 * still frame under reduced motion or `still`, a frame-rate cap. Decorative:
 * aria-hidden. Wave phases are advanced on the CPU and wrapped, so long
 * sessions keep full precision on mobile GPUs.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createGpuSurface } from "@/labs/lib/ascervon-gpu";
import s from "./caustic-field.module.css";

export type CausticFieldProps = {
  /** Deep colour, the floor in shadow (hex). */
  ink?: string;
  /** Colour of the focused light (hex). */
  light?: string;
  /** Typical wavelength of the surface, in CSS pixels. */
  scale?: number;
  /** Time multiplier; 1 is a calm pool. */
  speed?: number;
  /** Brightness of the caustic light. */
  intensity?: number;
  /** Depth of the floor below the surface: higher focuses sharper, tighter lines. */
  focus?: number;
  /** Spectral split at the edges of the lines, 0 to 1. */
  dispersion?: number;
  /** Any integer: a different, repeatable surface. */
  seed?: number;
  /** Render one still frame. Reduced motion always does. */
  still?: boolean;
  /** Seconds into the motion at which the still frame is taken. */
  stillTime?: number;
  /** Frame-rate cap for the ambient motion. */
  fps?: number;
  /** Let a touch, click or passing pointer on the field's container send ripples across it. Off under reduced motion and `still`. */
  ripples?: boolean;
  /** Centre of the pool of light, as fractions of the field's width and height. Default: off the top-left corner, Ascervon's one light. */
  lightPosition?: readonly [number, number];
  className?: string;
  style?: CSSProperties;
};

const WAVES = 12;
const RIPPLES = 4;
const TAU = Math.PI * 2;

const FRAG = `precision highp float;
uniform vec2 u_res;
uniform vec2 u_css;
uniform vec4 u_w[${WAVES}];
uniform vec3 u_ink;
uniform vec3 u_light;
uniform float u_gain;
uniform float u_disp;
uniform vec2 u_pool;
uniform vec4 u_r[${RIPPLES}];
uniform float u_rk;
void main() {
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_res * u_css;
  // Hessian of the height field, already scaled by depth / normalisation.
  float xx = 0.0, xy = 0.0, yy = 0.0;
  for (int i = 0; i < ${WAVES}; i++) {
    vec4 w = u_w[i];
    float k2 = dot(w.xy, w.xy);
    float a = w.z * sin(dot(w.xy, p) + w.w) / k2;
    xx += a * w.x * w.x;
    xy += a * w.x * w.y;
    yy += a * w.y * w.y;
  }
  // Ripples: x, y (CSS px), distance travelled (px), amplitude.
  for (int i = 0; i < ${RIPPLES}; i++) {
    vec4 r = u_r[i];
    if (r.w <= 0.0) continue;
    vec2 d = p - r.xy;
    float dist = length(d) + 1e-3;
    vec2 u = d / dist;
    float x = dist - r.z;
    float env = r.w * exp(-x * x * u_rk * u_rk * 0.045) / sqrt(1.0 + dist * u_rk * 0.12);
    float c1 = -env * cos(u_rk * x);
    float c2 = -env * sin(u_rk * x) / max(u_rk * dist, 1.0);
    xx += c1 * u.x * u.x + c2 * (1.0 - u.x * u.x);
    xy += (c1 - c2) * u.x * u.y;
    yy += c1 * u.y * u.y + c2 * (1.0 - u.y * u.y);
  }
  // Jacobian determinant of the ray map, per colour channel.
  vec3 m = vec3(1.0 - u_disp, 1.0, 1.0 + u_disp);
  vec3 det = (1.0 + m * xx) * (1.0 + m * yy) - m * m * xy * xy;
  vec3 e = 1.0 / (abs(det) + 0.016);
  vec3 c = e * e * 0.016 * u_gain;
  c = c / (1.0 + c);
  // One light from the top left, as across Ascervon.
  vec2 uv = p / max(u_css.x, u_css.y);
  float pool = 0.5 + 0.5 * smoothstep(1.25, 0.0, length(uv - u_pool * u_css / max(u_css.x, u_css.y)));
  vec3 col = u_ink + u_light * c * pool;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  gl_FragColor = vec4(col + (n - 0.5) / 255.0, 1.0);
}`;

function rgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const v = m ? parseInt(m[1], 16) : 0;
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

/** Twelve waves from a seed: direction, wavenumber, curvature share and starting phase. */
function waves(seed: number, scale: number) {
  let st = (Math.abs(Math.round(seed)) * 2654435761 + 1013904223) >>> 0 || 1;
  const rnd = () => {
    // xorshift32 (Marsaglia, 2003)
    st ^= st << 13;
    st >>>= 0;
    st ^= st >>> 17;
    st ^= st << 5;
    st >>>= 0;
    return st / 4294967296;
  };
  const base = rnd() * TAU;
  const out = [];
  let total = 0;
  for (let i = 0; i < WAVES; i++) {
    const angle = base + i * 2.39996 + (rnd() - 0.5) * 0.6; // golden-angle spread
    const length = scale * (0.45 + 1.1 * rnd());
    const k = TAU / Math.max(8, length);
    const curvature = Math.pow(length / scale, -0.5) * (0.6 + 0.8 * rnd()); // short waves bend light most
    total += (curvature * curvature) / 2;
    out.push({ kx: Math.cos(angle) * k, ky: Math.sin(angle) * k, curvature, omega: Math.sqrt(k * scale) * 0.9, phase: rnd() * TAU });
  }
  // Scaled so the summed curvature has an RMS of 0.5: `focus` 1 sits at
  // the edge of folding, where caustic lines begin.
  return out.map((w) => ({ ...w, curvature: (0.5 * w.curvature) / Math.sqrt(total) }));
}

export function CausticField({
  ink = "#07090b",
  light = "#f2e7cf",
  scale = 260,
  speed = 0.35,
  intensity = 1,
  focus = 2.4,
  dispersion = 0.12,
  seed = 7,
  still = false,
  stillTime = 4.2,
  fps = 30,
  ripples = false,
  lightPosition,
  className,
  style,
}: CausticFieldProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const lx = lightPosition?.[0] ?? 0.12;
  const ly = lightPosition?.[1] ?? -0.05;
  const params = useRef({ ink, light, scale, speed, intensity, focus, dispersion, seed, still, stillTime, lx, ly });
  const drops = useRef<{ x: number; y: number; at: number; amp: number }[]>([]);
  const table = useRef(waves(seed, scale));
  const clock = useRef({ t: stillTime, last: 0 });
  const redraw = useRef<() => void>(() => {});

  // Read every frame through a ref, so changing a prop never rebuilds the GL context.
  useEffect(() => {
    const prev = params.current;
    params.current = { ink, light, scale, speed, intensity, focus, dispersion, seed, still, stillTime, lx, ly };
    if (prev.seed !== seed || prev.scale !== scale) table.current = waves(seed, scale);
    redraw.current();
  }, [ink, light, scale, speed, intensity, focus, dispersion, seed, still, stillTime, lx, ly]);

  // Ripples: listen on the container the field fills (the field itself ignores the pointer).
  useEffect(() => {
    const host = canvas.current?.parentElement?.parentElement;
    if (!ripples || !host) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastAt = 0;
    let lastX = -1e4;
    let lastY = -1e4;
    const drop = (e: PointerEvent, amp: number) => {
      const el = canvas.current;
      if (!el || params.current.still || reduced.matches) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      const now = performance.now();
      if (amp < 1 && (now - lastAt < 160 || Math.hypot(x - lastX, y - lastY) < params.current.scale * 0.22)) return;
      lastAt = now;
      lastX = x;
      lastY = y;
      drops.current = [...drops.current.slice(1 - RIPPLES), { x, y, at: now, amp }];
    };
    const down = (e: PointerEvent) => drop(e, 1);
    const move = (e: PointerEvent) => e.pointerType === "mouse" && drop(e, 0.45);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointermove", move);
    return () => {
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      drops.current = [];
    };
  }, [ripples]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const surface = createGpuSurface(el, {
      fragment: FRAG,
      maxDpr: 1.5,
      fps,
      still,
      stillTime,
      onReady: () => setReady(true),
      onLost: () => setReady(false),
      uniforms: () => {
        const p = params.current;
        const c = clock.current;
        const now = performance.now();
        if (p.still || reduced.matches) c.t = p.stillTime;
        else if (c.last) c.t += Math.min(0.1, (now - c.last) / 1000) * p.speed;
        c.last = now;
        const u: Record<string, number | number[]> = {
          u_css: [el.clientWidth || 1, el.clientHeight || 1],
          u_ink: rgb(p.ink),
          u_light: rgb(p.light),
          u_gain: p.intensity,
          u_disp: Math.min(1, Math.max(0, p.dispersion)) * 0.12,
          u_pool: [p.lx, p.ly],
          u_rk: TAU / Math.max(24, p.scale * 0.32),
        };
        const live = drops.current.filter((d) => now - d.at < 3200);
        drops.current = live;
        for (let i = 0; i < RIPPLES; i++) {
          const d = live[i];
          const age = d ? (now - d.at) / 1000 : 0;
          // Travels about one wavelength of the surface each second; fades as it spreads.
          u[`u_r[${i}]`] = d && !p.still && !reduced.matches ? [d.x, d.y, 12 + age * p.scale * 1.1, d.amp * p.focus * 0.42 * Math.exp(-age * 1.15)] : [0, 0, 0, 0];
        }
        table.current.forEach((w, i) => {
          const ph = w.phase - w.omega * c.t;
          // Wrapped on the CPU: the GPU only ever sees small angles.
          u[`u_w[${i}]`] = [w.kx, w.ky, w.curvature * p.focus, ph - TAU * Math.floor(ph / TAU)];
        });
        return u;
      },
    });
    redraw.current = () => surface?.redraw();
    return () => {
      redraw.current = () => {};
      surface?.dispose();
    };
  }, [fps, still, stillTime]);

  const [ir, ig, ib] = rgb(ink).map((v) => Math.round(v * 255));
  const [lr, lg, lb] = rgb(light).map((v) => Math.round(v * 255));
  const vars = {
    "--cf-ink": `rgb(${ir} ${ig} ${ib})`,
    "--cf-glow": `rgb(${lr} ${lg} ${lb} / ${(0.16 * Math.min(2, intensity)).toFixed(3)})`,
    "--cf-glow-2": `rgb(${lr} ${lg} ${lb} / ${(0.06 * Math.min(2, intensity)).toFixed(3)})`,
    ...style,
  } as CSSProperties;

  return (
    <div className={[s.root, className].filter(Boolean).join(" ")} style={vars} aria-hidden="true" data-ready={ready ? "" : undefined}>
      <canvas ref={canvas} className={s.canvas} />
    </div>
  );
}
