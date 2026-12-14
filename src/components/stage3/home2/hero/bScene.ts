/* Hero B's monolith, rebuilt for the revised homepage. Loaded only through a
   dynamic import from HeroB, after first paint, on capable devices without
   reduced motion.

   Same object as Stage 3 (black chrome plates in a machined titanium frame
   around a crystal core) but no longer abstract:
     BUILD     the plates fly in and seat row by row, and their faces are the
               tiles of a working web app: the software assembles on the face;
     AUTOMATE  the app dims, cobalt workflow paths route through the grooves
               between the plates and junctions light as work reaches them;
     GROW      the plates turn like louvres and the core shows the demand
               dashboard, its curve drawn left to right.

   Cost is kept low on purpose (the Stage 3 version blocked the main thread
   under software rendering): matcap materials instead of a PMREM studio and
   physical transmission, every texture drawn once at start, reveals done in
   shaders by uniforms, no per-frame allocation. The caller compiles with
   compileAsync before the first draw. */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type MonoParams = { build: number; automate: number; grow: number; reveal: number; dim: number };
export type Fonts = { sans: string; mono: string };

export type MonolithB = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  resize(w: number, h: number, dpr: number): void;
  frame(dt: number, target: MonoParams, pointer: { x: number; y: number }): void;
  snap(target: MonoParams): void;
  project(pts: [number, number, number][]): [number, number][];
  dispose(): void;
};

// ---------------------------------------------------------------- geometry
const W = 1.62;
const H = 4.3;
const D = 0.44;
const RAIL = 0.11;
const CAP = 0.17;
const GAP = 0.032;
const COLS = 3;
const ROWS = 10;
const innerW = W - RAIL * 2;
const innerH = H - CAP * 2;
const PW = (innerW - GAP * (COLS + 1)) / COLS;
const PH = (innerH - GAP * (ROWS + 1)) / ROWS;
const PLATE_Z = D / 2 - 0.045;
const FACE_Z = D / 2 - 0.005;
export const WORK_W = innerW - 0.06;
export const WORK_H = WORK_W * 0.625;
export const WORK_Y = 0.36;
const LENS_PARK = innerW / 2 + 0.06;

export const plateX = (c: number) => -innerW / 2 + GAP + PW / 2 + c * (PW + GAP);
export const plateY = (r: number) => -innerH / 2 + GAP + PH / 2 + r * (PH + GAP);
const grooveX = (k: number) => -innerW / 2 + GAP / 2 + k * (PW + GAP);
const grooveY = (k: number) => -innerH / 2 + GAP / 2 + k * (PH + GAP);

// Workflow paths through the groove grid (column groove 0..3, row groove 0..10).
// They run top to bottom, the way the run reads on the face.
export const PATHS: [number, number][][] = [
  [[1, 10], [1, 8], [2, 8], [2, 6], [1, 6], [1, 4], [2, 4], [2, 2], [1, 2], [1, 0]],
  [[3, 9], [3, 7], [2, 7], [2, 6]],
  [[0, 7], [0, 5], [1, 5], [1, 4]],
  [[2, 4], [3, 4], [3, 3]],
];
export const junction = (gx: number, gy: number): [number, number, number] => [grooveX(gx), grooveY(gy), FACE_Z];

const COBALT = new THREE.Color("#3d6bff");
const Y_AXIS = new THREE.Vector3(0, 1, 0);

function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

