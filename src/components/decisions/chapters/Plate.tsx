/*
 * One plate of optical glass, seen from slightly above: a thick rounded
 * slab put through a real camera, so its walls, its rim and the far edge
 * seen through its face all agree. It is drawn once per picture (PlateDefs)
 * and laid as often as the picture has layers (Plate). The glass takes its
 * colors from the ground it stands on (drawings.module.css, --g-*).
 */

type V3 = [number, number, number];
type V2 = [number, number];

const [LONG, DEEP, THICK, ROUND] = [10, 7.4, 0.42, 0.8];
const YAW = -0.5;
const PITCH = 0.5;
const FAR = 26;
const SCALE = 1180;

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const right: V3 = [Math.cos(YAW), 0, Math.sin(YAW)];
const ahead: V3 = [-Math.sin(YAW) * Math.cos(PITCH), -Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH)];
const up: V3 = [-Math.sin(YAW) * Math.sin(PITCH), Math.cos(PITCH), Math.cos(YAW) * Math.sin(PITCH)];
const eye: V3 = [-ahead[0] * FAR, -ahead[1] * FAR, -ahead[2] * FAR];
const see = (p: V3): V2 => {
  const d: V3 = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]];
  const z = dot(d, ahead);
  return [(dot(d, right) / z) * SCALE, (-dot(d, up) / z) * SCALE];
};

/* The outline, corner by corner: STEPS short walls to a corner, then a long flat one. */
const outline: { x: number; z: number }[] = [];
const STEPS = 9;
(
  [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ] as const
).forEach(([sx, sz, q]) => {
  for (let k = 0; k <= STEPS; k++) {
    const a = ((q + k / STEPS) * Math.PI) / 2;
    outline.push({ x: sx * (LONG / 2 - ROUND) + Math.cos(a) * ROUND, z: sz * (DEEP / 2 - ROUND) + Math.sin(a) * ROUND });
  }
});

const top = outline.map((p) => see([p.x, THICK, p.z]));
const foot = outline.map((p) => see([p.x, 0, p.z]));
const xs = [...top, ...foot].map((p) => p[0]);
const ys = [...top, ...foot].map((p) => p[1]);
const [x0, y0] = [Math.min(...xs) - 6, Math.min(...ys) - 6];
/** Width and height of the drawing, before its shadow. */
const [W, H] = [Math.ceil(Math.max(...xs) - x0 + 6), Math.ceil(Math.max(...ys) - y0 + 6)];
const f = (n: number) => +n.toFixed(1);
const pt = ([x, y]: V2) => `${f(x - x0)} ${f(y - y0)}`;
const closed = (ps: V2[]) => `M${ps.map(pt).join("L")}Z`;
const open = (ps: V2[]) => `M${ps.map(pt).join("L")}`;

const n = outline.length;
const walls = outline.map((p, i) => {
  const j = (i + 1) % n;
  const q = outline[j];
  const mid: V3 = [(p.x + q.x) / 2, THICK / 2, (p.z + q.z) / 2];
  const nx = q.z - p.z;
  const nz = -(q.x - p.x);
  const l = Math.hypot(nx, nz);
  const view: V3 = [eye[0] - mid[0], eye[1] - mid[1], eye[2] - mid[2]];
  const front = (nx / l) * view[0] + (nz / l) * view[2] > 0;
  return { front, i, j };
});
/* The corners one can see catch the light where they turn. */
const corners = [0, 1, 2, 3].flatMap((q) => {
  const seen = walls.filter((w) => w.front && w.i % (STEPS + 1) < STEPS && Math.floor(w.i / (STEPS + 1)) === q);
  if (!seen.length) return [];
  const edge = [seen[0].i, ...seen.map((w) => w.j)];
  const ps = edge.map((k) => top[k]);
  return [{ q, d: closed([...ps, ...edge.map((k) => foot[k]).reverse()]), from: f(ps[0][0] - x0), to: f(ps[ps.length - 1][0] - x0) }];
});
/** The visible run of an edge, from its first wall to its last. */
const run = (front: boolean, edge: V2[]) => {
  const start = walls.findIndex((w, k) => w.front === front && walls[(k + n - 1) % n].front !== front);
  const ps: V2[] = [edge[walls[start].i]];
  for (let k = start; walls[k % n].front === front; k++) ps.push(edge[walls[k % n].j]);
  return ps;
};
const band = (front: boolean) => closed([...run(front, top), ...run(front, foot).reverse()]);
/* A sheet of light on the face, the reflection of a tall window. */
const glare = (a: number, b: number) => closed([see([a, THICK, -DEEP]), see([b, THICK, -DEEP]), see([b - 3.4, THICK, DEEP]), see([a - 3.4, THICK, DEEP])]);

