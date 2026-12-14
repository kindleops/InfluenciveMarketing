/*
 * The workforce floor, in three.js. Loaded only by dynamic import from
 * Stage.tsx, so three never weighs on any other route.
 *
 * Agents are pieces of optical glass standing on a polished obsidian floor:
 * slabs for the specialists, a prism for the Planner (it splits one objective
 * into tasks), a lens for the Verifier (it brings the work back into focus),
 * a black-chrome aperture for the human gate. A light core inside each piece
 * shows its state through the glass. Work travels as light along beams; every
 * tool call crosses the policy membrane, and a denied call stops there.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CAMERA, MEMBRANE, NODES, chipLabelPoint, labelPoint, shelf, type Mode, type V3 } from "./layout";
import type { AgentId, AgentState, Node, Status } from "./model";
import { declineSoftware, rendererOptions } from "../gpu";

export type SceneState = {
  agents: Record<AgentId, AgentState>;
  edges: { from: Node; to: Node; n: number; live: boolean; status: Status }[];
  gate: "closed" | "waiting" | "open" | "escalated" | "deciding";
  focus: AgentId | null;
  /** The policy guard is acting right now: the whole membrane lights in this status's colour. */
  alarm: Status | null;
};

export type SceneHandle = {
  update: (s: SceneState) => void;
  setLayout: (mode: Mode, tools: string[], reserved: string) => void;
  resize: () => void;
  setActive: (on: boolean) => void;
  dispose: () => void;
};

const C = {
  field: new THREE.Color("#02090b"),
  ice: new THREE.Color("#c9f7ff"),
  calm: new THREE.Color("#4fa7b6"),
  idle: new THREE.Color("#173b42"),
  red: new THREE.Color("#ff5636"),
  amber: new THREE.Color("#ffb44a"),
  green: new THREE.Color("#46e0a0"),
  white: new THREE.Color("#ffffff"),
};

