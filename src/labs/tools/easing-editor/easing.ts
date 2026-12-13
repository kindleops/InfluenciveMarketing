/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Easing maths for the easing and spring editor. No dependencies.
 *
 *   - cubic-bezier(): the CSS timing function defined in CSS Easing Functions
 *     Level 1 (https://www.w3.org/TR/css-easing-1/#cubic-bezier-easing-functions).
 *     P0 = (0,0), P3 = (1,1); for an input progress x we solve x(t) = x for
 *     the curve parameter t (Newton's method, bisection as a fallback) and
 *     return y(t).
 *   - linear(): CSS Easing Functions Level 2
 *     (https://www.w3.org/TR/css-easing-2/#the-linear-easing-function): a
 *     list of output values with optional input positions, joined by straight
 *     lines.
 *   - Spring: a damped harmonic oscillator, m·x'' = −k·(x − 1) − c·x',
 *     starting at x = 0 with velocity v0 (progress units per second),
 *     integrated with fourth-order Runge–Kutta at 1 ms steps. The duration is
 *     the time after which the spring stays within 0.001 of rest.
 *   - Simplification: Ramer–Douglas–Peucker on the sampled curve, measuring
 *     vertical (output) error, so every dropped point is within the tolerance
 *     of the straight line that replaces it.
 *
 * Self-contained (no imports) so `node easing.test.mjs` can run it directly.
 */

export type Pt = [number, number];
export type Bezier = [number, number, number, number];

/** y for input progress x on cubic-bezier(x1, y1, x2, y2). */
export function bezierAt(b: Bezier, x: number): number {
  const [x1, y1, x2, y2] = b;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  let t = x;
  for (let i = 0; i < 8; i++) {
    const e = X(t) - x;
    if (Math.abs(e) < 1e-9) return ((ay * t + by) * t + cy) * t;
    const d = dX(t);
    if (Math.abs(d) < 1e-7) break;
    t -= e / d;
  }
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 60; i++) {
    const v = X(t);
    if (Math.abs(v - x) < 1e-9) break;
    if (v < x) lo = t;
    else hi = t;
    t = (lo + hi) / 2;
  }
  return ((ay * t + by) * t + cy) * t;
}

export function sampleBezier(b: Bezier, n = 240): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = i / n;
    return [x, i === 0 ? 0 : i === n ? 1 : bezierAt(b, x)] as Pt;
  });
}

export type SpringParams = { stiffness: number; damping: number; mass: number; velocity: number };
export type Spring = { points: Pt[]; durationMs: number; dampingRatio: number; settled: boolean; peak: number };

const REST = 0.001;

/** Simulates the spring and returns progress samples on a normalised 0..1 time axis. */
export function simulateSpring(p: SpringParams, maxMs = 10000): Spring {
  const { stiffness: k, damping: c, mass: m, velocity: v0 } = p;
  const dt = 0.001;
  const acc = (x: number, v: number) => (-k * (x - 1) - c * v) / m;
  let x = 0;
  let v = v0;
  const xs: number[] = [0];
  let lastOut = 0;
  const steps = Math.round(maxMs / 1000 / dt);
  for (let i = 1; i <= steps; i++) {
    const k1x = v;
    const k1v = acc(x, v);
    const k2x = v + (dt / 2) * k1v;
    const k2v = acc(x + (dt / 2) * k1x, v + (dt / 2) * k1v);
    const k3x = v + (dt / 2) * k2v;
    const k3v = acc(x + (dt / 2) * k2x, v + (dt / 2) * k2v);
    const k4x = v + dt * k3v;
    const k4v = acc(x + dt * k3x, v + dt * k3v);
    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    xs.push(x);
    if (Math.abs(x - 1) > REST || Math.abs(v) * 0.016 > REST) lastOut = i;
  }
  const settled = lastOut < steps;
  const end = Math.max(1, Math.min(steps, lastOut + 1));
  const durationMs = Math.round(end * dt * 1000);
  const N = 480;
  const points: Pt[] = Array.from({ length: N + 1 }, (_, i) => {
    const pos = (i / N) * end;
    const a = Math.floor(pos);
    const f = pos - a;
    const y = a >= end ? 1 : xs[a] + (xs[a + 1] - xs[a]) * f;
    return [i / N, i === N ? 1 : y] as Pt;
  });
  points[0] = [0, 0];
  return { points, durationMs, dampingRatio: c / (2 * Math.sqrt(k * m)), settled, peak: Math.max(...xs.slice(0, end + 1)) };
}