// ---------------------------------------------------------------- textures
function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** A thin cobalt ring at the lower edge of a matcap disc: light from below. */
function rimRing(a: number) {
  const [c, g] = canvas(256, 256);
  const r = g.createRadialGradient(128, 128, 96, 128, 128, 128);
  r.addColorStop(0, "rgba(61,107,255,0)");
  r.addColorStop(0.75, `rgba(61,107,255,${a})`);
  r.addColorStop(1, "rgba(61,107,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = "destination-in";
  const m = g.createLinearGradient(0, 120, 40, 256);
  m.addColorStop(0, "rgba(0,0,0,0)");
  m.addColorStop(1, "rgba(0,0,0,1)");
  g.fillStyle = m;
  g.fillRect(0, 0, 256, 256);
  return c;
}

/** Black chrome: a dark mirror that reads by its strip reflections. */
function chromeMatcap() {
  const [c, g] = canvas(256, 256);
  const base = g.createRadialGradient(118, 104, 10, 128, 128, 128);
  base.addColorStop(0, "#1b1d22");
  base.addColorStop(0.7, "#0b0c0f");
  base.addColorStop(0.93, "#24262c");
  base.addColorStop(1, "#050506");
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  // softbox strips: whichever way a face turns, a hard-edged highlight crosses it
  const strip = (x: number, w: number, a: number) => {
    const s = g.createLinearGradient(x - w, 0, x + w, 0);
    s.addColorStop(0, "rgba(255,255,255,0)");
    s.addColorStop(0.35, `rgba(235,238,245,${a})`);
    s.addColorStop(0.65, `rgba(235,238,245,${a})`);
    s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s;
    g.fillRect(x - w, 0, w * 2, 256);
  };
  strip(52, 12, 0.55);
  strip(162, 7, 0.22);
  strip(204, 16, 0.42);
  // horizon line and overhead box
  const top = g.createLinearGradient(0, 14, 0, 70);
  top.addColorStop(0, "rgba(255,255,255,0.7)");
  top.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = top;
  g.fillRect(40, 10, 176, 60);
  // cobalt rim from below: the identity lives in the edges
  g.globalCompositeOperation = "lighter";
  g.drawImage(rimRing(0.85), 0, 0);
  // keep the outside of the disc dark
  g.globalCompositeOperation = "destination-in";
  g.beginPath();
  g.arc(128, 128, 127, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Machined titanium: warm grey, broad soft highlights. */
function titaniumMatcap() {
  const [c, g] = canvas(256, 256);
  const base = g.createRadialGradient(96, 80, 6, 128, 128, 132);
  base.addColorStop(0, "#c9c6bf");
  base.addColorStop(0.28, "#76736d");
  base.addColorStop(0.55, "#3a3936");
  base.addColorStop(0.8, "#24231f");
  base.addColorStop(0.92, "#8d8a83");
  base.addColorStop(1, "#1a1917");
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const strip = (x: number, w: number, a: number) => {
    const s = g.createLinearGradient(x - w, 0, x + w, 0);
    s.addColorStop(0, "rgba(255,255,255,0)");
    s.addColorStop(0.5, `rgba(255,250,240,${a})`);
    s.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = s;
    g.fillRect(x - w, 0, w * 2, 256);
  };
  strip(62, 18, 0.32);
  strip(190, 22, 0.28);
  g.globalCompositeOperation = "lighter";
  g.drawImage(rimRing(0.45), 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The web app the plates assemble: a tall requests console, drawn once. */
function appScreen(f: Fonts) {
  const LW = 420;
  const LH = Math.round(LW * (innerH / innerW));
  const S = 1.4;
  const [c, g] = canvas(Math.round(LW * S), Math.round(LH * S));
  g.scale(S, S);
  const sans = (w: number, px: number) => `${w} ${px}px ${f.sans}`;
  const mono = (px: number) => `400 ${px}px ${f.mono}`;
  g.fillStyle = "#0b0d12";
  g.fillRect(0, 0, LW, LH);
  const bg = g.createLinearGradient(0, 0, 0, LH);
  bg.addColorStop(0, "rgba(61,107,255,0.10)");
  bg.addColorStop(0.4, "rgba(61,107,255,0)");
  bg.addColorStop(1, "rgba(61,107,255,0.08)");
  g.fillStyle = bg;
  g.fillRect(0, 0, LW, LH);
  const card = (x: number, y: number, w: number, h: number, fill = "rgba(255,255,255,0.045)") => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.08)";
    g.lineWidth = 1;
    g.stroke();
  };
  // header
  g.fillStyle = "#f2f1ed";
  g.font = sans(700, 26);
  g.fillText("Halden", 22, 50);
  g.fillStyle = "#8fa8ff";
  g.font = sans(500, 17);
  g.fillText("Requests", 128, 49);
  g.fillStyle = "#2f5bff";
  g.beginPath();
  g.arc(390, 42, 13, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.08)";
  g.fillRect(0, 78, LW, 1);
  // tabs
  g.font = sans(500, 17);
  ["Inbox", "Accounts", "Calls", "Reports"].forEach((t, k) => {
    g.fillStyle = k === 0 ? "#f2f1ed" : "#7b7a75";
    g.fillText(t, 22 + k * 96, 112);
  });
  g.fillStyle = "#8fa8ff";
  g.fillRect(22, 122, 44, 2);
  // KPI tiles
  const kpi = [
    ["Open requests", "12", "#f2f1ed"],
    ["Median reply", "3 min", "#f2f1ed"],
    ["Booked this week", "14", "#3fc38a"],
    ["Waiting on a person", "1", "#f0ad3c"],
  ];
  kpi.forEach(([k, v, col], j) => {
    const x = 18 + (j % 2) * 196;
    const y = 146 + Math.floor(j / 2) * 102;
    card(x, y, 186, 90);
    g.fillStyle = "#8d8a84";
    g.font = sans(500, 15);
    g.fillText(k, x + 14, y + 30);
    g.fillStyle = col;
    g.font = sans(700, 34);
    g.fillText(v, x + 14, y + 72);
  });
  // list
  g.fillStyle = "#f2f1ed";
  g.font = sans(600, 20);
  g.fillText("Inbox", 22, 384);
  g.fillStyle = "#7b7a75";
  g.font = sans(500, 15);
  g.fillText("Sorted by intent", 290, 384);
  const rows = [
    ["Brindlemoor", "Demo request · search", "Booked", "#3fc38a"],
    ["Lumen Freight", "Pricing question", "Replied", "#8fa8ff"],
    ["Varnholt Labs", "Refund over limit", "Waiting", "#f0ad3c"],
    ["Aldmere Supply", "Integration question", "Replied", "#8fa8ff"],
    ["Kestrel Row", "Demo request · paid", "Booked", "#3fc38a"],
    ["Orrin & Hale", "Support · login", "Resolved", "#3fc38a"],
  ];
  rows.forEach(([a, b, st, col], k) => {
    const y = 404 + k * 70;
    card(18, y, 384, 60);
    g.fillStyle = "#ecebe6";
    g.font = sans(600, 17);
    g.fillText(a, 34, y + 26);
    g.fillStyle = "#8d8a84";
    g.font = sans(400, 15);
    g.fillText(b, 34, y + 47);
    g.fillStyle = col;
    g.font = sans(600, 15);
    const w = g.measureText(st).width;
    g.fillText(st, 386 - w, y + 36);
    g.beginPath();
    g.arc(386 - w - 12, y + 31, 4, 0, Math.PI * 2);
    g.fill();
  });
  // chart
  const cy = 846;
  card(18, cy, 384, 200);
  g.fillStyle = "#8d8a84";
  g.font = sans(500, 15);
  g.fillText("Qualified requests per week", 34, cy + 30);
  const pts = [14, 16, 15, 17, 18, 24, 31, 38, 47];
  g.beginPath();
  pts.forEach((v, k) => {
    const x = 34 + (k / (pts.length - 1)) * 352;
    const y = cy + 184 - (v / 50) * 130;
    if (k) g.lineTo(x, y);
    else g.moveTo(x, y);
  });
  g.strokeStyle = "#8fa8ff";
  g.lineWidth = 3;
  g.stroke();
  // trace
  g.font = mono(14);
  const log = [
    ["10:42:07", "intake.classify", "demo · high"],
    ["10:42:08", "crm.upsert", "brindlemoor"],
    ["10:42:11", "reply.draft", "playbook v7"],
    ["10:42:12", "calendar.offer", "3 slots"],
    ["10:44:30", "approval", "owner ok"],
    ["10:44:31", "trace.write", "run 2187"],
  ];
  log.forEach(([t, a, b], k) => {
    const y = 1086 + k * 26;
    g.fillStyle = "#5d5c58";
    g.fillText(t, 22, y);
    g.fillStyle = "#c9d4ff";
    g.fillText(a, 102, y);
    g.fillStyle = "#8d8a84";
    g.fillText(b, 262, y);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The demand dashboard the core shows once the louvres open. */
function dashboard(f: Fonts) {
  const LW = 640;
  const LH = 400;
  const [c, g] = canvas(LW * 1.5, LH * 1.5);
  g.scale(1.5, 1.5);
  const sans = (w: number, px: number) => `${w} ${px}px ${f.sans}`;
  g.fillStyle = "#070912";
  g.fillRect(0, 0, LW, LH);
  g.fillStyle = "#8d8a84";
  g.font = sans(500, 20);
  g.fillText("Demand · qualified requests per week", 28, 44);
  g.fillStyle = "#f4f3ef";
  g.font = sans(700, 54);
  g.fillText("62", 28, 106);
  g.fillStyle = "#3fc38a";
  g.font = sans(600, 20);
  g.fillText("up from 19 before launch", 104, 100);
  const pts = [14, 15, 15, 17, 16, 18, 19, 26, 33, 41, 50, 62];
  const X = (k: number) => 28 + (k / (pts.length - 1)) * 584;
  const Y = (v: number) => 330 - (v / 66) * 190;
  g.strokeStyle = "rgba(255,255,255,0.07)";
  g.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.moveTo(28, 140 + k * 63);
    g.lineTo(612, 140 + k * 63);
    g.stroke();
  }
  g.setLineDash([5, 5]);
  g.strokeStyle = "rgba(143,168,255,0.6)";
  g.beginPath();
  g.moveTo(X(6), 130);
  g.lineTo(X(6), 330);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "#8fa8ff";
  g.font = sans(500, 16);
  g.fillText("system live", X(6) + 8, 146);
  const area = g.createLinearGradient(0, 140, 0, 330);
  area.addColorStop(0, "rgba(47,91,255,0.55)");
  area.addColorStop(1, "rgba(47,91,255,0)");
  g.beginPath();
  pts.forEach((v, k) => (k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v))));
  g.lineTo(X(pts.length - 1), 330);
  g.lineTo(X(0), 330);
  g.closePath();
  g.fillStyle = area;
  g.fill();
  g.beginPath();
  pts.forEach((v, k) => (k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v))));
  g.strokeStyle = "#dfe6ff";
  g.lineWidth = 4;
  g.stroke();
  const ch = [
    ["Search", 0.82],
    ["Paid media", 0.56],
    ["Referral", 0.24],
  ] as const;
  ch.forEach(([k, v], j) => {
    const x = 28 + j * 200;
    g.fillStyle = "#a4a39e";
    g.font = sans(500, 17);
    g.fillText(k, x, 362);
    g.fillStyle = "rgba(255,255,255,0.08)";
    g.fillRect(x, 374, 180, 8);
    g.fillStyle = "#4a72ff";
    g.fillRect(x, 374, 180 * v, 8);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function glowTexture() {
  const [c, g] = canvas(64, 64);
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.35)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function shadowTexture() {
  const [c, g] = canvas(128, 64);
  const grd = g.createRadialGradient(64, 32, 2, 64, 32, 63);
  grd.addColorStop(0, "rgba(0,0,0,0.92)");
  grd.addColorStop(0.4, "rgba(0,0,0,0.5)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 64);
  return new THREE.CanvasTexture(c);
}

// ----------------------------------------------------------------- shaders
const PLATE_VERT = /* glsl */ `
  attribute vec2 aTile;
  attribute float aFront;
  varying vec3 vN;
  varying vec2 vUv;
  varying float vFace;
  void main() {
    vec4 wp = instanceMatrix * vec4(position, 1.0);
    vec3 n = mat3(instanceMatrix) * normal;
    vN = normalize(normalMatrix * n);
    vec2 local = clamp(position.xy / vec2(${PW.toFixed(5)}, ${PH.toFixed(5)}) + 0.5, 0.0, 1.0);
    vUv = (aTile + local) / vec2(${COLS.toFixed(1)}, ${ROWS.toFixed(1)});
    vFace = aFront * step(0.6, normal.z);
    gl_Position = projectionMatrix * modelViewMatrix * wp;
  }
`;
const PLATE_FRAG = /* glsl */ `
  uniform sampler2D uMatcap;
  uniform sampler2D uScreen;
  uniform float uScreen1;
  uniform float uDim;
  varying vec3 vN;
  varying vec2 vUv;
  varying float vFace;
  void main() {
    vec3 n = normalize(vN);
    vec3 chrome = texture2D(uMatcap, n.xy * 0.49 + 0.5).rgb;
    vec3 scr = texture2D(uScreen, vUv).rgb;
    // the screen sits under the plate's glass: its reflections stay on top
    vec3 face = scr * uDim + chrome * 0.42;
    gl_FragColor = vec4(mix(chrome, face, vFace * uScreen1), 1.0);
    #include <colorspace_fragment>
  }
`;
const METAL_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
// Machined titanium: the matcap gives the reflections, a hash of position
// gives the brushing (along the part's length), and a soft gradient keeps
// long faces from reading as flat paint.
const METAL_FRAG = /* glsl */ `
  uniform sampler2D uMatcap;
  uniform float uAxis;
  uniform float uLen;
  varying vec3 vN;
  varying vec3 vPos;
  float hash(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
  void main() {
    vec3 n = normalize(vN);
    vec3 col = texture2D(uMatcap, n.xy * 0.49 + 0.5).rgb;
    float across = uAxis > 0.5 ? vPos.x * 0.6 + vPos.z : vPos.y * 0.6 + vPos.z;
    float along = uAxis > 0.5 ? vPos.y : vPos.x;
    float brush = hash(floor(across * 2400.0)) * 0.5 + hash(floor(across * 700.0)) * 0.5;
    col *= (0.9 + brush * 0.2) * 0.78;
    col *= 0.88 + 0.24 * smoothstep(-uLen, uLen, along);
    // reflections slide along the part as it turns
    float sheen = pow(max(0.0, sin(along * 1.6 + n.x * 5.0 + 0.6)), 10.0);
    col += vec3(0.32, 0.31, 0.3) * sheen;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
const CORE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const CORE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uLit;
  uniform float uReveal;
  uniform float uGlow;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    // a little refraction: the image shifts with the viewing angle, like a lens
    vec2 uv = vUv + vN.xy * 0.0 + (vView.xy) * 0.012;
    vec3 img = texture2D(uMap, uv).rgb;
    float shown = 1.0 - smoothstep(uReveal - 0.02, uReveal, vUv.x);
    float edge = exp(-pow((vUv.x - uReveal) * 60.0, 2.0)) * step(0.01, uReveal) * (1.0 - step(0.995, uReveal));
    vec3 base = vec3(0.006, 0.009, 0.03) * uGlow;
    vec3 col = base + img * uLit * (0.25 + 0.75 * shown) + vec3(0.35, 0.5, 1.6) * edge * uLit;
    float fres = pow(1.0 - max(0.0, dot(normalize(vN), normalize(vView))), 3.0);
    col += vec3(0.24, 0.38, 1.0) * fres * 0.35;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
const PATH_VERT = /* glsl */ `
  attribute float aAlong;
  attribute float aAcross;
  varying float vAlong;
  varying float vAcross;
  void main() {
    vAlong = aAlong;
    vAcross = aAcross;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const PATH_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uReveal;
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;
  uniform float uHalo;
  varying float vAlong;
  varying float vAcross;
  void main() {
    float lit = 1.0 - smoothstep(uReveal - 0.015, uReveal, vAlong);
    float head = exp(-pow((vAlong - uReveal) * 26.0, 2.0)) * step(0.001, uReveal) * (1.0 - step(0.999, uReveal));
    float ph = fract(vAlong * 1.4 - uTime * 0.24 + uSeed);
    float pulse = smoothstep(0.0, 0.03, ph) * (1.0 - smoothstep(0.03, 0.12, ph));
    float e = (0.6 + 2.6 * pulse) * lit + 3.0 * head;
    float a = 1.0;
    if (uHalo > 0.5) {
      float d = 1.0 - abs(vAcross);
      a = d * d * 0.34;
    }
    gl_FragColor = vec4(uColor * e * uIntensity * a, 1.0);
  }
`;

/** A flat ribbon along a polyline, facing +z, with distance-along and across attributes. */
function ribbon(points: THREE.Vector2[], width: number, z: number) {
  const pos: number[] = [];
  const along: number[] = [];
  const across: number[] = [];
  const idx: number[] = [];
  let total = 0;
  const lens = [0];
  for (let i = 1; i < points.length; i++) {
    total += points[i].distanceTo(points[i - 1]);
    lens.push(total);
  }
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dir = b.clone().sub(a).normalize();
    const n = new THREE.Vector2(-dir.y, dir.x).multiplyScalar(width / 2);
    const ext = dir.clone().multiplyScalar(width / 2);
    const a2 = a.clone().sub(ext);
    const b2 = b.clone().add(ext);
    const base = pos.length / 3;
    const verts = [
      [a2.x + n.x, a2.y + n.y, 1, lens[i]],
      [a2.x - n.x, a2.y - n.y, -1, lens[i]],
      [b2.x + n.x, b2.y + n.y, 1, lens[i + 1]],
      [b2.x - n.x, b2.y - n.y, -1, lens[i + 1]],
    ];
    for (const v of verts) {
      pos.push(v[0], v[1], z);
      across.push(v[2]);
      along.push(v[3] / total);
    }
    idx.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute("aAcross", new THREE.Float32BufferAttribute(across, 1));
  g.setIndex(idx);
  return { geometry: g, length: total };
}

// ------------------------------------------------------------------- scene
export function createMonolith(renderer: THREE.WebGLRenderer, fonts: Fonts): MonolithB {
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  const mono = new THREE.Group();
  scene.add(mono);

  const chromeTex = chromeMatcap();
  const tiTex = titaniumMatcap();
  const appTex = appScreen(fonts);
  const dashTex = dashboard(fonts);
  const glowTex = glowTexture();
  const shadowTex = shadowTexture();

  const metal = (axis: number, len: number) =>
    new THREE.ShaderMaterial({ vertexShader: METAL_VERT, fragmentShader: METAL_FRAG, uniforms: { uMatcap: { value: tiTex }, uAxis: { value: axis }, uLen: { value: len } } });
  const titaniumV = metal(1, H / 2);
  const titaniumH = metal(0, W / 2);
  const chrome = new THREE.MeshMatcapMaterial({ matcap: chromeTex });

  // ------------------------------------------------------------------ frame
  const railGeo = new RoundedBoxGeometry(RAIL, H, D, 2, 0.03);
  railGeo.translate(0, H / 2, 0);
  const railL = new THREE.Mesh(railGeo, titaniumV);
  const railR = new THREE.Mesh(railGeo, titaniumV);
  railL.position.set(-W / 2 + RAIL / 2, -H / 2, 0);
  railR.position.set(W / 2 - RAIL / 2, -H / 2, 0);
  const capGeo = new RoundedBoxGeometry(W, CAP, D, 2, 0.03);
  const capB = new THREE.Mesh(capGeo, titaniumH);
  const capT = new THREE.Mesh(capGeo, titaniumH);
  capB.position.set(0, -H / 2 + CAP / 2, 0);
  capT.position.set(0, H / 2 - CAP / 2, 0);
  mono.add(railL, railR, capB, capT);

  const plinth = new THREE.Mesh(new RoundedBoxGeometry(W + 0.5, 0.12, D + 0.5, 2, 0.03), chrome);
  plinth.position.set(0, -H / 2 - 0.06, 0);
  scene.add(plinth);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 3.4, D * 6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -H / 2 - 0.121, 0);
  scene.add(shadow);

  // ------------------------------------------------------------------- core
  const coreMat = new THREE.ShaderMaterial({
    vertexShader: CORE_VERT,
    fragmentShader: CORE_FRAG,
    uniforms: { uMap: { value: dashTex }, uLit: { value: 0 }, uReveal: { value: 0 }, uGlow: { value: 1 } },
  });
  const cavityTex = (() => {
    const [c, g] = canvas(64, 256);
    const lg = g.createLinearGradient(0, 0, 0, 256);
    lg.addColorStop(0, "#020204");
    lg.addColorStop(0.3, "#060a1c");
    lg.addColorStop(0.42, "#0b1640");
    lg.addColorStop(0.55, "#060a1c");
    lg.addColorStop(1, "#020204");
    g.fillStyle = lg;
    g.fillRect(0, 0, 64, 256);
    g.fillStyle = "rgba(143,168,255,0.07)";
    for (let y = 0; y < 256; y += 8) g.fillRect(0, y, 64, 1);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const coreBack = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), new THREE.MeshBasicMaterial({ map: cavityTex }));
  coreBack.position.z = -0.02;
  mono.add(coreBack);
  const work = new THREE.Mesh(new THREE.PlaneGeometry(WORK_W, WORK_H), coreMat);
  work.position.set(0, WORK_Y, 0.02);
  mono.add(work);
  const edgeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.68, 2.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const edge = new THREE.Group();
  const eh = new THREE.BoxGeometry(WORK_W + 0.03, 0.006, 0.004);
  const ev = new THREE.BoxGeometry(0.006, WORK_H + 0.03, 0.004);
  (
    [
      [0, WORK_H / 2 + 0.012, eh],
      [0, -WORK_H / 2 - 0.012, eh],
      [WORK_W / 2 + 0.012, 0, ev],
      [-WORK_W / 2 - 0.012, 0, ev],
    ] as const
  ).forEach(([x, y, g]) => {
    const m = new THREE.Mesh(g, edgeMat);
    m.position.set(x, y, 0);
    edge.add(m);
  });
  edge.position.set(0, WORK_Y, 0.024);
  mono.add(edge);
  const lensGlow = new THREE.Mesh(new THREE.PlaneGeometry(WORK_W * 2.4, WORK_H * 2.8), new THREE.MeshBasicMaterial({ map: glowTex, color: COBALT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
  lensGlow.position.set(0, WORK_Y, 0.03);
  mono.add(lensGlow);

  // ----------------------------------------------------------------- plates
  const plateGeo = new RoundedBoxGeometry(PW, PH, 0.07, 2, 0.014);
  const count = COLS * ROWS * 2;
  const tiles = new Float32Array(count * 2);
  const fronts = new Float32Array(count);
  type Plate = { home: THREE.Vector3; from: THREE.Vector3; rot: THREE.Euler; delay: number; front: boolean; dist: number; seed: number; side: number; lens: boolean };
  const plateData: Plate[] = [];
  for (let face = 0; face < 2; face++) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = plateData.length;
        const front = face === 0;
        const nz = front ? 1 : -1;
        const home = new THREE.Vector3(plateX(c), plateY(r), PLATE_Z * nz);
        const s1 = rand(i + 1);
        const s2 = rand(i + 7.3);
        const s3 = rand(i + 13.1);
        const from = home.clone().add(new THREE.Vector3((c - 1) * (0.16 + r * 0.02), 0.3 + r * 0.06 + s2 * 0.06, nz * (0.7 + r * 0.09 + s3 * 0.08)));
        const rot = new THREE.Euler(-0.24 - s1 * 0.12, (s2 - 0.5) * 0.26, (s3 - 0.5) * 0.08);
        const delay = (r / (ROWS - 1)) * 0.8 + s2 * 0.08 + (front ? 0 : 0.03);
        const dist = Math.hypot(plateX(c) * 1.3, plateY(r) - WORK_Y);
        const lens = Math.abs(plateY(r) - WORK_Y) < WORK_H / 2 + PH / 2 - 0.04;
        tiles[i * 2] = c;
        tiles[i * 2 + 1] = r;
        fronts[i] = front ? 1 : 0;
        plateData.push({ home, from, rot, delay, front, dist, seed: s1, side: c === 1 ? (s3 > 0.5 ? 1 : -1) : c === 0 ? -1 : 1, lens });
      }
    }
  }
  plateGeo.setAttribute("aTile", new THREE.InstancedBufferAttribute(tiles, 2));
  plateGeo.setAttribute("aFront", new THREE.InstancedBufferAttribute(fronts, 1));
  const plateMat = new THREE.ShaderMaterial({
    vertexShader: PLATE_VERT,
    fragmentShader: PLATE_FRAG,
    uniforms: { uMatcap: { value: chromeTex }, uScreen: { value: appTex }, uScreen1: { value: 1 }, uDim: { value: 1 } },
  });
  const plates = new THREE.InstancedMesh(plateGeo, plateMat, count);
  plates.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mono.add(plates);

  // --------------------------------------------------------------- pathways
  const pathGroup = new THREE.Group();
  const pathMats: THREE.ShaderMaterial[] = [];
  const junctions: { at: number; path: number }[] = [];
  const nodeGeo = new THREE.PlaneGeometry(0.16, 0.16);
  const nodes: THREE.Mesh[] = [];
  PATHS.forEach((p, i) => {
    const pts = p.map(([gx, gy]) => new THREE.Vector2(grooveX(gx), grooveY(gy)));
    const core = ribbon(pts, 0.012, FACE_Z + 0.004);
    const halo = ribbon(pts, 0.075, FACE_Z + 0.002);
    const mk = (haloFlag: number) =>
      new THREE.ShaderMaterial({
        vertexShader: PATH_VERT,
        fragmentShader: PATH_FRAG,
        uniforms: { uColor: { value: COBALT.clone() }, uReveal: { value: 0 }, uTime: { value: 0 }, uSeed: { value: rand(i + 3) }, uIntensity: { value: 1 }, uHalo: { value: haloFlag } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    const m1 = mk(0);
    const m2 = mk(1);
    pathMats.push(m1, m2);
    pathGroup.add(new THREE.Mesh(core.geometry, m1), new THREE.Mesh(halo.geometry, m2));
    let acc = 0;
    pts.forEach((pt, k) => {
      if (k > 0) acc += pt.distanceTo(pts[k - 1]);
      junctions.push({ at: acc / core.length, path: i });
      const n = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ map: glowTex, color: COBALT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      n.position.set(pt.x, pt.y, FACE_Z + 0.006);
      pathGroup.add(n);
      nodes.push(n);
    });
  });
  mono.add(pathGroup);

  // ----------------------------------------------------- construction front
  const scanMat = new THREE.MeshBasicMaterial({ map: glowTex, color: COBALT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.6, D + 1.2), scanMat);
  scan.rotation.x = -Math.PI / 2;
  mono.add(scan);
  const scanLineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.7, 1), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const scanLine = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.006, D + 0.3), scanLineMat);
  mono.add(scanLine);

  // ---------------------------------------------------------------- state
  const cur: MonoParams = { build: 0, automate: 0, grow: 0, reveal: 0, dim: 1 };
  const px = { x: 0, y: 0 };
  let t = 0;
  let size = { w: 1, h: 1 };
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3(1, 1, 1);
  const qOpen = new THREE.Quaternion();

  function layoutPlates(build: number, grow: number, time: number) {
    for (let i = 0; i < plateData.length; i++) {
      const p = plateData[i];
      const l = easeOut((build - p.delay * 0.86) / 0.16);
      v.lerpVectors(p.from, p.home, l);
      v.y += (1 - l) * Math.sin(time * 0.9 + p.seed * 9) * 0.03;
      e.set(p.rot.x * (1 - l), p.rot.y * (1 - l), p.rot.z * (1 - l));
      q.setFromEuler(e);
      let s = 1;
      if (p.front && grow > 0) {
        const o = easeOut((grow * 1.75 - p.dist / 2.2) / 0.55);
        if (o > 0 && p.lens) {
          qOpen.setFromAxisAngle(Y_AXIS, o * (Math.PI / 2) * p.side);
          q.multiply(qOpen);
          v.z -= o * 0.05;
          v.x += (p.side * LENS_PARK - p.home.x) * o;
          s = 1 - o * 0.12;
        } else if (o > 0) {
          qOpen.setFromAxisAngle(Y_AXIS, o * 1.2 * p.side);
          q.multiply(qOpen);
          v.z += o * 0.1;
          v.x += o * p.side * 0.1;
          s = 1 - o * 0.08;
        }
      }
      const appear = clamp01((build - p.delay * 0.86 + 0.45) / 0.2);
      sc.setScalar(Math.max(0.0001, s * appear));
      m4.compose(v, q, sc);
      plates.setMatrixAt(i, m4);
    }
    plates.instanceMatrix.needsUpdate = true;
  }

  function apply() {
    const b = cur.build;
    const a = cur.automate;
    const g = cur.grow;
    const rails = easeOut(b / 0.25 + 0.15);
    railL.scale.y = railR.scale.y = Math.max(0.001, rails);
    const capIn = easeOut((b - 0.78) / 0.18);
    capT.position.y = H / 2 - CAP / 2 + (1 - capIn) * 0.8;
    capT.scale.setScalar(Math.max(0.001, clamp01((b - 0.72) / 0.06)));
    layoutPlates(b, g, t);

    const front = -H / 2 + clamp01(b / 0.94) * H;
    const scanOn = clamp01(b / 0.05) * (1 - clamp01((b - 0.9) / 0.08));
    scan.position.y = scanLine.position.y = front;
    scanMat.opacity = 0.5 * scanOn;
    scanLineMat.opacity = 0.9 * scanOn;

    const fade = 1 - clamp01(g * 2.4);
    for (let i = 0; i < pathMats.length; i++) {
      const pi = Math.floor(i / 2);
      const stagger = pi === 0 ? 0 : 0.18 + pi * 0.1;
      const m = pathMats[i];
      m.uniforms.uReveal.value = clamp01((a - stagger) / 0.55);
      m.uniforms.uTime.value = t;
      m.uniforms.uIntensity.value = fade;
    }
    for (let i = 0; i < nodes.length; i++) {
      const j = junctions[i];
      const stagger = j.path === 0 ? 0 : 0.18 + j.path * 0.1;
      const rev = clamp01((a - stagger) / 0.55);
      (nodes[i].material as THREE.MeshBasicMaterial).opacity = (rev >= j.at - 0.001 && rev > 0 ? 0.9 : 0) * fade;
    }

    plateMat.uniforms.uDim.value = cur.dim;
    // Louvres turn as plain black chrome, so the dashboard is the only screen.
    plateMat.uniforms.uScreen1.value = 1 - easeOut(g * 1.6);
    const lit = easeOut((g - 0.2) / 0.5);
    coreMat.uniforms.uLit.value = lit;
    coreMat.uniforms.uReveal.value = cur.reveal;
    coreMat.uniforms.uGlow.value = 1 + a * 2;
    edgeMat.opacity = lit;
    (lensGlow.material as THREE.MeshBasicMaterial).opacity = lit * 0.14;

    const sway = Math.sin(t * 0.2) * 0.04;
    const rotY = -0.62 + b * 0.08 + a * 0.06 + g * 0.3 + sway + px.x * 0.07;
    mono.rotation.set(0.015 + px.y * 0.025, rotY, 0);
    plinth.rotation.y = rotY;
    shadow.rotation.z = -rotY * 0.3;

    const aspect = size.w / size.h;
    // Fit the object's height; GROW comes in a little so the dashboard reads.
    const fit = (5.3 / (2 * Math.tan(THREE.MathUtils.degToRad(13)))) * Math.max(1, 0.62 / aspect);
    const gc = easeOut(g);
    const dist = fit * (1 - gc * 0.05);
    camera.position.set(0, 0.25 + gc * 0.1, dist);
    camera.lookAt(0, -0.05 + gc * 0.08, 0);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }

  return {
    renderer,
    scene,
    camera,
    resize(w, h, dpr) {
      size = { w: Math.max(1, w), h: Math.max(1, h) };
      renderer.setPixelRatio(dpr);
      renderer.setSize(size.w, size.h, false);
      apply();
    },
    frame(dt, target, pointer) {
      t += dt;
      const k = 4.2;
      cur.build = damp(cur.build, target.build, target.build < cur.build ? 6 : k, dt);
      cur.automate = damp(cur.automate, target.automate, k, dt);
      cur.grow = damp(cur.grow, target.grow, k * 0.8, dt);
      cur.reveal = damp(cur.reveal, target.reveal, 6, dt);
      cur.dim = damp(cur.dim, target.dim, 3, dt);
      px.x = damp(px.x, pointer.x, 3, dt);
      px.y = damp(px.y, pointer.y, 3, dt);
      apply();
      renderer.render(scene, camera);
    },
    snap(target) {
      Object.assign(cur, target);
      apply();
    },
    project(pts) {
      mono.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      return pts.map(([x, y, z]) => {
        const p = new THREE.Vector3(x, y, z).applyMatrix4(mono.matrixWorld).project(camera);
        return [(p.x * 0.5 + 0.5) * 100, (0.5 - p.y * 0.5) * 100];
      });
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          const mat = m.material as THREE.Material | THREE.Material[];
          (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose());
        }
      });
      [chromeTex, tiTex, appTex, dashTex, glowTex, shadowTex, cavityTex].forEach((x) => x.dispose());
      plates.dispose();
      renderer.dispose();
    },
  };
}