const stateColor = (st: AgentState | "obj"): [THREE.Color, number] => {
  switch (st) {
    case "working":
      return [C.ice, 1.0];
    case "blocked":
    case "error":
    case "rejected":
      return [C.red, 1.0];
    case "waiting":
      return [C.amber, 1.0];
    case "done":
      return [C.calm, 0.42];
    case "watching":
      return [C.calm, 0.36];
    case "assigned":
      return [C.calm, 0.26];
    case "obj":
      return [C.white, 0.9];
    default:
      return [C.idle, 0.14];
  }
};
const statusColor = (s: Status): THREE.Color => (s === "denied" || s === "error" || s === "rejected" || s === "quarantined" ? C.red : s === "waiting" || s === "escalated" || s === "retry" ? C.amber : s === "queued" ? C.green : C.ice);

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.18, "rgba(255,255,255,0.55)");
  r.addColorStop(0.45, "rgba(255,255,255,0.12)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const BEAM_VERT = /* glsl */ `
  varying float vU;
  void main() {
    vU = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uLevel;
  uniform float uHead;
  uniform float uLive;
  varying float vU;
  void main() {
    if (vU > uHead) discard;
    float base = uLevel * 0.8;
    float p = fract(vU * 2.2 - uTime * 0.55);
    float pulse = smoothstep(0.0, 0.08, p) * (1.0 - smoothstep(0.08, 0.24, p));
    float head = exp(-pow((uHead - vU) * 18.0, 2.0)) * step(uHead, 0.999);
    float ends = smoothstep(0.0, 0.04, vU) * smoothstep(1.0, 0.96, vU);
    float a = (base + pulse * uLive * 1.1 + head * 1.6) * ends;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const FLOOR_VERT = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const FLOOR_FRAG = /* glsl */ `
  uniform vec3 uPools[12];
  uniform vec3 uPoolColor[12];
  uniform float uPoolLevel[12];
  uniform vec3 uCenter;
  varying vec3 vW;
  void main() {
    vec2 p = vW.xz - uCenter.xz;
    float d = length(p * vec2(0.62, 1.0));
    vec3 col = mix(vec3(0.010, 0.040, 0.046), vec3(0.004, 0.012, 0.015), smoothstep(1.5, 11.0, d));
    // etched hairlines, very faint, fading with distance
    vec2 g = abs(fract(vW.xz * 0.5) - 0.5);
    float line = 1.0 - smoothstep(0.0, 0.012, min(g.x, g.y));
    col += vec3(0.05, 0.11, 0.12) * line * 0.08 * (1.0 - smoothstep(2.0, 10.0, d));
    for (int i = 0; i < 12; i++) {
      vec2 dd = vW.xz - uPools[i].xz;
      float r = length(dd);
      float k = uPoolLevel[i] * exp(-r * r * 1.15);
      col += uPoolColor[i] * k * 0.42;
      col += uPoolColor[i] * uPoolLevel[i] * exp(-r * 2.6) * 0.06;
      // a reflection streak toward the viewer, as on polished stone
      float st = exp(-dd.x * dd.x * 22.0) * smoothstep(0.0, 0.35, dd.y) * exp(-max(dd.y, 0.0) * 0.75);
      col += uPoolColor[i] * uPoolLevel[i] * st * 0.2;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

const MEM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vW;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const MEM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLen;
  uniform vec4 uHits[4];
  uniform vec3 uHitColor[4];
  uniform vec4 uAlarm;
  varying vec2 vUv;
  varying vec3 vW;
  void main() {
    float top = smoothstep(0.93, 1.0, vUv.y) * 0.5;
    float body = mix(0.05, 0.12, vUv.y);
    float hair = 1.0 - smoothstep(0.0, 0.02, abs(fract(vUv.x * uLen * 2.0) - 0.5) - 0.47);
    float sides = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.98, vUv.x);
    vec3 col = vec3(0.55, 0.85, 0.9) * (body + top * 0.5 + hair * 0.04);
    float a = (body + top * 0.45 + hair * 0.05) * sides;
    for (int i = 0; i < 4; i++) {
      float dx = (vUv.x - uHits[i].x) * uLen;
      float dy = (vUv.y - 0.55) * 0.6;
      float r = length(vec2(dx, dy));
      float ring = exp(-pow((r - fract(uTime * 0.9 + uHits[i].w) * 0.9) * 9.0, 2.0)) * (1.0 - fract(uTime * 0.9 + uHits[i].w));
      float core = exp(-r * r * 30.0);
      float k = uHits[i].y;
      col += uHitColor[i] * k * (core * 1.4 + ring * 0.9);
      a += k * (core * 0.9 + ring * 0.5);
    }
    // the guard acting: the whole curtain lights, brightest along its top edge
    float sweep = 0.6 + 0.4 * sin(vUv.x * uLen * 1.4 - uTime * 3.0);
    col += uAlarm.rgb * uAlarm.w * (0.3 + top * 3.0 + hair * 0.8) * sweep;
    a += uAlarm.w * (0.13 + top * 0.9 + hair * 0.25) * sides * sweep;
    gl_FragColor = vec4(col * a, a);
  }
`;

type AgentObj = { group: THREE.Group; core: THREE.Mesh; coreMat: THREE.MeshBasicMaterial; glow: THREE.Sprite; level: number; color: THREE.Color; shape: string };
type Beam = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; level: number; head: number; live: number; target: number; color: THREE.Color; seen: number; curve: THREE.QuadraticBezierCurve3; packet: THREE.Sprite; phase: number };

export function createScene(canvas: HTMLCanvasElement, opts: { mode: Mode; tools: string[]; reserved: string; reduced: boolean; labels: () => Record<string, HTMLElement | null>; onFrame?: () => void }): SceneHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, ...rendererOptions({ alpha: false }) });
  } catch {
    return null;
  }
  if (declineSoftware(renderer.getContext())) {
    renderer.dispose();
    return null;
  }
  const dprCap = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dprCap);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(C.field, 1);

  const scene = new THREE.Scene();
  scene.background = C.field.clone();
  scene.fog = new THREE.FogExp2(C.field.getHex(), 0.045);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = env;
  scene.environmentIntensity = 1.35;

  const key = new THREE.DirectionalLight(0xd8f6ff, 1.9);
  key.position.set(-4, 7, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fd8e6, 1.1);
  rim.position.set(6, 3, -6);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 80);
  const glowTex = glowTexture();

  /* Materials */
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe6fbff,
    metalness: 0,
    roughness: 0.05,
    transmission: 1,
    thickness: 0.9,
    ior: 1.5,
    dispersion: 0.18,
    iridescence: 0.55,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [180, 520],
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    attenuationColor: new THREE.Color("#9fe7e3"),
    attenuationDistance: 3.2,
    specularIntensity: 1,
    envMapIntensity: 1.35,
  });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0x15181b, metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: 0x6f6c66, metalness: 1, roughness: 0.38, envMapIntensity: 1.1 });

  /* Floor */
  const poolU = {
    uPools: { value: Array.from({ length: 12 }, () => new THREE.Vector3(0, -99, 0)) },
    uPoolColor: { value: Array.from({ length: 12 }, () => new THREE.Color(0, 0, 0)) },
    uPoolLevel: { value: new Array(12).fill(0) },
    uCenter: { value: new THREE.Vector3(0, 0, 0) },
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ uniforms: poolU, vertexShader: FLOOR_VERT, fragmentShader: FLOOR_FRAG }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  /* A lit backdrop behind the back row: the glass is seen against light, so it refracts something.
     It fades to the field colour, so its edges disappear into the fog. */
  const backdropU = { uField: { value: C.field.clone() }, uGlow: { value: new THREE.Color("#3f8f99") } };
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 10),
    new THREE.ShaderMaterial({
      uniforms: backdropU,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `uniform vec3 uField; uniform vec3 uGlow; varying vec2 vUv; void main(){
        float y = vUv.y;
        float x = exp(-pow((vUv.x - 0.544) * 5.8, 2.0));
        // rises from the field colour at the floor line, so the floor meets it without a seam
        float k = smoothstep(0.0, 0.2, y) * exp(-max(y - 0.08, 0.0) * 4.0) * (0.3 + 0.7 * x) * 0.85;
        gl_FragColor = vec4(mix(uField, uGlow, k), 1.0);
      }`,
      fog: false,
    }),
  );
  backdrop.position.set(6, 5, -11);
  scene.add(backdrop);

  /* Motes: a little dust in the light, for volume. Deterministic positions. */
  let motes: THREE.Points | null = null;
  {
    const N = 340;
    const pos = new Float32Array(N * 3);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = -2 + rnd() * 14;
      pos[i * 3 + 1] = 0.2 + rnd() * 4.2;
      pos[i * 3 + 2] = -9 + rnd() * 13;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    motes = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, size: 0.07, color: 0x9fe6ef, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    scene.add(motes);
  }

  /* Membrane */
  const memU = {
    uTime: { value: 0 },
    uLen: { value: 1 },
    uHits: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uHitColor: { value: Array.from({ length: 4 }, () => new THREE.Color(0, 0, 0)) },
    uAlarm: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
  let alarm = 0;
  let alarmTarget = 0;
  const alarmColor = new THREE.Color();
  const membrane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({ uniforms: memU, vertexShader: MEM_VERT, fragmentShader: MEM_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  );
  scene.add(membrane);

  /* Built per layout */
  let world = new THREE.Group();
  scene.add(world);
  let agents: Partial<Record<string, AgentObj>> = {};
  let chips: Record<string, { mesh: THREE.Mesh; glow: THREE.Sprite; level: number; color: THREE.Color; pos: V3 }> = {};
  let iris: THREE.Mesh[] = [];
  let irisOpen = 0;
  let gateRim: THREE.MeshBasicMaterial | null = null;
  let gateGlow: THREE.Sprite | null = null;
  let mode = opts.mode;
  let tools = opts.tools;
  let reserved = opts.reserved;
  const beams = new Map<string, Beam>();
  // Shared across every rebuild; disposed once, in dispose().
  const shared = new Set<THREE.Material>([glass, chrome, titanium]);

  /** Free every geometry and material under root, except the shared materials and the sprites' common quad. */
  function release(root: THREE.Object3D) {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry && !(o as THREE.Sprite).isSprite) m.geometry.dispose();
      const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
      for (const mat of mats) if (!shared.has(mat)) mat.dispose();
    });
  }

  const sprite = (color: THREE.Color, scale: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 }));
    s.scale.setScalar(scale);
    return s;
  };

  function nodePos(id: Node): V3 {
    if (id.startsWith("tool:")) {
      const c = chips[id.slice(5)];
      return c ? c.pos : [0, -99, 0];
    }
    const n = NODES[mode][id];
    return n ? n.p : [0, -99, 0];
  }

  function build() {
    scene.remove(world);
    // Beams, packets, cores, rims, cages and glows all live under world.
    release(world);
    beams.clear();
    gateRim = null;
    gateGlow = null;
    world = new THREE.Group();
    scene.add(world);
    agents = {};
    chips = {};
    iris = [];
    const N = NODES[mode];
    const s = mode === "wide" ? 1 : 0.9;

    for (const [id, n] of Object.entries(N)) {
      const g = new THREE.Group();
      g.position.set(n.p[0], 0, n.p[2]);
      world.add(g);
      let core: THREE.Mesh | null = null;
      const coreMat = new THREE.MeshBasicMaterial({ color: C.idle, toneMapped: false });
      if (n.shape === "slab") {
        if (id === "guard") continue;
        const w = 0.92 * s;
        const m = new THREE.Mesh(new RoundedBoxGeometry(w, n.h, 0.24, 4, 0.07), glass);
        m.position.y = n.h / 2 + 0.04;
        m.rotation.y = mode === "wide" ? -0.32 + n.p[0] * 0.04 : -0.2;
        g.add(m);
        core = new THREE.Mesh(new THREE.BoxGeometry(0.06, n.h * 0.8, 0.06), coreMat);
        core.position.y = n.h / 2 + 0.04;
        g.add(core);
        const base = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, 0.04, 0.34), chrome);
        base.position.y = 0.02;
        base.rotation.y = m.rotation.y;
        g.add(base);
      } else if (n.shape === "prism") {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.66 * s, 0.66 * s, n.h, 3, 1), glass);
        m.position.y = n.h / 2 + 0.04;
        m.rotation.y = 0.5;
        g.add(m);
        core = new THREE.Mesh(new THREE.BoxGeometry(0.05, n.h * 0.8, 0.05), coreMat);
        core.position.y = n.h / 2 + 0.04;
        g.add(core);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.74 * s, 0.74 * s, 0.04, 3), chrome);
        base.rotation.y = 0.5;
        base.position.y = 0.02;
        g.add(base);
      } else if (n.shape === "lens") {
        const r = 0.76 * s;
        const pts: THREE.Vector2[] = [];
        for (let i = 0; i <= 24; i++) {
          const a = (i / 24) * Math.PI;
          pts.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * 0.16));
        }
        const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), glass);
        m.rotation.x = Math.PI / 2;
        m.rotation.z = mode === "wide" ? 0.55 : 0.3;
        const holder = new THREE.Group();
        holder.position.y = n.h / 2 + 0.12;
        holder.add(m);
        // the core is a thin ring inside the lens, seen through the glass
        core = new THREE.Mesh(new THREE.TorusGeometry(r * 0.62, 0.018, 8, 72), coreMat);
        core.rotation.y = -(mode === "wide" ? 0.55 : 0.3);
        holder.add(core);
        g.add(holder);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, n.h / 2 - r + 0.2, 12), titanium);
        stem.position.y = (n.h / 2 - r + 0.2) / 2;
        g.add(stem);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 48), chrome);
        base.position.y = 0.025;
        g.add(base);
        core.position.set(0, 0, 0);
      } else if (n.shape === "ring") {
        const r = 0.82 * s;
        const holder = new THREE.Group();
        holder.position.y = n.h / 2 + 0.05;
        holder.rotation.y = mode === "wide" ? -0.62 : -0.35;
        g.add(holder);
        holder.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.075, 24, 96), chrome));
        const rimMat = new THREE.MeshBasicMaterial({ color: C.amber, toneMapped: false });
        gateRim = rimMat;
        const rimMesh = new THREE.Mesh(new THREE.TorusGeometry(r - 0.085, 0.012, 8, 96), rimMat);
        holder.add(rimMesh);
        for (let i = 0; i < 8; i++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(r * 0.95, r * 0.42, 0.018), chrome);
          const pivot = new THREE.Group();
          const a = (i / 8) * Math.PI * 2;
          pivot.position.set(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, (i % 2) * 0.02 - 0.01);
          pivot.rotation.z = a + Math.PI / 2;
          blade.position.x = -r * 0.32;
          pivot.add(blade);
          holder.add(pivot);
          iris.push(blade);
        }
        const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, n.h / 2 - r + 0.1, 0.1), chrome);
        stand.position.y = (n.h / 2 - r + 0.1) / 2;
        g.add(stand);
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.36), chrome);
        base.position.y = 0.025;
        g.add(base);
        gateGlow = sprite(C.amber, 2.6);
        gateGlow.position.y = n.h / 2 + 0.05;
        g.add(gateGlow);
        continue;
      } else if (n.shape === "emitter") {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
        lamp.position.y = n.h;
        g.add(lamp);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, n.h, 8), titanium);
        stem.position.y = n.h / 2;
        g.add(stem);
        const gl = sprite(C.white, 1.5);
        gl.position.y = n.h;
        g.add(gl);
        agents[id] = { group: g, core: lamp, coreMat: lamp.material as THREE.MeshBasicMaterial, glow: gl, level: 0.9, color: C.white.clone(), shape: "emitter" };
        continue;
      } else if (n.shape === "plinth") {
        // the outbox: a low machined disc with a light inlay that turns green when work is queued for a person
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.09, 72), chrome);
        m.position.y = 0.045;
        g.add(m);
        const top = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.016, 8, 96), coreMat);
        top.rotation.x = Math.PI / 2;
        top.position.y = 0.1;
        g.add(top);
        const gl = sprite(C.green, 1.4);
        gl.position.y = 0.2;
        g.add(gl);
        agents[id] = { group: g, core: top, coreMat, glow: gl, level: 0, color: C.idle.clone(), shape: "plinth" };
        continue;
      }
      if (core) {
        const gl = sprite(C.idle, 1.8 * s);
        gl.position.copy(core.parent === g ? core.position : new THREE.Vector3(0, n.h / 2 + 0.12, 0));
        g.add(gl);
        agents[id] = { group: g, core, coreMat, glow: gl, level: 0.1, color: C.idle.clone(), shape: n.shape };
      }
    }

    /* membrane geometry */
    const M = MEMBRANE[mode];
    const mdx = M.b[0] - M.a[0];
    const mdz = M.b[2] - M.a[2];
    const mlen = Math.hypot(mdx, mdz);
    membrane.scale.set(mlen, M.h, 1);
    membrane.rotation.y = Math.atan2(-mdz, mdx);
    membrane.position.set((M.a[0] + M.b[0]) / 2, M.h / 2, (M.a[2] + M.b[2]) / 2);
    memU.uLen.value = mlen;

    /* tool chips */
    const pos = shelf(mode, tools);
    for (const t of tools) {
      const p = pos[t];
      const isRes = t === reserved;
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(0.34 * s, 0.22 * s, 0.34 * s, 3, 0.04), isRes ? chrome : glass);
      mesh.position.set(p[0], 0.11 * s + 0.01, p[2]);
      mesh.rotation.y = 0.5;
      world.add(mesh);
      if (isRes) {
        // the cage: a vermilion frame around the reserved tool
        const cage = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s, 0.36 * s, 0.5 * s), new THREE.MeshBasicMaterial({ color: C.red, wireframe: true, toneMapped: false, transparent: true, opacity: 0.55 }));
        cage.position.copy(mesh.position);
        cage.position.y = 0.18 * s;
        cage.rotation.y = 0.5;
        world.add(cage);
      }
      const gl = sprite(isRes ? C.red : C.calm, 0.9 * s);
      gl.position.set(p[0], 0.2 * s, p[2]);
      world.add(gl);
      chips[t] = { mesh, glow: gl, level: isRes ? 0.25 : 0.08, color: (isRes ? C.red : C.calm).clone(), pos: [p[0], 0.2 * s, p[2]] };
    }

    /* camera */
    const cam = CAMERA[mode];
    camera.fov = cam.fov;
    camera.position.set(...cam.pos);
    camera.lookAt(new THREE.Vector3(...cam.target));
    poolU.uCenter.value.set(cam.target[0], 0, cam.target[2]);
  }

  /** Where the floor segment p→q crosses the membrane: [u along the membrane, t along p→q], or null. */
  function cross(p: V3, q: V3): [number, number] | null {
    const M = MEMBRANE[mode];
    const r = [q[0] - p[0], q[2] - p[2]];
    const sv = [M.b[0] - M.a[0], M.b[2] - M.a[2]];
    const den = r[0] * sv[1] - r[1] * sv[0];
    if (Math.abs(den) < 1e-6) return null;
    const w = [M.a[0] - p[0], M.a[2] - p[2]];
    const t = (w[0] * sv[1] - w[1] * sv[0]) / den;
    const u = (w[0] * r[1] - w[1] * r[0]) / den;
    if (t < 0 || t > 1 || u < 0 || u > 1) return null;
    return [u, t];
  }

  /* Beams */
  const anchor = (id: Node, toTool: boolean): THREE.Vector3 => {
    const p = nodePos(id);
    if (id.startsWith("tool:")) return new THREE.Vector3(p[0], 0.24, p[2]);
    const n = NODES[mode][id];
    if (!n) return new THREE.Vector3(...p);
    if (id === "guard") return new THREE.Vector3(p[0] + 0.4, 0.4, p[2]);
    const y = toTool ? 0.32 : n.shape === "emitter" ? n.h : n.shape === "plinth" ? n.h + 0.05 : Math.min(n.h * 0.55, 1.35);
    return new THREE.Vector3(p[0], y, p[2]);
  };

  function beamFor(from: Node, to: Node, status: Status): Beam | null {
    const k = `${from}>${to}`;
    const have = beams.get(k);
    if (have) return have;
    const toTool = to.startsWith("tool:");
    if (toTool && !chips[to.slice(5)]) return null;
    if (!toTool && !NODES[mode][to] && to !== "out") return null;
    const a = anchor(from, toTool);
    let b = anchor(to, false);
    const M = MEMBRANE[mode];
    // a denied call stops at the membrane
    if (toTool && to.slice(5) === reserved) {
      const c = cross([a.x, 0, a.z], [b.x, 0, b.z]);
      if (c) b = new THREE.Vector3(a.x + (b.x - a.x) * c[1], M.h * 0.6, a.z + (b.z - a.z) * c[1]);
    }
    const mid = a.clone().lerp(b, 0.5);
    const dist = a.distanceTo(b);
    mid.y += toTool ? 0.15 + dist * 0.06 : 0.45 + dist * 0.16;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 72, toTool ? 0.011 : 0.017, 6, false);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: statusColor(status).clone() }, uTime: { value: 0 }, uLevel: { value: 0 }, uHead: { value: 0 }, uLive: { value: 0 } },
      vertexShader: BEAM_VERT,
      fragmentShader: BEAM_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(geo, mat);
    world.add(mesh);
    // a packet of light that travels the beam while the work is live
    const packet = sprite(statusColor(status), toTool ? 0.32 : 0.5);
    (packet.material as THREE.SpriteMaterial).opacity = 0;
    world.add(packet);
    const beam: Beam = { mesh, mat, level: 0, head: opts.reduced ? 1 : 0, live: 0, target: 0, color: statusColor(status).clone(), seen: 0, curve, packet, phase: beams.size * 0.37 };
    beams.set(k, beam);
    return beam;
  }

  let state: SceneState | null = null;
  let hits: { x: number; level: number; color: THREE.Color; live: boolean }[] = [];

  function update(s: SceneState) {
    state = s;
    invalidate();
    const latest = new Map<string, { n: number; live: boolean; status: Status }>();
    for (const e of s.edges) {
      const k = `${e.from}>${e.to}`;
      const prev = latest.get(k);
      if (!prev || e.n >= prev.n) latest.set(k, { n: e.n, live: e.live || (prev?.live ?? false), status: e.status });
      beamFor(e.from, e.to, e.status);
    }
    const maxN = s.edges.reduce((m, e) => Math.max(m, e.n), 0);
    beams.forEach((b, k) => {
      const l = latest.get(k);
      if (!l) {
        b.target = 0;
        b.live = 0;
        return;
      }
      const age = maxN - l.n;
      b.target = l.live ? 1 : age < 3 ? 0.42 : 0.2;
      b.live = l.live ? 1 : 0;
      const col = statusColor(l.status);
      b.color.copy(col);
      if (!opts.reduced && l.live && b.seen !== l.n) {
        b.head = 0;
      }
      b.seen = l.n;
      if (opts.reduced) b.head = 1;
    });
    alarmTarget = s.alarm ? 1 : 0;
    if (s.alarm) alarmColor.copy(statusColor(s.alarm));
    if (opts.reduced) alarm = alarmTarget;
    // membrane hits: live tool calls crossing the guard
    hits = s.edges
      .filter((e) => e.to.startsWith("tool:") && (e.live || e.status === "denied"))
      .slice(-4)
      .map((e) => {
        const c = cross(nodePos(e.from), nodePos(e.to));
        return { x: c ? c[0] : -9, level: c ? (e.live ? 1 : 0.55) : 0, color: statusColor(e.status), live: e.live };
      });
    // tool chips light when called
    for (const [t, c] of Object.entries(chips)) {
      const e = [...s.edges].reverse().find((x) => x.to === `tool:${t}`);
      const isRes = t === reserved;
      c.level = e?.live ? 1 : e ? 0.32 : isRes ? 0.28 : 0.08;
      c.color.copy(e ? statusColor(e.status) : isRes ? C.red : C.calm);
    }
  }

  /* Resize: canvas fills its box; the camera keeps the layout's framing. */
  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    // Fixed vertical field of view. Wide: the frustum is anchored to the right
    // edge, so a wider stage reveals more empty field on the left (where the
    // headline sits). Tall: anchored to the centre. Labels follow the same rule.
    const ref = CAMERA[mode];
    const a = w / h;
    const top = camera.near * Math.tan((ref.fov * Math.PI) / 360);
    const right = mode === "wide" ? top * ref.aspect : top * a;
    const left = right - 2 * top * a;
    camera.aspect = a;
    camera.fov = ref.fov;
    camera.projectionMatrix.makePerspective(left, right, top, -top, camera.near, camera.far);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    invalidate();
  }

  /* Labels follow the projected anchors (the camera drifts a little).
     They are written only when the camera moved or the labels or layout changed. */
  const v = new THREE.Vector3();
  const lastCam = new THREE.Vector3(NaN, NaN, NaN);
  let labelsDirty = true;
  function placeLabels() {
    if (!labelsDirty && camera.position.equals(lastCam)) return;
    labelsDirty = false;
    lastCam.copy(camera.position);
    camera.updateMatrixWorld();
    const els = opts.labels();
    const N = NODES[mode];
    for (const [id, el] of Object.entries(els)) {
      if (!el) continue;
      let p: V3 | undefined;
      if (id.startsWith("tool:")) {
        const c = chips[id.slice(5)];
        if (c) p = chipLabelPoint([c.pos[0], 0, c.pos[2]]);
      } else if (N[id]) p = labelPoint(N[id], mode);
      if (!p) continue;
      v.set(...p).project(camera);
      el.style.left = `${((v.x + 1) / 2) * 100}%`;
      el.style.top = `${((1 - v.y) / 2) * 100}%`;
    }
  }

  /* The loop runs while active. Under reduced motion nothing moves on its own,
     so a frame is drawn only when the state, the layout or the size changes. */
  let active = true;
  let raf = 0;
  // Nothing is drawn until every shader has compiled off the main thread
  // (KHR_parallel_shader_compile where the GPU offers it); the poster stays up.
  let compiled = false;
  function invalidate() {
    labelsDirty = true;
    kick();
  }
  function kick() {
    if (raf || !active || !compiled) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  let last = performance.now();
  let time = 0;
  let pointer = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
  };
  canvas.parentElement?.addEventListener("pointermove", onPointer);
  let slowFrames = 0;

  const tmpCol = new THREE.Color();
  function frame(now: number) {
    raf = 0;
    if (!active) return;
    if (!opts.reduced) raf = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;
    if (dt > 0.05 && !opts.reduced) slowFrames++;
    if (slowFrames > 40 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(1);
      resize();
      slowFrames = 0;
    }
    time += opts.reduced ? 0 : dt;
    // Reduced motion: each drawn frame lands on its final values, with no easing.
    const ease = opts.reduced ? 1 : 1 - Math.exp(-dt * 6);

    // camera drift and parallax (none under reduced motion)
    const cam = CAMERA[mode];
    if (!opts.reduced) {
      const dx = Math.sin(time * 0.08) * 0.22 + pointer.x * 0.28;
      const dy = Math.sin(time * 0.06) * 0.06 - pointer.y * 0.12;
      camera.position.set(cam.pos[0] + dx, cam.pos[1] + dy, cam.pos[2]);
      camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
    }

    const s = state;
    let pool = 0;
    const setPool = (p: V3, col: THREE.Color, level: number) => {
      if (pool >= 12) return;
      poolU.uPools.value[pool].set(p[0], 0, p[2]);
      poolU.uPoolColor.value[pool].copy(col);
      poolU.uPoolLevel.value[pool] = level;
      pool++;
    };
    for (const [id, a] of Object.entries(agents)) {
      if (!a) continue;
      const st: AgentState | "obj" = id === "obj" ? "obj" : id === "out" ? (s?.gate === "open" ? "done" : "idle") : (s?.agents[id as AgentId] ?? "idle");
      let [col, level] = stateColor(st);
      if (id === "out" && s?.gate === "open") [col, level] = [C.green, 0.9];
      if (id === "out" && s?.gate === "escalated") [col, level] = [C.amber, 0.8];
      if (id === "ver" && st === "done") [col, level] = [C.green, 0.55];
      if (s?.focus && s.focus !== id && id !== "obj") level *= 0.35;
      const flicker = st === "working" && !opts.reduced ? 0.82 + Math.sin(time * 9 + a.group.position.x) * 0.12 + Math.sin(time * 23) * 0.06 : 1;
      a.level += (level * flicker - a.level) * ease;
      a.color.lerp(col, ease);
      tmpCol.copy(a.color).multiplyScalar(0.3 + a.level * 2.4);
      a.coreMat.color.copy(tmpCol);
      (a.glow.material as THREE.SpriteMaterial).color.copy(a.color);
      (a.glow.material as THREE.SpriteMaterial).opacity = Math.min(1, a.level * 0.95);
      const n = NODES[mode][id];
      if (n) setPool(n.p, a.color, a.level * (id === "obj" ? 0.5 : 0.85));
    }
    // gate
    const gs = s?.gate ?? "closed";
    const gateCol = gs === "open" ? C.green : gs === "escalated" ? C.amber : gs === "waiting" ? C.amber : C.calm;
    const pulse = gs === "waiting" && !opts.reduced ? 0.7 + Math.sin(time * 3.2) * 0.3 : 1;
    const gateLevel = (gs === "waiting" ? 1 : gs === "open" ? 0.9 : gs === "escalated" ? 0.7 : 0.18) * pulse;
    if (gateRim) gateRim.color.copy(gateCol).multiplyScalar(0.3 + gateLevel * 1.4);
    if (gateGlow) {
      (gateGlow.material as THREE.SpriteMaterial).color.copy(gateCol);
      (gateGlow.material as THREE.SpriteMaterial).opacity = gateLevel * 0.85;
    }
    setPool(NODES[mode].gate.p, gateCol, gateLevel * 0.9);
    const openT = gs === "open" ? 1 : 0;
    irisOpen += (openT - irisOpen) * (opts.reduced ? 1 : 1 - Math.exp(-dt * 2.5));
    iris.forEach((b) => {
      (b.parent as THREE.Group).rotation.z = (b.parent as THREE.Group).rotation.z; // keep pivot angle
      b.rotation.z = -irisOpen * 1.15;
      b.position.x = -0.82 * 0.32 - irisOpen * 0.32;
    });
    // chips
    for (const c of Object.values(chips)) {
      const sm = c.glow.material as THREE.SpriteMaterial;
      sm.color.copy(c.color);
      sm.opacity += (c.level - sm.opacity) * ease;
      if (c.level > 0.3) setPool(c.pos, c.color, c.level * 0.4);
    }
    for (let i = pool; i < 12; i++) poolU.uPoolLevel.value[i] = 0;

    // beams
    beams.forEach((b) => {
      b.level += (b.target - b.level) * ease;
      if (b.head < 1) b.head = Math.min(1, b.head + dt * 1.6);
      b.mat.uniforms.uLevel.value = b.level;
      b.mat.uniforms.uHead.value = b.head;
      b.mat.uniforms.uLive.value += (b.live - b.mat.uniforms.uLive.value) * ease;
      b.mat.uniforms.uTime.value = time;
      (b.mat.uniforms.uColor.value as THREE.Color).lerp(b.color, ease);
      b.mesh.visible = b.level > 0.01;
      const lv = b.mat.uniforms.uLive.value as number;
      const pm = b.packet.material as THREE.SpriteMaterial;
      if (lv > 0.05 && !opts.reduced) {
        const u = b.head < 1 ? b.head : (time * 0.55 + b.phase) % 1;
        b.curve.getPoint(u, b.packet.position);
        pm.color.copy(b.color);
        pm.opacity = lv * 0.95 * Math.sin(Math.PI * Math.min(1, u * 1.05));
        b.packet.visible = true;
      } else b.packet.visible = false;
    });
    if (motes) {
      motes.rotation.y = time * 0.006;
      (motes.material as THREE.PointsMaterial).opacity = 0.5 + Math.sin(time * 0.4) * 0.1;
    }
    // membrane
    memU.uTime.value = time;
    alarm += (alarmTarget - alarm) * (opts.reduced ? 1 : Math.min(1, dt * 4));
    memU.uAlarm.value.set(alarmColor.r, alarmColor.g, alarmColor.b, alarm);
    for (let i = 0; i < 4; i++) {
      const h = hits[i];
      memU.uHits.value[i].set(h ? h.x : 0, h ? h.level : 0, 0, i * 0.37);
      memU.uHitColor.value[i].copy(h ? h.color : C.ice);
    }

    renderer.render(scene, camera);
    placeLabels();
    opts.onFrame?.();
  }
  build();
  resize();
  const warmed = () => {
    compiled = true;
    kick();
  };
  renderer.compileAsync(scene, camera).then(warmed, warmed);

  return {
    update,
    setLayout(m, t, r) {
      mode = m;
      tools = t;
      reserved = r;
      build();
      resize();
      if (state) update(state);
    },
    resize,
    setActive(on) {
      active = on;
      if (on) invalidate();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      raf = 0;
      canvas.parentElement?.removeEventListener("pointermove", onPointer);
      // Floor, backdrop, motes, membrane and the built world, with all their materials.
      release(scene);
      beams.clear();
      glass.dispose();
      chrome.dispose();
      titanium.dispose();
      env.dispose();
      pmrem.dispose();
      glowTex.dispose();
      renderer.dispose();
    },
  };
}