export const PLATE_RATIO = `${W} / ${H}`;
const VIEW = `0 0 ${W} ${H}`;
const nearest = run(true, top);
const [first, last] = [nearest[0][0] - x0, nearest[nearest.length - 1][0] - x0];

export function PlateDefs({ id }: { id: string }) {
  const u = (k: string) => `url(#${id}-${k})`;
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <clipPath id={`${id}-face`}>
          <path d={closed(top)} />
        </clipPath>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0.55">
          <stop offset="0" style={{ stopColor: "var(--g-lit)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--g-body)" }} />
          <stop offset="0.86" style={{ stopColor: "var(--g-deep)" }} />
          <stop offset="1" style={{ stopColor: "var(--g-warm)" }} />
        </linearGradient>
        <linearGradient id={`${id}-wall`} gradientUnits="userSpaceOnUse" x1={f(last)} y1="0" x2={f(first)} y2="0">
          <stop offset="0" style={{ stopColor: "var(--g-w0)" }} />
          <stop offset="0.2" style={{ stopColor: "var(--g-w1)" }} />
          <stop offset="0.33" style={{ stopColor: "var(--g-w2)" }} />
          <stop offset="0.37" style={{ stopColor: "var(--g-w3)" }} />
          <stop offset="0.42" style={{ stopColor: "var(--g-w1)" }} />
          <stop offset="0.74" style={{ stopColor: "var(--g-w2)" }} />
          <stop offset="0.93" style={{ stopColor: "var(--g-w4)" }} />
          <stop offset="1" style={{ stopColor: "var(--g-w0)" }} />
        </linearGradient>
        <linearGradient id={`${id}-glare`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--g-glare)", stopOpacity: 0.95 }} />
          <stop offset="1" style={{ stopColor: "var(--g-glare)", stopOpacity: 0.12 }} />
        </linearGradient>
        {corners.map((c) => (
          <linearGradient key={c.q} id={`${id}-corner${c.q}`} gradientUnits="userSpaceOnUse" x1={c.from} y1="0" x2={c.to} y2="0">
            <stop offset="0" style={{ stopColor: "var(--g-glare)", stopOpacity: 0 }} />
            <stop offset="0.45" style={{ stopColor: "var(--g-glare)", stopOpacity: 0.55 }} />
            <stop offset="1" style={{ stopColor: "var(--g-glare)", stopOpacity: 0 }} />
          </linearGradient>
        ))}
        <filter id={`${id}-soft`} x="-20%" y="-40%" width="140%" height="190%">
          <feGaussianBlur stdDeviation="15" />
        </filter>
        <g id={`${id}-shade`}>
          <path d={closed(foot)} transform="translate(10 46)" filter={u("soft")} style={{ fill: "var(--g-shadow)" }} />
        </g>
        <g id={`${id}-glass`}>
          <path d={closed(foot)} style={{ fill: "var(--g-under)" }} />
          <path d={band(false)} style={{ fill: "var(--g-back)" }} />
          <path d={open(run(false, foot))} fill="none" strokeWidth="1.4" style={{ stroke: "var(--g-inner)" }} />
          <path d={closed(top)} fill={u("body")} />
          <path d={open(run(true, foot))} transform="translate(0 -9)" fill="none" strokeWidth="7" strokeLinejoin="round" clipPath={u("face")} style={{ stroke: "var(--g-bend)" }} />
        </g>
        <g id={`${id}-light`}>
          <g clipPath={u("face")}>
            <path d={glare(-1.1, 1.5)} fill={u("glare")} />
            <path d={glare(2, 2.5)} fill={u("glare")} />
          </g>
        </g>
        <g id={`${id}-edge`}>
          <path d={band(true)} fill={u("wall")} />
          {corners.map((c) => (
            <path key={c.q} d={c.d} fill={u(`corner${c.q}`)} />
          ))}
          <path d={open(run(true, foot))} fill="none" strokeWidth="1.2" style={{ stroke: "var(--g-foot)" }} />
          <path d={open(run(true, foot))} transform="translate(0 -5)" fill="none" strokeWidth="2.2" style={{ stroke: "var(--g-core)" }} />
          <path d={closed(top)} fill="none" strokeWidth="1.1" style={{ stroke: "var(--g-rim)" }} />
          <path d={open(run(true, top))} fill="none" strokeWidth="2" strokeLinecap="round" style={{ stroke: "var(--g-lip)" }} />
        </g>
      </defs>
    </svg>
  );
}

export function Plate({ id, className, light }: { id: string; className: string; light: string }) {
  return (
    <svg className={className} viewBox={VIEW} style={{ aspectRatio: PLATE_RATIO }} aria-hidden="true">
      <use href={`#${id}-shade`} />
      <use href={`#${id}-glass`} />
      <use href={`#${id}-light`} className={light} />
      <use href={`#${id}-edge`} />
    </svg>
  );
}
