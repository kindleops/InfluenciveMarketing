/* The monolith: black chrome plates on a crystal core inside a machined
   titanium frame. Loaded only through a dynamic import from MonolithCanvas, so
   three.js never weighs on another route.

   BUILD     the frame extrudes, plates fly in and seat row by row, a cobalt
             scan plane marks the construction front;
   AUTOMATE  light pathways route through the grooves between the plates, with
             pulses travelling along them and junctions lighting as they arrive;
   GROW      the front plates turn like louvres in a wave from the centre, the
             crystal core becomes a lens and shows the work behind it.

   Lighting is a procedural studio (strip softboxes) baked into a PMREM
   environment: black chrome reads by its reflections, not by colour. */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { LENS_WORK, type StageState } from "./store";

export type Monolith = {
  resize(w: number, h: number, dpr: number): void;
  /**
   * Advance and draw one frame. Returns true while something is still
   * transitioning (the intro, damped stage values, pointer follow, node fades);
   * false once settled, when only idle motion (if not paused) remains.
   */
  frame(now: number, s: StageState, pointer: { x: number; y: number }, opts: { mobile: boolean }): boolean;
  /** Snap the damped values to the target (first frame, reduced motion). */
  snap(s: StageState): void;
  capture(): string;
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

const plateX = (c: number) => -innerW / 2 + GAP + PW / 2 + c * (PW + GAP);
const plateY = (r: number) => -innerH / 2 + GAP + PH / 2 + r * (PH + GAP);
const grooveX = (k: number) => -innerW / 2 + GAP / 2 + k * (PW + GAP);
const grooveY = (k: number) => -innerH / 2 + GAP / 2 + k * (PH + GAP);

const COBALT = new THREE.Color("#3d6bff");
const Y_AXIS = new THREE.Vector3(0, 1, 0);

// The projected work: as wide as the core allows, centred a little above the middle.
const WORK_W = innerW - 0.05;
const WORK_H = WORK_W * 0.625;
const WORK_Y = 0.32;
// Where a folded lens plate parks: against the inside of the rail, outside the work's edge.
const LENS_PARK = innerW / 2 + 0.06;

// Pathways through the groove grid (column groove 0..3, row groove 0..10).
const PATHS: [number, number][][] = [
  [[1, 0], [1, 3], [2, 3], [2, 7], [1, 7], [1, 10]],
  [[0, 2], [0, 5], [1, 5], [1, 9], [3, 9]],
  [[3, 0], [3, 2], [2, 2]],
  [[3, 4], [3, 6], [0, 6], [0, 8]],
];

function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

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
  // Each segment is its own quad, extended by half a width at the joins so corners stay square.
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
    float ph = fract(vAlong * 1.6 - uTime * 0.22 + uSeed);
    float pulse = smoothstep(0.0, 0.03, ph) * (1.0 - smoothstep(0.03, 0.12, ph));
    float e = (0.55 + 2.6 * pulse) * lit + 3.0 * head;
    float a = 1.0;
    if (uHalo > 0.5) {
      float d = 1.0 - abs(vAcross);
      a = d * d * 0.32;
    }
    gl_FragColor = vec4(uColor * e * uIntensity * a, 1.0);
  }