/** Ramer–Douglas–Peucker with vertical distance. Keeps the first and last points. */
export function simplify(points: Pt[], tolerance: number): Pt[] {
  if (points.length <= 2) return points.slice();
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [xa, ya] = points[a];
    const [xb, yb] = points[b];
    let worst = -1;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i];
      const line = xb === xa ? ya : ya + ((yb - ya) * (x - xa)) / (xb - xa);
      const d = Math.abs(y - line);
      if (d > worst) {
        worst = d;
        at = i;
      }
    }
    if (worst > tolerance && at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** Largest vertical gap between the full samples and the polyline through `kept`. */
export function maxError(points: Pt[], kept: Pt[]): number {
  let j = 0;
  let worst = 0;
  for (const [x, y] of points) {
    while (j < kept.length - 2 && kept[j + 1][0] < x) j++;
    const [xa, ya] = kept[j];
    const [xb, yb] = kept[j + 1] ?? kept[j];
    const line = xb === xa ? ya : ya + ((yb - ya) * (x - xa)) / (xb - xa);
    worst = Math.max(worst, Math.abs(y - line));
  }
  return worst;
}

const num = (v: number, d: number) => {
  const r = +v.toFixed(d);
  return Object.is(r, -0) ? "0" : String(r);
};

/** CSS linear() from simplified points: first and last without positions. */
export function toLinearCss(kept: Pt[]): string {
  const parts = kept.map(([x, y], i) => (i === 0 || i === kept.length - 1 ? num(y, 4) : `${num(y, 4)} ${num(x * 100, 2)}%`));
  return `linear(${parts.join(", ")})`;
}

export const toBezierCss = (b: Bezier) => `cubic-bezier(${b.map((v) => num(v, 3)).join(", ")})`;

/**
 * Closest cubic-bezier to a sampled curve (least squares on output values,
 * coordinate descent from a few starting curves). Used only as the fallback
 * for browsers without linear(); a bezier cannot oscillate, so springs with
 * bounce are approximated by their overall shape.
 */
export function fitBezier(points: Pt[]): { b: Bezier; maxErr: number } {
  const sample = points.filter((_, i) => i % 8 === 0);
  const cost = (b: Bezier) => {
    let s = 0;
    for (const [x, y] of sample) {
      const d = bezierAt(b, x) - y;
      s += d * d;
    }
    return s;
  };
  const starts: Bezier[] = [
    [0.16, 1, 0.3, 1],
    [0.2, 1, 0.2, 1],
    [0.3, 1.3, 0.4, 1],
    [0.4, 0, 0.2, 1],
    [0.65, 0, 0.35, 1],
  ];
  let best = starts[0];
  let bestCost = cost(best);
  for (const s0 of starts) {
    let b = s0.slice() as Bezier;
    let cb = cost(b);
    let step = 0.1;
    while (step > 0.0005) {
      let improved = false;
      for (let i = 0; i < 4; i++) {
        for (const dir of [1, -1]) {
          const t = b.slice() as Bezier;
          t[i] += dir * step;
          if (i === 0 || i === 2) t[i] = Math.min(1, Math.max(0, t[i]));
          else t[i] = Math.min(2.5, Math.max(-1.5, t[i]));
          const ct = cost(t);
          if (ct < cb) {
            b = t;
            cb = ct;
            improved = true;
          }
        }
      }
      if (!improved) step /= 2;
    }
    if (cb < bestCost) {
      best = b;
      bestCost = cb;
    }
  }
  const rounded = best.map((v) => +v.toFixed(3)) as Bezier;
  let maxErr = 0;
  for (const [x, y] of points) maxErr = Math.max(maxErr, Math.abs(bezierAt(rounded, x) - y));
  return { b: rounded, maxErr };
}

/** Self-test. Returns one row per check. */
export function selfTest(): { name: string; ok: boolean; got: string; want: string }[] {
  const rows: { name: string; ok: boolean; got: string; want: string }[] = [];
  const near = (name: string, got: number, want: number, tol: number) => rows.push({ name, ok: Math.abs(got - want) <= tol, got: got.toFixed(6), want: String(want) });

  // cubic-bezier(0, 0, 1, 1) is the identity.
  near("cubic-bezier(0,0,1,1) at 0.3", bezierAt([0, 0, 1, 1], 0.3), 0.3, 1e-6);
  // ease = cubic-bezier(0.25, 0.1, 0.25, 1); at x = 0.5, y ≈ 0.8024 (by direct solve of the cubic).
  near("ease at 0.5", bezierAt([0.25, 0.1, 0.25, 1], 0.5), 0.80240017, 5e-5);
  // Symmetry: ease-in-out (0.42,0,0.58,1) gives y(0.5) = 0.5 and y(x) + y(1−x) = 1.
  near("ease-in-out at 0.5", bezierAt([0.42, 0, 0.58, 1], 0.5), 0.5, 1e-6);
  near("ease-in-out symmetry", bezierAt([0.42, 0, 0.58, 1], 0.2) + bezierAt([0.42, 0, 0.58, 1], 0.8), 1, 1e-6);

  // Critically damped spring from rest: x(t) = 1 − (1 + ωt)·e^(−ωt), ω = √(k/m).
  const k = 200;
  const m = 1;
  const w = Math.sqrt(k / m);
  const cd = simulateSpring({ stiffness: k, damping: 2 * w, mass: m, velocity: 0 });
  let worst = 0;
  // The last sample is snapped to exactly 1 by design (the spring is within 0.001 of rest there).
  for (const [u, y] of cd.points.slice(0, -1)) {
    const t = (u * cd.durationMs) / 1000;
    worst = Math.max(worst, Math.abs(y - (1 - (1 + w * t) * Math.exp(-w * t))));
  }
  near("critically damped spring vs analytic", worst, 0, 2e-4);
  rows.push({ name: "damping ratio of critical damping is 1", ok: Math.abs(cd.dampingRatio - 1) < 1e-9, got: cd.dampingRatio.toFixed(6), want: "1" });

  // Underdamped: x(t) = 1 − e^(−ζωt)(cos ωd t + ζω/ωd sin ωd t).
  const c = 10;
  const ud = simulateSpring({ stiffness: k, damping: c, mass: m, velocity: 0 });
  const z = c / (2 * Math.sqrt(k * m));
  const wd = w * Math.sqrt(1 - z * z);
  worst = 0;
  for (const [u, y] of ud.points.slice(0, -1)) {
    const t = (u * ud.durationMs) / 1000;
    worst = Math.max(worst, Math.abs(y - (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t)))));
  }
  near("underdamped spring vs analytic", worst, 0, 2e-4);
  near("underdamped overshoot peak, 1 + e^(−ζπ/√(1−ζ²))", ud.peak, 1 + Math.exp((-z * Math.PI) / Math.sqrt(1 - z * z)), 1e-3);

  // Simplification stays within tolerance.
  for (const tol of [0.001, 0.005, 0.02]) {
    const kept = simplify(ud.points, tol);
    const e = maxError(ud.points, kept);
    rows.push({ name: `simplify within ${tol} (${kept.length} points)`, ok: e <= tol + 1e-12, got: e.toFixed(6), want: `≤ ${tol}` });
  }
  const lin = toLinearCss(simplify(sampleBezier([0, 0, 1, 1]), 0.001));
  rows.push({ name: "a straight line simplifies to linear(0, 1)", ok: lin === "linear(0, 1)", got: lin, want: "linear(0, 1)" });

  // Fitting a bezier to a sampled bezier recovers it closely.
  const fit = fitBezier(sampleBezier([0.16, 1, 0.3, 1]));
  near("fit recovers cubic-bezier(0.16, 1, 0.3, 1)", fit.maxErr, 0, 0.01);
  return rows;
}