`;

function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  // A dark studio with a faint floor-to-ceiling gradient, so mirror surfaces never go dead.
  const roomGeo = new THREE.SphereGeometry(16, 32, 16);
  const colors: number[] = [];
  const pos = roomGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 16;
    const v = 0.012 + Math.max(0, y) * 0.05 + Math.max(0, -y) * 0.01;
    colors.push(v, v, v * 1.08);
  }
  roomGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  env.add(new THREE.Mesh(roomGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const strip = (w: number, h: number, x: number, y: number, z: number, c: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.material.color.setRGB(c[0], c[1], c[2]);
    m.position.set(x, y, z);
    m.lookAt(0, y * 0.3, 0);
    env.add(m);
  };
  // A ring of tall strip boxes at uneven intervals and strengths: whatever way a
  // plate turns, a hard-edged highlight crosses it.
  const ring: [number, number, number][] = [
    [-150, 0.6, 2.5], [-112, 0.35, 7], [-78, 0.9, 3], [-40, 0.3, 9], [-12, 1.6, 0.9], [18, 0.25, 6],
    [52, 0.7, 4], [88, 0.3, 8], [124, 1.2, 1.6], [165, 0.4, 3.5],
  ];
  ring.forEach(([deg, w, k]) => {
    const r = (deg * Math.PI) / 180;
    strip(w, 11, Math.sin(r) * 9, 1, Math.cos(r) * 9, [k, k, k * 1.04]);
  });
  // Overhead softbox and a long top strip.
  const top = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  top.material.color.setRGB(2.4, 2.4, 2.5);
  top.position.set(0, 8, 1);
  top.rotation.x = Math.PI / 2;
  env.add(top);
  // Cobalt: one low strip behind and one at the side, so the identity colour lives in the edges.
  strip(10, 0.4, 0, -2.6, -9, [0.3, 0.62, 4.2]);
  strip(0.3, 7, -8.6, -0.5, -2.6, [0.22, 0.45, 3.2]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  env.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  return rt;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 64, 4, 128, 64, 126);
  grd.addColorStop(0, "rgba(0,0,0,0.92)");
  grd.addColorStop(0.35, "rgba(0,0,0,0.55)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.35)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createMonolith(canvas: HTMLCanvasElement, opts: { antialias: boolean }): Monolith {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: opts.antialias, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const envRT = studioEnvironment(renderer);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 60);

  const key = new THREE.DirectionalLight(0xffffff, 0.6);
  key.position.set(-4, 6, 6);
  scene.add(key);

  const mono = new THREE.Group();
  scene.add(mono);

  // -------------------------------------------------------------- materials
  const titanium = new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#5c5955"), metalness: 1, roughness: 0.22, anisotropy: 0.85, anisotropyRotation: Math.PI / 2, clearcoat: 0.3, clearcoatRoughness: 0.3 });
  // Black chrome: a dark mirror metal under a clear lacquer.
  const chrome = new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#33363c"), metalness: 1, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 });
  const crystal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#c9d3ef"),
    metalness: 0,
    roughness: 0.02,
    transmission: 1,
    thickness: 0.8,
    ior: 1.55,
    dispersion: 0.2,
    attenuationColor: new THREE.Color("#5a6a98"),
    attenuationDistance: 1.4,
    specularIntensity: 0.7,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  });

  // ------------------------------------------------------------------ frame
  const railGeo = new RoundedBoxGeometry(RAIL, H, D, 3, 0.03);
  railGeo.translate(0, H / 2, 0); // anchor at the base, so rails extrude upwards
  const railL = new THREE.Mesh(railGeo, titanium);
  const railR = new THREE.Mesh(railGeo, titanium);
  railL.position.set(-W / 2 + RAIL / 2, -H / 2, 0);
  railR.position.set(W / 2 - RAIL / 2, -H / 2, 0);
  const capGeo = new RoundedBoxGeometry(W, CAP, D, 3, 0.03);
  const capB = new THREE.Mesh(capGeo, titanium);
  const capT = new THREE.Mesh(capGeo, titanium);
  capB.position.set(0, -H / 2 + CAP / 2, 0);
  mono.add(railL, railR, capB, capT);

  // A machined plinth, slightly wider than the object.
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(W + 0.5, 0.12, D + 0.5, 3, 0.03), chrome);
  plinth.position.set(0, -H / 2 - 0.06, 0);
  scene.add(plinth);

  const m0 = new THREE.Matrix4();
  // ------------------------------------------------------------------- core
  const core = new THREE.Mesh(new RoundedBoxGeometry(innerW - 0.02, innerH - 0.02, 0.26, 4, 0.05), crystal);
  mono.add(core);
  // A mirror back behind the crystal, so the core reads as a lens on a polished ground.
  // Deep inside, a dim cobalt light: the core powers up as the pathways activate.
  const coreGlowTex = (() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const g = c.getContext("2d")!;
    const lg = g.createLinearGradient(0, 0, 0, 256);
    lg.addColorStop(0, "#03040a");
    lg.addColorStop(0.35, "#0d1c5c");
    lg.addColorStop(0.55, "#1a35a8");
    lg.addColorStop(0.8, "#0a1440");
    lg.addColorStop(1, "#020308");
    g.fillStyle = lg;
    g.fillRect(0, 0, 64, 256);
    const rg = g.createLinearGradient(0, 0, 64, 0);
    rg.addColorStop(0, "rgba(0,0,0,0.75)");
    rg.addColorStop(0.5, "rgba(0,0,0,0)");
    rg.addColorStop(1, "rgba(0,0,0,0.75)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const coreGlowMat = new THREE.MeshBasicMaterial({ map: coreGlowTex, toneMapped: false });
  const coreBack = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), coreGlowMat);
  coreBack.position.z = -0.14;
  mono.add(coreBack);

  // Machined scale on the left rail: fine ticks every row, longer every fifth.
  const tickGeo = new THREE.BoxGeometry(1, 1, 1);
  const ticks = new THREE.InstancedMesh(tickGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.56, 0.6) }), 41);
  for (let i = 0; i <= 40; i++) {
    const long = i % 5 === 0;
    m0.compose(
      new THREE.Vector3(-W / 2 + 0.03 + (long ? 0.012 : 0), -innerH / 2 + (i / 40) * innerH, D / 2 + 0.001),
      new THREE.Quaternion(),
      new THREE.Vector3(long ? 0.045 : 0.022, 0.004, 0.002),
    );
    ticks.setMatrixAt(i, m0);
  }
  mono.add(ticks);

  // The work, seen through the crystal once the louvres open.
  const loader = new THREE.TextureLoader();
  const workTex: THREE.Texture[] = LENS_WORK.map((w) => {
    const t = loader.load(w.src);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });
  const workW = WORK_W;
  const workH = WORK_H;
  const workMat = new THREE.MeshBasicMaterial({ map: workTex[0], toneMapped: false, color: 0x000000 });
  const work = new THREE.Mesh(new THREE.PlaneGeometry(workW, workH), workMat);
  work.position.set(0, WORK_Y, 0.135);
  mono.add(work);
  const workBack = new THREE.Mesh(new THREE.PlaneGeometry(workW + 0.04, workH + 0.04), new THREE.MeshBasicMaterial({ color: 0x020203 }));
  workBack.position.set(0, WORK_Y, 0.132);
  mono.add(workBack);
  // A hairline of cobalt light around the projected work.
  const edgeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.68, 2.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const edge = new THREE.Group();
  const eh = new THREE.BoxGeometry(workW + 0.03, 0.006, 0.004);
  const ev = new THREE.BoxGeometry(0.006, workH + 0.03, 0.004);
  [[0, workH / 2 + 0.012, eh], [0, -workH / 2 - 0.012, eh], [workW / 2 + 0.012, 0, ev], [-workW / 2 - 0.012, 0, ev]].forEach(([x, y, g]) => {
    const m = new THREE.Mesh(g as THREE.BufferGeometry, edgeMat);
    m.position.set(x as number, y as number, 0);
    edge.add(m);
  });
  edge.position.set(0, WORK_Y, 0.138);
  mono.add(edge);

  // ----------------------------------------------------------------- plates
  const plateGeo = new RoundedBoxGeometry(PW, PH, 0.07, 2, 0.016);
  const count = COLS * ROWS * 2;
  const plates = new THREE.InstancedMesh(plateGeo, chrome, count);
  plates.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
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
        // Exploded axonometric: each pending plate hovers in front of its own slot,
        // higher rows further out, with a slight backward tilt.
        const from = home
          .clone()
          .add(new THREE.Vector3((c - 1) * (0.1 + r * 0.012), 0.22 + r * 0.05 + s2 * 0.05, nz * (0.62 + r * 0.085 + s3 * 0.06)));
        const rot = new THREE.Euler(-0.22 - s1 * 0.12, (s2 - 0.5) * 0.24, (s3 - 0.5) * 0.08);
        const delay = (r / (ROWS - 1)) * 0.82 + s2 * 0.08 + (front ? 0 : 0.03);
        const dist = Math.hypot(plateX(c) * 1.3, plateY(r) - WORK_Y);
        // Plates in the rows the projected work spans: in GROW they fold edge-on
        // against the rails, so nothing stands in front of the product.
        const lens = Math.abs(plateY(r) - WORK_Y) < WORK_H / 2 + PH / 2 - 0.04;
        plateData.push({ home, from, rot, delay, front, dist, seed: s1, side: c === 1 ? (s3 > 0.5 ? 1 : -1) : c === 0 ? -1 : 1, lens });
      }
    }
  }
  mono.add(plates);

  // --------------------------------------------------------------- pathways
  const pathGroup = new THREE.Group();
  const pathMats: THREE.ShaderMaterial[] = [];
  const junctions: { pos: THREE.Vector3; at: number; path: number }[] = [];
  PATHS.forEach((p, i) => {
    const pts = p.map(([gx, gy]) => new THREE.Vector2(grooveX(gx), grooveY(gy)));
    const core = ribbon(pts, 0.011, FACE_Z + 0.004);
    const halo = ribbon(pts, 0.07, FACE_Z + 0.002);
    const mk = (haloFlag: number) =>
      new THREE.ShaderMaterial({
        vertexShader: PATH_VERT,
        fragmentShader: PATH_FRAG,
        uniforms: {
          uColor: { value: COBALT.clone() },
          uReveal: { value: 0 },
          uTime: { value: 0 },
          uSeed: { value: rand(i + 3) },
          uIntensity: { value: 1 },
          uHalo: { value: haloFlag },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
    const m1 = mk(0);
    const m2 = mk(1);
    pathMats.push(m1, m2);
    pathGroup.add(new THREE.Mesh(core.geometry, m1), new THREE.Mesh(halo.geometry, m2));
    let acc = 0;
    pts.forEach((pt, k) => {
      if (k > 0) acc += pt.distanceTo(pts[k - 1]);
      junctions.push({ pos: new THREE.Vector3(pt.x, pt.y, FACE_Z + 0.006), at: acc / core.length, path: i });
    });
  });
  mono.add(pathGroup);

  const glowTex = glowTexture();
  const nodeGeo = new THREE.PlaneGeometry(0.16, 0.16);
  const nodes = junctions.map((j) => {
    const m = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ map: glowTex, color: COBALT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
    m.position.copy(j.pos);
    pathGroup.add(m);
    return m;
  });

  // ----------------------------------------------------- construction front
  const scanMat = new THREE.MeshBasicMaterial({ map: glowTex, color: COBALT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 });
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.6, D + 1.2), scanMat);
  scan.rotation.x = -Math.PI / 2;
  mono.add(scan);
  const scanLineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.7, 2.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 });
  const scanLine = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.006, D + 0.3), scanLineMat);
  mono.add(scanLine);

  // ------------------------------------------------------------ the shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 3.4, D * 6), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: 0.85 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -H / 2 - 0.121, 0);
  scene.add(shadow);

  // A faint cobalt light in the lens once it opens.
  const lensGlow = new THREE.Mesh(new THREE.PlaneGeometry(workW * 2.2, workH * 2.6), new THREE.MeshBasicMaterial({ map: glowTex, color: COBALT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
  lensGlow.position.set(0, WORK_Y, FACE_Z + 0.02);
  mono.add(lensGlow);

  // ---------------------------------------------------------------- state
  const cur = { build: 0, automate: 0, grow: 0, shift: 0, work: 0, intro: 0 };
  let workShown = -1;
  let last = 0;
  let t = 0;
  let introStart = Number.NaN;
  const px = { x: 0, y: 0 };
  // Set by apply(): is any damped value still short of its target?
  let moving = true;
  const EPS = 5e-4;
  const off = (a: number, b: number, eps = EPS) => Math.abs(a - b) > eps;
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
      const bob = (1 - l) * Math.sin(time * 0.9 + p.seed * 9) * 0.035;
      v.y += bob;
      e.set(p.rot.x * (1 - l), p.rot.y * (1 - l), p.rot.z * (1 - l));
      q.setFromEuler(e);
      let s = 1;
      if (p.front && grow > 0) {
        // Louvres: a wave out from the lens centre turns each plate on its vertical axis.
        const o = easeOut((grow * 1.75 - p.dist / 2.2) / 0.55);
        if (o > 0 && p.lens) {
          // Fold fully edge-on and slide out to the rail, clear of the lens.
          qOpen.setFromAxisAngle(Y_AXIS, o * (Math.PI / 2) * p.side);
          q.multiply(qOpen);
          v.z -= o * 0.05;
          v.x += (p.side * LENS_PARK - p.home.x) * o;
          s = 1 - o * 0.12;
        } else if (o > 0) {
          qOpen.setFromAxisAngle(Y_AXIS, o * 1.5 * p.side);
          q.multiply(qOpen);
          v.z += o * 0.12;
          v.x += o * p.side * 0.13;
          s = 1 - o * 0.1;
        }
      }
      // Plates materialise well before they move, so the pending ones hang in formation.
      const appear = clamp01((build - p.delay * 0.86 + 0.45) / 0.2);
      sc.setScalar(Math.max(0.0001, s * appear));
      m4.compose(v, q, sc);
      plates.setMatrixAt(i, m4);
    }
    plates.instanceMatrix.needsUpdate = true;
  }

  function apply(time: number, idle: number, dt: number, s: StageState, mobile: boolean) {
    const k = 5.5;
    const introT = clamp01((time - introStart) / 2.6);
    cur.intro = 1 - Math.pow(1 - introT, 3);
    // During the opening seconds the object constructs itself up to the title frame.
    const targetBuild = Math.max(s.build, 0) * (0.25 + 0.75 * cur.intro);
    cur.build = damp(cur.build, targetBuild, k, dt);
    cur.automate = damp(cur.automate, s.automate, k, dt);
    cur.grow = damp(cur.grow, s.grow, k * 0.8, dt);
    cur.shift = damp(cur.shift, s.shift, 4, dt);
    moving = cur.intro < 1 || off(cur.build, targetBuild) || off(cur.automate, s.automate) || off(cur.grow, s.grow) || off(cur.shift, s.shift);

    const b = cur.build;
    const a = cur.automate;
    const g = cur.grow;

    // Frame: base cap first, rails extrude, top cap seats last.
    const rails = easeOut(b / 0.3);
    railL.scale.y = railR.scale.y = Math.max(0.001, rails);
    ticks.visible = rails > 0.98;
    const capIn = easeOut((b - 0.8) / 0.18);
    capT.position.set(0, H / 2 - CAP / 2 + (1 - capIn) * 0.9, 0);
    capT.scale.setScalar(Math.max(0.001, clamp01((b - 0.74) / 0.06)));

    layoutPlates(b, g, idle);

    // Construction front: a plane of light at the height being built.
    const front = -H / 2 + clamp01(b / 0.94) * H;
    const scanOn = clamp01(b / 0.05) * (1 - clamp01((b - 0.9) / 0.08));
    scan.position.y = front;
    scanLine.position.y = front;
    scanMat.opacity = 0.55 * scanOn;
    scanLineMat.opacity = 0.9 * scanOn;

    // Pathways.
    const fade = 1 - clamp01(g * 2.4);
    pathMats.forEach((m, i) => {
      const pi = Math.floor(i / 2);
      const stagger = (pi / PATHS.length) * 0.45;
      m.uniforms.uReveal.value = clamp01((a - stagger) / 0.55);
      m.uniforms.uTime.value = idle;
      m.uniforms.uIntensity.value = fade;
    });
    nodes.forEach((n, i) => {
      const j = junctions[i];
      const stagger = (j.path / PATHS.length) * 0.45;
      const rev = clamp01((a - stagger) / 0.55);
      const on = rev >= j.at - 0.001 && rev > 0 ? 1 : 0;
      const mat = n.material as THREE.MeshBasicMaterial;
      mat.opacity = damp(mat.opacity, on * 0.9 * fade, 8, dt);
      if (off(mat.opacity, on * 0.9 * fade, 0.004)) moving = true;
    });

    // Lens.
    const idx = Math.max(0, Math.min(LENS_WORK.length - 1, Math.round(s.work)));
    if (idx !== workShown) {
      workMat.map = workTex[idx];
      workMat.needsUpdate = true;
      workShown = idx;
    }
    coreGlowMat.color.setScalar(0.45 + a * 0.9 - g * 0.6);
    const lit = easeOut((g - 0.25) / 0.5);
    workMat.color.setScalar(lit);
    work.visible = workBack.visible = edge.visible = lit > 0.001;
    edgeMat.opacity = lit;
    (lensGlow.material as THREE.MeshBasicMaterial).opacity = lit * 0.12;

    // Object pose and camera.
    const sway = Math.sin(idle * 0.17) * 0.05;
    const rotY = -0.62 + b * 0.18 + a * 0.12 + g * 0.26 + sway + px.x * 0.16;
    mono.rotation.set(0.02 + px.y * 0.04, rotY, 0);
    plinth.rotation.y = rotY;
    shadow.rotation.z = -rotY * 0.3;

    const aspect = size.w / size.h;
    const portrait = aspect < 0.9;
    let far = 13.2 - a * 0.5;
    if (portrait) far = (far + 2.2) * Math.max(1, 0.62 / aspect);
    // GROW pushes in until the projected work is large enough to read. In
    // portrait it takes most of the width. On a desktop the object is framed
    // in the free band between the chapter copy (hero.module.css .panel) and
    // the chapter rail (hud.module.css), so the work never runs under either.
    const gc = easeOut(g);
    const { w, h } = size;
    const tan2 = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    let near = portrait ? Math.max(4.4, 3.5 / aspect) : Math.min(6.1, Math.max(4.4, 8.6 / aspect));
    let growSx = 0;
    if (!portrait && !mobile) {
      const gutter = Math.min(56, Math.max(16, w * 0.04));
      const bandL = gutter + Math.min(608, w * 0.42) + 32;
      const bandR = w - gutter - (w > 1600 ? 184 : 148) - 24;
      // The frame, seen nearly face on, spans about 1.75 units.
      const pxPerUnit = Math.min(h / (tan2 * near), Math.max(1, bandR - bandL) / 1.75);
      near = Math.min(6.1, h / (tan2 * pxPerUnit));
      growSx = (bandL + bandR) / 2 / w - 0.5;
    }
    const dist = far + (near - far) * gc;
    const camY = -0.1 + gc * (WORK_Y + 0.1);
    camera.position.set(0, camY, dist);
    camera.lookAt(0, 0.2 + gc * (WORK_Y - 0.2), 0);
    camera.aspect = aspect;
    // Lens shift keeps perspective while composing the object off-centre.
    // Phone and tablet portrait, on the title frame: move the object right of
    // the lit verb; once the chapters run it comes back to the centre.
    const title = 1 - cur.shift;
    const deskSx = 0.11 + cur.shift * 0.11;
    const sx = portrait
      ? w >= 600
        ? (0.2 - g * 0.2) * (1 - cur.shift * 0.4)
        : 0.2 * title
      : mobile
        ? 0
        : deskSx + (growSx - deskSx) * gc;
    const sy = portrait ? (w >= 600 ? 0.1 : -0.04 * title + 0.1 * (1 - title)) + cur.shift * 0.04 : 0;
    camera.setViewOffset(size.w, size.h, -sx * size.w, sy * size.h, size.w, size.h);
    camera.updateProjectionMatrix();
  }

  return {
    resize(w, h, dpr) {
      size = { w: Math.max(1, w), h: Math.max(1, h) };
      renderer.setPixelRatio(dpr);
      renderer.setSize(size.w, size.h, false);
    },
    frame(now, s, pointer, o) {
      const sec = now / 1000;
      if (Number.isNaN(introStart)) introStart = sec;
      const dt = last ? Math.min(0.05, sec - last) : 0.016;
      last = sec;
      if (!s.paused) t += dt;
      px.x = damp(px.x, pointer.x, 3, dt);
      px.y = damp(px.y, pointer.y, 3, dt);
      // Idle motion (bob, sway, pulses) only advances while not paused.
      apply(sec, t, dt, s, o.mobile);
      renderer.render(scene, camera);
      return moving || off(px.x, pointer.x) || off(px.y, pointer.y);
    },
    snap(s) {
      cur.build = s.build;
      cur.automate = s.automate;
      cur.grow = s.grow;
      cur.shift = s.shift;
      introStart = -1e9;
    },
    capture() {
      renderer.render(scene, camera);
      return canvas.toDataURL("image/png");
    },
    dispose() {
      renderer.dispose();
      envRT.dispose();
      workTex.forEach((t) => t.dispose());
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          const mat = m.material as THREE.Material | THREE.Material[];
          (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose());
        }
      });
      glowTex.dispose();
      coreGlowTex.dispose();
    },
  };
}
