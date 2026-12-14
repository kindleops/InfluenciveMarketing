/* Concept A, "Architectural Intelligence": the instrument.

   One machined sculpture in a dark concrete gallery, read bottom to top:
     BUILD     a turned aluminium chassis: two plates on eight titanium
               columns, a cobalt channel cut into the lower plate;
     AUTOMATE  an optical glass sphere on the spine, a lattice of light inside
               it, held in three nested gimbal rings;
     GROW      a tapered glass spire rising from the top pivot, ringed by
               machined collars at widening intervals: a growth curve.
   One glass spine runs through all three and carries the light between them.

   The same module draws the offline posters (quality "offline": jittered
   accumulation, full-resolution reflections) and the live scene (quality
   "live"), so the live canvas lands on the poster without a jump.

   Rendering: physical materials (transmission, IOR, dispersion, anisotropic
   brushed metal, clearcoat), a procedural studio environment through PMREM,
   rect-area key and rim lights, a VSM spot shadow, a blurred planar
   reflection in the polished floor whose blur grows with distance from the
   floor, threshold bloom that only true light sources reach, ACES tone
   mapping and a filmic grade. No per-frame allocation. */

import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Pillar = "build" | "automate" | "grow";
export type Composition = "desktop" | "mobile";
export type Quality = "live" | "offline";
export type Focus = Record<Pillar, number>;
/** Pointer in -1..1 on both axes; drives a gentle orbit and the key light. */
export type Look = { x: number; y: number };

type Comp = {
  aspect: number;
  fov: number;
  dist: number;
  eye: number;
  /** World height that sits at the vertical centre of the frame. */
  frameY: number;
  /** Horizontal lens shift in NDC: positive moves the sculpture right. */
  shiftX: number;
  washX: number;
  wallZ: number;
};

export const COMPOSITIONS: Record<Composition, Comp> = {
  desktop: { aspect: 16 / 9, fov: 23, dist: 11.2, eye: 0.92, frameY: 1.64, shiftX: 0.25, washX: 0.05, wallZ: -6.2 },
  mobile: { aspect: 1080 / 2340, fov: 29, dist: 14.5, eye: 1.0, frameY: 3.12, shiftX: -0.12, washX: 0.0, wallZ: -6.2 },
};

export type Instrument = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  setComposition(c: Composition): void;
  resize(w: number, h: number, dpr: number): void;
  /** Advance by dt seconds towards the focus and look targets, then draw. */
  frame(dt: number, focus: Focus, look: Look): void;
  /** Jump to a state without easing (first frame, posters). */
  snap(focus: Focus, look?: Look, t?: number): void;
  /** Offline: accumulate `samples` jittered frames, then draw. */
  still(samples: number): void;
  /** Sculpture-space points to percent of the frame. */
  project(pts: [number, number, number][]): [number, number][];
  dispose(): void;
};

// ------------------------------------------------------------------ palette
const lin = (hex: string) => new THREE.Color(hex); // three converts sRGB hex to linear
const COBALT = lin("#2f5bff");
const GLINT = lin("#8fa8ff");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

// ------------------------------------------------------------------ geometry
/** A lathe from a closed profile of [r, y] corners. Every corner gets a small
    chamfer, and each flat gets extra points beside it so the flats stay flat
    while the edges catch a crisp highlight, as on a machined part. */
function machined(corners: [number, number][], bevel: number, segments: number) {
  const pts: THREE.Vector2[] = [];
  const n = corners.length;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector2(...corners[i]);
    const prev = i > 0 ? new THREE.Vector2(...corners[i - 1]) : null;
    const next = i < n - 1 ? new THREE.Vector2(...corners[i + 1]) : null;
    if (!prev || !next || bevel <= 0) {
      pts.push(p);
      continue;
    }
    const din = p.clone().sub(prev);
    const dout = next.clone().sub(p);
    const b = Math.min(bevel, din.length() * 0.3, dout.length() * 0.3);
    din.normalize();
    dout.normalize();
    pts.push(p.clone().addScaledVector(din, -b * 2.2));
    pts.push(p.clone().addScaledVector(din, -b));
    pts.push(p.clone().addScaledVector(dout, b));
    pts.push(p.clone().addScaledVector(dout, b * 2.2));
  }
  return withTangents(new THREE.LatheGeometry(pts, segments));
}

/** Explicit tangents (circumferential on a lathe), so anisotropic brushing
    stays clean at grazing angles; degenerate pole triangles get a default. */
function withTangents(g: THREE.BufferGeometry) {
  g.computeTangents();
  const t = g.attributes.tangent;
  for (let i = 0; i < t.count; i++) {
    const x = t.getX(i);
    if (!Number.isFinite(x) || !Number.isFinite(t.getY(i)) || !Number.isFinite(t.getZ(i))) t.setXYZW(i, 1, 0, 0, 1);
  }
  return g;
}

/** A band ring (gimbal) around the local z axis. */
function band(r: number, radial: number, axial: number, segments: number) {
  const g = machined(
    [
      [r - radial / 2, -axial / 2],
      [r + radial / 2, -axial / 2],
      [r + radial / 2, axial / 2],
      [r - radial / 2, axial / 2],
      [r - radial / 2, -axial / 2 + 0.0001],
    ],
    Math.min(radial, axial) * 0.12,
    segments,
  );
  g.rotateX(Math.PI / 2);
  return g;
}


/** A thin cylinder between two points. */
function strut(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 8) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1, true);
  g.translate(0, d.length() / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

function icoVertices(r: number) {
  const ico = new THREE.IcosahedronGeometry(r, 0);
  const p = ico.attributes.position;
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    if (!out.some((o) => o.distanceToSquared(v) < 1e-6)) out.push(v);
  }
  ico.dispose();
  return out;
}

// ------------------------------------------------------------------ shaders
const FS_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** Light carried in the glass: HDR colour, a steady base, a focus gain and a
    travelling pulse along the sculpture's height. */
function lightMaterial(color: THREE.Color, base: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: color.clone() },
      uBase: { value: base },
      uGain: { value: 0 },
      uPulseY: { value: -10 },
      uPulseW: { value: 0.16 },
      uPulseGain: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying float vY;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        vY = w.y;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uBase; uniform float uGain; uniform float uPulseY; uniform float uPulseW; uniform float uPulseGain;
      varying float vY;
      void main(){
        float d = (vY - uPulseY) / uPulseW;
        float p = exp(-d * d);
        gl_FragColor = vec4(uColor * (uBase + uGain + p * uPulseGain), 1.0);
      }`,
  });
}

const BLUR_FRAG = /* glsl */ `
  uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
  void main(){
    vec3 c = texture2D(tMap, vUv).rgb * 0.2270270270;
    c += (texture2D(tMap, vUv + uDir * 1.3846153846).rgb + texture2D(tMap, vUv - uDir * 1.3846153846).rgb) * 0.3162162162;
    c += (texture2D(tMap, vUv + uDir * 3.2307692308).rgb + texture2D(tMap, vUv - uDir * 3.2307692308).rgb) * 0.0702702703;
    gl_FragColor = vec4(c, 1.0);
  }`;

const PREFILTER_FRAG = /* glsl */ `
  uniform sampler2D tMap; uniform vec2 uTexel; uniform float uTh; uniform float uKnee; varying vec2 vUv;
  vec3 tap(vec2 o){ return min(texture2D(tMap, vUv + o * uTexel).rgb, vec3(48.0)); }
  void main(){
    vec3 c = (tap(vec2(-0.5,-0.5)) + tap(vec2(0.5,-0.5)) + tap(vec2(-0.5,0.5)) + tap(vec2(0.5,0.5))) * 0.25;
    float br = max(c.r, max(c.g, c.b));
    float soft = clamp(br - uTh + uKnee, 0.0, 2.0 * uKnee);
    soft = soft * soft / (4.0 * uKnee + 1e-4);
    float w = max(soft, br - uTh) / max(br, 1e-4);
    gl_FragColor = vec4(c * w, 1.0);
  }`;

const DOWN_FRAG = /* glsl */ `
  uniform sampler2D tMap; uniform vec2 uTexel; varying vec2 vUv;
  void main(){
    vec2 h = uTexel;
    vec3 c = texture2D(tMap, vUv).rgb * 4.0;
    c += texture2D(tMap, vUv + vec2(-h.x, -h.y)).rgb;
    c += texture2D(tMap, vUv + vec2(h.x, -h.y)).rgb;
    c += texture2D(tMap, vUv + vec2(-h.x, h.y)).rgb;
    c += texture2D(tMap, vUv + vec2(h.x, h.y)).rgb;
    gl_FragColor = vec4(c / 8.0, 1.0);
  }`;

const UP_FRAG = /* glsl */ `
  uniform sampler2D tMap; uniform sampler2D tAdd; uniform vec2 uTexel; varying vec2 vUv;
  void main(){
    vec2 h = uTexel;
    vec3 c = texture2D(tMap, vUv + vec2(-h.x * 2.0, 0.0)).rgb;
    c += texture2D(tMap, vUv + vec2(-h.x, h.y)).rgb * 2.0;
    c += texture2D(tMap, vUv + vec2(0.0, h.y * 2.0)).rgb;
    c += texture2D(tMap, vUv + vec2(h.x, h.y)).rgb * 2.0;
    c += texture2D(tMap, vUv + vec2(h.x * 2.0, 0.0)).rgb;
    c += texture2D(tMap, vUv + vec2(h.x, -h.y)).rgb * 2.0;
    c += texture2D(tMap, vUv + vec2(0.0, -h.y * 2.0)).rgb;
    c += texture2D(tMap, vUv + vec2(-h.x, -h.y)).rgb * 2.0;
    gl_FragColor = vec4(c / 12.0 + texture2D(tAdd, vUv).rgb, 1.0);
  }`;

const ACCUM_FRAG = /* glsl */ `
  uniform sampler2D tMap; uniform float uScale; varying vec2 vUv;
  void main(){ gl_FragColor = vec4(texture2D(tMap, vUv).rgb * uScale, 1.0); }`;

/* The grade: ACES (three's fit), then a restrained filmic finish. Grain is
   seeded by pixel and never by time on the posters, so the lit variants of a
   poster difference cleanly against the base. */
const COMPOSITE_FRAG = /* glsl */ `
  uniform sampler2D tScene; uniform sampler2D tBloom; uniform vec2 uRes;
  uniform float uExposure; uniform float uBloom; uniform float uVig; uniform float uGrain; uniform float uCA; uniform float uSeed; uniform float uSat;
  uniform vec3 uLift; uniform vec3 uWarm;
  varying vec2 vUv;
  vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
  vec3 aces(vec3 c){
    const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
    const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
    c = I * (c / 0.6); c = RRTAndODTFit(c); c = O * c; return clamp(c, 0.0, 1.0);
  }
  vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
  float hash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  void main(){
    vec2 d = vUv - 0.5;
    float r2 = dot(d * vec2(uRes.x / uRes.y, 1.0), d * vec2(uRes.x / uRes.y, 1.0));
    vec3 c;
    c.r = texture2D(tScene, vUv - d * uCA * r2).r;
    c.g = texture2D(tScene, vUv).g;
    c.b = texture2D(tScene, vUv + d * uCA * r2).b;
    c += texture2D(tBloom, vUv).rgb * uBloom;
    c *= uExposure;
    c = aces(c);
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(l), c, uSat);
    c *= mix(vec3(1.0), uWarm, smoothstep(0.18, 0.85, l));
    c += uLift * (1.0 - smoothstep(0.0, 0.2, l));
    c *= 1.0 - uVig * smoothstep(0.25, 1.25, sqrt(r2) * 1.6);
    c = toSRGB(c);
    float g = hash(gl_FragCoord.xy + uSeed) + hash(gl_FragCoord.xy * 1.37 + uSeed + 17.0) - 1.0;
    c += g * uGrain * (0.45 + 0.55 * (1.0 - l));
    gl_FragColor = vec4(c, 1.0);
  }`;

/* Value noise shared by the floor and the wall. */
const NOISE_GLSL = /* glsl */ `
  float aHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float aNoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(aHash(i), aHash(i + vec2(1.0, 0.0)), f.x), mix(aHash(i + vec2(0.0, 1.0)), aHash(i + vec2(1.0, 1.0)), f.x), f.y); }
  float aFbm(vec2 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ s += a * aNoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
`;

// ------------------------------------------------------------------ scene
export function createInstrument(renderer: THREE.WebGLRenderer, opts: { quality: Quality; composition: Composition }): Instrument {
  const offline = opts.quality === "offline";
  let comp = COMPOSITIONS[opts.composition];

  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.shadowMap.autoUpdate = false;
  RectAreaLightUniformsLib.init();

  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => {
    disposables.push(x);
    return x;
  };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const camera = new THREE.PerspectiveCamera(comp.fov, comp.aspect, 0.5, 60);
  const mirrorCam = new THREE.PerspectiveCamera();

  // ---------------------------------------------------------- environment
  // A procedural studio: a dark room with an overhead softbox, a tall key
  // strip on the left, the slit's rim behind and a faint warm floor bounce.
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x020203);
  const panel = (w: number, h: number, c: [number, number, number], pos: [number, number, number], look: [number, number, number], round = false) => {
    const m = new THREE.Mesh(round ? new THREE.CircleGeometry(w / 2, 48) : new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(...look);
    envScene.add(m);
  };
  panel(4.2, 1.1, [3.2, 3.1, 2.95], [-0.4, 6, 0.9], [0, 0, 0]); // overhead strip softbox
  panel(1.1, 5, [3.6, 3.5, 3.3], [-5.2, 2.2, 2.6], [0, 1.2, 0]); // key strip, left front
  panel(0.6, 6, [1.6, 1.62, 1.7], [4.6, 2.6, 1.2], [0, 1.2, 0]); // thin fill strip, right
  panel(0.28, 8, [5.5, 5.4, 5.2], [0.6, 3, -6.2], [0, 1.2, 0]); // the slit
  panel(2.8, 2.8, [7, 6.85, 6.6], [-3.2, 4.6, 4.4], [0, 1.3, 0], true); // octabox // window softbox: the glass's highlight
  panel(10, 10, [0.012, 0.011, 0.01], [0, -0.02, 0], [0, 1, 0]); // floor
  panel(6, 2.5, [0.05, 0.05, 0.055], [0, 1.4, 7], [0, 1.2, 0]); // faint front wall
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.006);
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  keep(envRT);
  scene.environment = envRT.texture;

  // ---------------------------------------------------------- materials
  const SEG = offline ? 256 : 144;
  const brushed = keep(
    new THREE.MeshPhysicalMaterial({ color: lin("#d4d5d7"), metalness: 1, roughness: 0.3, anisotropy: 0.75, envMapIntensity: 0.9 }),
  );
  const titanium = keep(
    new THREE.MeshPhysicalMaterial({ color: lin("#a39e96"), metalness: 1, roughness: 0.2, anisotropy: 0.45, envMapIntensity: 0.95 }),
  );
  const polished = keep(
    new THREE.MeshPhysicalMaterial({ color: lin("#e4e5e8"), metalness: 1, roughness: 0.1, anisotropy: 0.35, envMapIntensity: 1.0 }),
  );
  const anodized = keep(
    new THREE.MeshPhysicalMaterial({ color: lin("#121317"), metalness: 0.7, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 0.9 }),
  );
  const engraved = keep(new THREE.MeshPhysicalMaterial({ color: lin("#0b0b0d"), metalness: 0.5, roughness: 0.6 }));
  const glass = keep(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0,
      transmission: 1,
      thickness: 0.14,
      ior: 1.7,
      clearcoat: 1,
      clearcoatRoughness: 0,
      dispersion: 0.08,
      attenuationColor: lin("#d6deef"),
      attenuationDistance: 2.4,
      specularIntensity: 1,
      envMapIntensity: 2.6,
    }),
  );
  const glassSpire = keep(glass.clone());
  glassSpire.thickness = 0.08;
  glassSpire.clearcoat = 0;
  glassSpire.dispersion = 0.2;
  const glassRod = keep(glass.clone());
  glassRod.thickness = 0.06;
  glassRod.clearcoat = 0;

  // ---------------------------------------------------------- sculpture
  const world = new THREE.Group();
  scene.add(world);
  const sculpt = new THREE.Group();
  world.add(sculpt);

  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = sculpt, shadow = true) => {
    keep(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = shadow;
    mesh.receiveShadow = false;
    parent.add(mesh);
    return mesh;
  };

  type LightEl = { mat: THREE.ShaderMaterial; part: Pillar | "spine"; gain: number };
  const lightEls: LightEl[] = [];
  const addLight = (g: THREE.BufferGeometry, color: THREE.Color, base: number, part: LightEl["part"], gain: number, parent: THREE.Object3D = sculpt) => {
    const mat = keep(lightMaterial(color, base));
    lightEls.push({ mat, part, gain });
    const mesh = add(g, mat, parent, false);
    return mesh;
  };

  // ---- BUILD: the chassis
  const Y_LOW = 0.022;
  const Y_LOW_TOP = 0.15;
  const Y_UP = 0.47;
  const Y_UP_TOP = 0.545;
  add(new THREE.CylinderGeometry(0.93, 0.93, Y_LOW, 96), anodized); // shadow-gap foot
  sculpt.children[sculpt.children.length - 1].position.y = Y_LOW / 2;
  // Lower plate: turned aluminium, a fine groove on the flank, a recessed
  // cobalt channel in the top face.
  add(
    machined(
      [
        [0.0, Y_LOW],
        [1.0, Y_LOW],
        [1.0, 0.078],
        [0.994, 0.081],
        [1.0, 0.084],
        [1.0, Y_LOW_TOP],
        [0.84, Y_LOW_TOP],
        [0.84, Y_LOW_TOP - 0.016],
        [0.81, Y_LOW_TOP - 0.016],
        [0.81, Y_LOW_TOP],
        [0.095, Y_LOW_TOP],
        [0.095, Y_LOW_TOP - 0.01],
        [0.0, Y_LOW_TOP - 0.01],
      ],
      0.004,
      SEG,
    ),
    brushed,
  );
  // the channel's light, at the bottom of the groove
  addLight(new THREE.RingGeometry(0.814, 0.836, SEG, 1).rotateX(-Math.PI / 2).translate(0, Y_LOW_TOP - 0.012, 0), COBALT, 1.6, "build", 22);
  // a lens in the centre where the spine begins
  // index ticks around the top face, every five degrees, longer every thirty
  {
    const ticks: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const long = i % 6 === 0;
      const len = long ? 0.06 : 0.032;
      const g = new THREE.BoxGeometry(len, 0.003, 0.0045);
      g.translate(0.975 - len / 2, Y_LOW_TOP + 0.0004, 0);
      g.rotateY(a);
      ticks.push(g);
    }
    add(mergeGeometries(ticks)!, engraved, sculpt, false);
    ticks.forEach((g) => g.dispose());
  }
  // the fluted drum between the plates: seventy-two titanium fins around a
  // core that carries the light, which shows between the fins
  {
    const FINS = 72;
    const fh = Y_UP - Y_LOW_TOP;
    const fins: THREE.BufferGeometry[] = [];
    for (let i = 0; i < FINS; i++) {
      const g = new THREE.BoxGeometry(0.072, fh - 0.03, 0.011);
      g.translate(0.632, Y_LOW_TOP + fh / 2, 0);
      g.rotateY((i / FINS) * Math.PI * 2);
      fins.push(g);
    }
    add(mergeGeometries(fins)!, titanium);
    fins.forEach((g) => g.dispose());
    // bands top and bottom that hold the fins
    add(machined([[0.58, Y_LOW_TOP], [0.69, Y_LOW_TOP], [0.69, Y_LOW_TOP + 0.016], [0.58, Y_LOW_TOP + 0.016]], 0.003, SEG), polished);
    add(machined([[0.58, Y_UP - 0.016], [0.69, Y_UP - 0.016], [0.69, Y_UP], [0.58, Y_UP]], 0.003, SEG), polished);
    addLight(new THREE.CylinderGeometry(0.594, 0.594, fh, SEG, 1, true).translate(0, Y_LOW_TOP + fh / 2, 0), COBALT, 0.08, "build", 7);
    const heads: THREE.BufferGeometry[] = [];
    const sockets: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * 0.77;
      const z = Math.sin(a) * 0.77;
      heads.push(machined([[0, 0], [0.022, 0], [0.022, 0.01], [0, 0.01]], 0.003, 32).translate(x, Y_UP_TOP, z));
      sockets.push(new THREE.CircleGeometry(0.0105, 6).rotateX(-Math.PI / 2).translate(x, Y_UP_TOP + 0.0105, z));
    }
    add(mergeGeometries(heads)!, polished, sculpt, false);
    add(mergeGeometries(sockets)!, engraved, sculpt, false);
    [...heads, ...sockets].forEach((g) => g.dispose());
  }
  // upper plate and hub
  add(
    machined(
      [
        [0.0, Y_UP],
        [0.84, Y_UP],
        [0.84, Y_UP_TOP],
        [0.16, Y_UP_TOP],
        [0.13, Y_UP_TOP + 0.05],
        [0.0, Y_UP_TOP + 0.05],
      ],
      0.004,
      SEG,
    ),
    brushed,
  );

  // ---- the spine
  const CORE_Y = 1.36;
  const R_SPHERE = 0.45;
  const CROWN_Y0 = 2.13;
  const CROWN_TOP = 3.42;
  const SPINE_TOP = CROWN_Y0;
  add(new THREE.CylinderGeometry(0.028, 0.028, SPINE_TOP - Y_LOW_TOP, 48, 1, true).translate(0, (SPINE_TOP + Y_LOW_TOP) / 2, 0), glassRod, sculpt, false);
  addLight(new THREE.CylinderGeometry(0.0065, 0.0065, SPINE_TOP - Y_LOW_TOP, 12, 1, true).translate(0, (SPINE_TOP + Y_LOW_TOP) / 2, 0), new THREE.Color().lerpColors(COBALT, GLINT, 0.45), 1.9, "spine", 0);
  // collars where the spine passes the hub, enters and leaves the sphere
  for (const [y, h] of [
    [Y_UP_TOP + 0.05, 0.05],
    [CORE_Y - R_SPHERE - 0.035, 0.035],
    [CORE_Y + R_SPHERE, 0.035],
  ] as [number, number][]) {
    add(machined([[0.0285, 0], [0.05, 0], [0.05, h], [0.0285, h]], 0.004, 64).translate(0, y, 0), polished);
  }

  // ---- AUTOMATE: the core
  const core = new THREE.Group();
  core.position.y = CORE_Y;
  sculpt.add(core);
  add(new THREE.SphereGeometry(R_SPHERE, offline ? 160 : 112, offline ? 120 : 80), glass, core, false);
  const lattice = new THREE.Group();
  core.add(lattice);
  {
    const verts = icoVertices(0.225);
    const nodes: THREE.BufferGeometry[] = [];
    const edges: THREE.BufferGeometry[] = [];
    const spokes: THREE.BufferGeometry[] = [];
    for (const v of verts) nodes.push(new THREE.IcosahedronGeometry(0.012, 2).translate(v.x, v.y, v.z));
    const edgeLen = verts[0].distanceTo(verts.reduce((b, v) => (v !== verts[0] && v.distanceTo(verts[0]) < b.distanceTo(verts[0]) ? v : b), verts[1]));
    for (let i = 0; i < verts.length; i++)
      for (let j = i + 1; j < verts.length; j++) if (Math.abs(verts[i].distanceTo(verts[j]) - edgeLen) < 1e-3) edges.push(strut(verts[i], verts[j], 0.0033));
    for (const v of verts) spokes.push(strut(new THREE.Vector3(), v.clone().multiplyScalar(0.94), 0.002));
    // the inner node sits on the spine
    nodes.push(new THREE.IcosahedronGeometry(0.024, 3));
    addLight(mergeGeometries(nodes)!, GLINT, 5, "automate", 22, lattice);
    addLight(mergeGeometries(edges)!, COBALT, 1.7, "automate", 12, lattice);
    addLight(mergeGeometries(spokes)!, COBALT, 0.9, "automate", 6, lattice);
    [...nodes, ...edges, ...spokes].forEach((g) => g.dispose());
    lattice.rotation.set(0.32, 0.4, 0.12);
  }
  // nested gimbals: g1 turns about the spine, g2 about x inside g1, g3 about z inside g2
  const R1 = 0.7;
  const R2 = 0.635;
  const R3 = 0.57;
  const g1 = new THREE.Group();
  const g2 = new THREE.Group();
  const g3 = new THREE.Group();
  core.add(g1);
  g1.add(g2);
  g2.add(g3);
  const ringTicks = (r: number, n: number) => {
    const t: THREE.BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const g = new THREE.BoxGeometry(0.004, 0.004, i % 6 === 0 ? 0.04 : 0.02);
      g.translate(r + 0.0155, 0, 0);
      g.rotateZ(a);
      t.push(g);
    }
    const m = mergeGeometries(t)!;
    t.forEach((g) => g.dispose());
    return m;
  };
  // g1: a band in the xy plane (it contains the spine)
  add(band(R1, 0.03, 0.074, SEG), titanium, g1);
  add(ringTicks(R1, 72), engraved, g1, false);
  // g2: a band in the xz plane (contains x, its pivot)
  {
    const b = band(R2, 0.027, 0.064, SEG).rotateX(Math.PI / 2);
    add(b, polished, g2);
    const t = ringTicks(R2, 60).rotateX(Math.PI / 2);
    add(t, engraved, g2, false);
  }
  // g3: a band in the yz plane (contains z, its pivot)
  {
    const b = band(R3, 0.024, 0.054, SEG).rotateY(Math.PI / 2);
    add(b, brushed, g3);
  }
  // pivots: spine to g1 (y), g1 to g2 (x), g2 to g3 (z)
  {
    const pin = (len: number, r: number) => machined([[0, 0], [r, 0], [r, len], [0, len]], 0.003, 32);
    const p1: THREE.BufferGeometry[] = [];
    for (const s of [1, -1]) {
      p1.push(pin(0.05, 0.046).rotateZ(s > 0 ? 0 : Math.PI).translate(0, s * (R1 - 0.05 + 0.011), 0));
    }
    add(mergeGeometries(p1)!, polished, g1);
    const p2: THREE.BufferGeometry[] = [];
    for (const s of [1, -1]) p2.push(pin(R1 - R2 + 0.02, 0.014).rotateZ(-s * Math.PI / 2).translate(s * (R2 - 0.01), 0, 0));
    add(mergeGeometries(p2)!, polished, g2);
    const p3: THREE.BufferGeometry[] = [];
    for (const s of [1, -1]) p3.push(pin(R2 - R3 + 0.02, 0.012).rotateX(s * Math.PI / 2).translate(0, 0, s * (R3 - 0.01)));
    add(mergeGeometries(p3)!, polished, g3);
    [...p1, ...p2, ...p3].forEach((g) => g.dispose());
  }
  const A1 = 0.62;
  const A2 = 1.02;
  const A3 = 0.55;

  // ---- GROW: a tapered spire of optical glass rising from the top pivot,
  // the cobalt thread running up inside it, ringed by machined collars set
  // at widening intervals: a growth curve, made physical
  const crown = new THREE.Group();
  sculpt.add(crown);
  const SPIRE_H = CROWN_TOP - CROWN_Y0;
  const spireR = (y: number) => 0.07 - 0.06 * Math.pow((y - CROWN_Y0) / SPIRE_H, 0.75);
  {
    const prof: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const y = CROWN_Y0 + (SPIRE_H * i) / 40;
      prof.push(new THREE.Vector2(spireR(y), y));
    }
    prof.push(new THREE.Vector2(0.0, CROWN_TOP + 0.012));
    add(new THREE.LatheGeometry(prof, 64), glassSpire, crown, false);
    const thread: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const y = CROWN_Y0 + (SPIRE_H * 0.985 * i) / 20;
      thread.push(new THREE.Vector2(spireR(y) * 0.16, y));
    }
    addLight(new THREE.LatheGeometry(thread, 12), new THREE.Color().lerpColors(COBALT, GLINT, 0.3), 1.3, "spine", 0, crown);
  }
  // the socket on the top pivot
  add(machined([[0.0, CROWN_Y0 - 0.05], [0.085, CROWN_Y0 - 0.05], [0.085, CROWN_Y0 + 0.012], [0.064, CROWN_Y0 + 0.034], [0.0, CROWN_Y0 + 0.034]], 0.004, 64), polished, crown);
  const collars: { g: THREE.Group; y0: number; k: number }[] = [];
  const COLLARS = 7;
  const collarY = (k: number, open = 0) => CROWN_Y0 + 0.1 + (SPIRE_H - 0.16) * ((Math.pow(1.42 + open * 0.08, k) - 1) / (Math.pow(1.42 + open * 0.08, COLLARS - 1) - 1));
  for (let k = 0; k < COLLARS; k++) {
    const y = collarY(k);
    const r = spireR(y);
    const g = new THREE.Group();
    g.position.y = y;
    crown.add(g);
    const R = r + 0.022 + 0.004 * (COLLARS - k);
    add(machined([[r, -0.011], [R, -0.011], [R, 0.011], [r, 0.011]], 0.0025, 64), k % 2 ? titanium : polished, g);
    addLight(new THREE.TorusGeometry(R - 0.004, 0.0024, 6, 64).rotateX(Math.PI / 2).translate(0, -0.0125, 0), COBALT, 0.5, "grow", 16, g);
    collars.push({ g, y0: y, k });
  }
  const openCrown = (open: number) => {
    for (const c of collars) c.g.position.y = collarY(c.k, open);
  };

  // ---------------------------------------------------------- the room
  const wallMat = keep(new THREE.MeshStandardMaterial({ color: lin("#4a4a4c"), roughness: 0.9, metalness: 0, envMapIntensity: 0.15 }));
  wallMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;\n" + NOISE_GLSL)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        // board-formed concrete: panels 2.4 x 1.2 with tie holes, faint mottling
        vec2 q = vec2(vW.x + vW.z, vW.y);
        float m = aFbm(q * 0.9) * 0.6 + aFbm(q * 6.0) * 0.4;
        vec2 cell = vec2(2.4, 1.2);
        vec2 f = fract(q / cell + vec2(0.5, 0.0));
        float seam = 1.0 - smoothstep(0.0, 0.006, min(min(f.x, 1.0 - f.x) * cell.x, min(f.y, 1.0 - f.y) * cell.y));
        vec2 th = fract(q / (cell * 0.5) + vec2(0.25, 0.5)) - 0.5;
        float hole = 1.0 - smoothstep(0.012, 0.02, length(th * cell * 0.5));
        diffuseColor.rgb *= (0.8 + 0.4 * m) * (1.0 - 0.22 * seam) * (1.0 - 0.5 * hole);
        float aHgt = m * 0.004 - seam * 0.0025 - hole * 0.006 + aNoise(q * 38.0) * 0.0008;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        {
          vec3 dpx = dFdx(-vViewPosition); vec3 dpy = dFdy(-vViewPosition);
          float hx = dFdx(aHgt); float hy = dFdy(aHgt);
          vec3 r1 = cross(dpy, normal); vec3 r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2));
        }`,
      );
  };
  const wall = new THREE.Mesh(keep(new THREE.PlaneGeometry(40, 16)), wallMat);
  wall.position.set(0, 8, comp.wallZ);
  world.add(wall);
  // side wall on the left, deep in shadow, for depth
  const sideWall = new THREE.Mesh(keep(new THREE.PlaneGeometry(30, 16)), wallMat);
  sideWall.rotation.y = Math.PI / 2;
  sideWall.position.set(-9, 8, 2);
  world.add(sideWall);

  // floor: polished concrete with saw-cut joints and a blurred planar reflection
  const floorMat = keep(new THREE.MeshStandardMaterial({ color: lin("#101114"), roughness: 0.82, metalness: 0, envMapIntensity: 0.12 }));
  const reflU = {
    tR0: { value: null as THREE.Texture | null },
    tR1: { value: null as THREE.Texture | null },
    tR2: { value: null as THREE.Texture | null },
    tR3: { value: null as THREE.Texture | null },
    tRD: { value: null as THREE.Texture | null },
    uTexM: { value: new THREE.Matrix4() },
    uMirView: { value: new THREE.Matrix4() },
    uNear: { value: 0.5 },
    uFar: { value: 60 },
    uRefl: { value: 1.5 },
  };
  floorMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, reflU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uTexM; uniform mat4 uMirView; varying vec4 vRUv; varying float vMirZ; varying vec3 vW;")
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvec4 wp = modelMatrix * vec4(transformed, 1.0); vW = wp.xyz; vRUv = uTexM * wp; vMirZ = (uMirView * wp).z;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform sampler2D tR0; uniform sampler2D tR1; uniform sampler2D tR2; uniform sampler2D tR3; uniform sampler2D tRD; uniform float uNear; uniform float uFar; uniform float uRefl;\nvarying vec4 vRUv; varying float vMirZ; varying vec3 vW;\n" +
          NOISE_GLSL,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float mott = aFbm(vW.xz * 0.55) * 0.55 + aFbm(vW.xz * 4.0) * 0.3 + aHash(floor(vW.xz * 260.0)) * 0.15;
        vec2 jf = fract(vW.xz / 3.6 + 0.5);
        float joint = 1.0 - smoothstep(0.0, 0.0035, min(min(jf.x, 1.0 - jf.x), min(jf.y, 1.0 - jf.y)) * 3.6);
        diffuseColor.rgb *= (0.7 + 0.6 * mott) * (1.0 - 0.55 * joint);`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        {
          vec2 ruv = vRUv.xy / vRUv.w;
          vec2 wob = vec2(aNoise(vW.xz * 7.0), aNoise(vW.xz * 7.0 + 31.0)) - 0.5;
          ruv += wob * 0.0025;
          float dd = texture2D(tRD, ruv).x;
          float sceneZ = (uNear * uFar) / ((uFar - uNear) * dd - uFar);
          float dz = max(0.0, vMirZ - sceneZ);
          float b = clamp(dz / 2.2, 0.0, 1.0);
          float lv = mix(0.3, 3.0, sqrt(b));
          vec3 r0 = texture2D(tR0, ruv).rgb; vec3 r1 = texture2D(tR1, ruv).rgb; vec3 r2 = texture2D(tR2, ruv).rgb; vec3 r3 = texture2D(tR3, ruv).rgb;
          vec3 refl = lv < 1.0 ? mix(r0, r1, lv) : (lv < 2.0 ? mix(r1, r2, lv - 1.0) : mix(r2, r3, lv - 2.0));
          float cosT = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          float fres = 0.04 + 0.96 * pow(1.0 - cosT, 5.0);
          float polish = (0.55 + 0.45 * smoothstep(0.25, 0.75, mott)) * (1.0 - joint);
          outgoingLight += refl * fres * uRefl * polish;
        }
        #include <opaque_fragment>`,
      );
  };
  const floorGroup = new THREE.Group();
  scene.add(floorGroup);
  const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(60, 40).rotateX(-Math.PI / 2)), floorMat);
  floor.receiveShadow = true;
  floor.position.z = 8;
  floorGroup.add(floor);
  // contact occlusion where the foot meets the floor
  {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const img = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const r = Math.hypot(x - 127.5, y - 127.5) / 127.5; // 0..1 over radius 1.6
        const rr = r * 1.6;
        const a = rr < 0.93 ? 0.95 : 0.95 * Math.exp(-(rr - 0.93) / 0.09) + 0.35 * Math.exp(-(rr - 0.93) / 0.4);
        const k = (y * 256 + x) * 4;
        img.data[k] = img.data[k + 1] = img.data[k + 2] = 255;
        img.data[k + 3] = Math.round(Math.min(1, a) * 255 * (r < 1 ? 1 : 0));
      }
    g.putImageData(img, 0, 0);
    const t = keep(new THREE.CanvasTexture(c));
    const decal = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2)),
      keep(new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, depthWrite: false, opacity: 0.8 })),
    );
    decal.position.y = 0.0015;
    floorGroup.add(decal);
  }

  // ---------------------------------------------------------- lights
  const key = new THREE.SpotLight(lin("#fff3e6"), 210, 0, 0.24, 1, 2);
  key.position.set(-2.2, 8.5, 3.2);
  key.target.position.set(0, 1.1, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(offline ? 2048 : 1024, offline ? 2048 : 1024);
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 16;
  key.shadow.radius = offline ? 14 : 8;
  key.shadow.blurSamples = offline ? 24 : 12;
  key.shadow.bias = -0.0004;
  world.add(key, key.target);

  const soft = new THREE.RectAreaLight(lin("#fff6ec"), 4.2, 2.4, 3.4);
  soft.position.set(-4.2, 2.6, 2.6);
  soft.lookAt(0, 1.3, 0);
  world.add(soft);

  // two strip lights behind the sculpture, out of frame: edge light on the metal
  const rimL = new THREE.RectAreaLight(lin("#eef1f8"), 10, 0.5, 4.5);
  rimL.position.set(-2.9, 3.0, -3.2);
  rimL.lookAt(0, 1.4, 0);
  const rimR = new THREE.RectAreaLight(lin("#f4efe8"), 8, 0.5, 4.5);
  rimR.position.set(3.1, 2.6, -2.8);
  rimR.lookAt(0, 1.2, 0);
  world.add(rimL, rimR);
  // a gallery wash grazing the concrete behind the piece, so the glass has
  // something to bend
  const wash = new THREE.SpotLight(lin("#fff1e2"), 560, 0, 0.36, 1, 2);
  world.add(wash, wash.target);

  const fill = new THREE.RectAreaLight(lin("#c9d2e6"), 1.1, 1.2, 4);
  fill.position.set(4.4, 2.0, 2.4);
  fill.lookAt(0, 1.2, 0);
  world.add(fill);

  // cobalt light that the glass carries, spilling onto the metal around it
  const pBuild = new THREE.PointLight(COBALT, 0, 2.2, 2);
  pBuild.position.set(0, Y_UP_TOP + 0.14, 0);
  const pCore = new THREE.PointLight(COBALT, 0, 2.4, 2);
  pCore.position.set(0, CORE_Y, 0);
  const pGrow = new THREE.PointLight(COBALT, 0, 2.6, 2);
  pGrow.position.set(0, CROWN_Y0 + 0.75, 0);
  world.add(pBuild, pCore, pGrow);

  const placeRoom = () => {
    wall.position.z = comp.wallZ;
    wash.position.set(comp.washX + 0.6, 8.2, comp.wallZ + 6.2);
    wash.target.position.set(comp.washX, 1.7, comp.wallZ);
  };
  placeRoom();

  // ---------------------------------------------------------- targets
  const hdr = { type: THREE.HalfFloatType, depthBuffer: true } as const;
  const rtMain = keep(new THREE.WebGLRenderTarget(4, 4, { ...hdr, samples: 4 }));
  const rtAccum = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.FloatType, depthBuffer: false }));
  const rtMirror = keep(new THREE.WebGLRenderTarget(4, 4, { ...hdr }));
  rtMirror.depthTexture = new THREE.DepthTexture(4, 4);
  keep(rtMirror.depthTexture);
  const rtM: THREE.WebGLRenderTarget[] = [];
  const rtMT: THREE.WebGLRenderTarget[] = [];
  for (let i = 0; i < 3; i++) {
    rtM.push(keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })));
    rtMT.push(keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })));
  }
  const BLOOM_LEVELS = 6;
  const rtDown: THREE.WebGLRenderTarget[] = [];
  const rtUp: THREE.WebGLRenderTarget[] = [];
  for (let i = 0; i < BLOOM_LEVELS; i++) {
    rtDown.push(keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })));
    rtUp.push(keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })));
  }
  [rtMain, rtAccum, rtMirror, ...rtM, ...rtMT, ...rtDown, ...rtUp].forEach((rt) => {
    rt.texture.minFilter = THREE.LinearFilter;
    rt.texture.magFilter = THREE.LinearFilter;
    rt.texture.generateMipmaps = false;
  });
  reflU.tR0.value = rtMirror.texture;
  reflU.tR1.value = rtM[0].texture;
  reflU.tR2.value = rtM[1].texture;
  reflU.tR3.value = rtM[2].texture;
  reflU.tRD.value = rtMirror.depthTexture;

  // full-screen passes
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const fsm = (frag: string, uniforms: Record<string, THREE.IUniform>, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
    keep(new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra }));
  const blurMat = fsm(BLUR_FRAG, { tMap: { value: null }, uDir: { value: new THREE.Vector2() } });
  const preMat = fsm(PREFILTER_FRAG, { tMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 4.0 }, uKnee: { value: 1.5 } });
  const downMat = fsm(DOWN_FRAG, { tMap: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const upMat = fsm(UP_FRAG, { tMap: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const accMat = fsm(ACCUM_FRAG, { tMap: { value: null }, uScale: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
  const compMat = fsm(COMPOSITE_FRAG, {
    tScene: { value: null },
    tBloom: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uExposure: { value: 1.0 },
    uBloom: { value: 0.16 },
    uVig: { value: 0.42 },
    uGrain: { value: 0.022 },
    uCA: { value: 0.0016 },
    uSeed: { value: 0 },
    uSat: { value: 0.92 },
    uLift: { value: new THREE.Vector3(0.006, 0.007, 0.01) },
    uWarm: { value: new THREE.Vector3(1.045, 1.0, 0.93) },
  });
  const pass = (m: THREE.Material, target: THREE.WebGLRenderTarget | null) => {
    quad.material = m;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  };

  // ---------------------------------------------------------- camera
  let W = 4;
  let H = 4;
  const state = {
    t: 0,
    yaw: 0,
    lift: 0,
    keyX: 0,
    focus: { build: 0, automate: 0, grow: 0 } as Focus,
  };

  const tanHalf = () => Math.tan(THREE.MathUtils.degToRad(comp.fov / 2));
  const right = new THREE.Vector3();
  const upv = new THREE.Vector3();
  const placeCamera = (jx = 0, jy = 0, ax = 0, ay = 0) => {
    const eye = comp.eye + state.lift;
    camera.fov = comp.fov;
    camera.aspect = W / H;
    camera.position.set(Math.sin(state.yaw) * comp.dist, eye, Math.cos(state.yaw) * comp.dist);
    camera.lookAt(0, eye, 0);
    // a lens aperture sample: move the eye, re-aim so the focus plane holds
    if (ax || ay) {
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      upv.set(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.position.addScaledVector(right, ax).addScaledVector(upv, ay);
    }
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const e = camera.projectionMatrix.elements;
    const th = tanHalf();
    const sy = -(comp.frameY - eye) / (comp.dist * th);
    e[8] = -(comp.shiftX + (jx * 2) / W + ax / (comp.dist * th * camera.aspect));
    e[9] = -(sy + (jy * 2) / H + ay / (comp.dist * th));
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    // the mirror camera: below the floor, rolled half a turn, lens shift mirrored in x
    mirrorCam.position.set(camera.position.x, -camera.position.y, camera.position.z);
    mirrorCam.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI));
    mirrorCam.updateMatrixWorld();
    mirrorCam.near = camera.near;
    mirrorCam.far = camera.far;
    mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCam.projectionMatrix.elements[8] = -e[8];
    mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert();
    reflU.uTexM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
    reflU.uMirView.value.copy(mirrorCam.matrixWorldInverse);
    reflU.uNear.value = camera.near;
    reflU.uFar.value = camera.far;
  };

  // ---------------------------------------------------------- animation state
  let crownOpen = 0;
  const apply = () => {
    const t = state.t;
    const f = state.focus;
    // gimbals: slow precession, a gentle nutation, an inner spin
    g1.rotation.y = A1 + t * 0.045;
    g2.rotation.x = A2 + Math.sin(t * 0.13) * 0.22;
    g3.rotation.z = A3 + t * 0.07;
    lattice.rotation.y = 0.4 - t * 0.06;
    // the collars spread a little when Grow is in focus (live only, so the
    // posters' light layers difference cleanly)
    if (!offline && Math.abs(f.grow - crownOpen) > 1e-4) {
      crownOpen = f.grow;
      openCrown(crownOpen);
    }
    // the pulse: base, up the spine, through the core, up the crown, then rest
    const cycle = 8.5;
    const ph = t <= 0 ? -1 : (t % cycle) / 5.2;
    const pulseY = ph < 0 || ph > 1 ? -10 : -0.2 + smooth(ph) * 3.4;
    for (const el of lightEls) {
      const u = el.mat.uniforms;
      u.uPulseY.value = pulseY;
      u.uPulseGain.value = el.part === "spine" ? 26 : el.part === "automate" ? 14 : el.part === "grow" ? 18 : 10;
      u.uGain.value = el.part === "spine" ? (f.build + f.automate + f.grow) * 2.5 : el.gain * f[el.part];
    }
    const pulseNear = (y: number) => (pulseY < -5 ? 0 : Math.exp(-(((pulseY - y) / 0.35) ** 2)));
    pBuild.intensity = f.build * 1.2 + pulseNear(0.3) * 0.6;
    pCore.intensity = 0.2 + f.automate * 3.2 + pulseNear(CORE_Y) * 1.6;
    pGrow.intensity = 0.15 + f.grow * 1.6 + pulseNear(2.8) * 0.8;
    // the key light follows the pointer across the front
    soft.position.set(-4.2 + state.keyX * 2.4, 2.6 + state.lift * 1.5, 2.6 - state.keyX * 0.8);
    soft.lookAt(0, 1.3, 0);
  };

  // ---------------------------------------------------------- render
  const setLevelSizes = () => {
    const mScale = offline ? 1 : 0.5;
    const mw = Math.max(4, Math.round(W * mScale));
    const mh = Math.max(4, Math.round(H * mScale));
    rtMirror.setSize(mw, mh);
    for (let i = 0; i < 3; i++) {
      const d = 2 ** (i + 1);
      rtM[i].setSize(Math.max(2, Math.round(mw / d)), Math.max(2, Math.round(mh / d)));
      rtMT[i].setSize(Math.max(2, Math.round(mw / d)), Math.max(2, Math.round(mh / d)));
    }
    for (let i = 0; i < BLOOM_LEVELS; i++) {
      const d = 2 ** (i + 1);
      rtDown[i].setSize(Math.max(2, Math.round(W / d)), Math.max(2, Math.round(H / d)));
      rtUp[i].setSize(Math.max(2, Math.round(W / d)), Math.max(2, Math.round(H / d)));
    }
  };

  const drawHDR = (target: THREE.WebGLRenderTarget) => {
    // reflection: the real scene from the mirror camera, floor hidden
    floorGroup.visible = false;
    renderer.setRenderTarget(rtMirror);
    renderer.clear();
    renderer.render(scene, mirrorCam);
    floorGroup.visible = true;
    let src: THREE.Texture = rtMirror.texture;
    let sw = rtMirror.width;
    let shh = rtMirror.height;
    for (let i = 0; i < 3; i++) {
      blurMat.uniforms.tMap.value = src;
      blurMat.uniforms.uDir.value.set(1 / sw, 0);
      pass(blurMat, rtMT[i]);
      blurMat.uniforms.tMap.value = rtMT[i].texture;
      blurMat.uniforms.uDir.value.set(0, 1 / rtMT[i].height);
      pass(blurMat, rtM[i]);
      src = rtM[i].texture;
      sw = rtM[i].width;
      shh = rtM[i].height;
    }
    void shh;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
  };

  const bloomFrom = (tex: THREE.Texture) => {
    preMat.uniforms.tMap.value = tex;
    preMat.uniforms.uTexel.value.set(1 / W, 1 / H);
    pass(preMat, rtDown[0]);
    for (let i = 1; i < BLOOM_LEVELS; i++) {
      downMat.uniforms.tMap.value = rtDown[i - 1].texture;
      downMat.uniforms.uTexel.value.set(0.5 / rtDown[i - 1].width, 0.5 / rtDown[i - 1].height);
      pass(downMat, rtDown[i]);
    }
    let prev = rtDown[BLOOM_LEVELS - 1];
    for (let i = BLOOM_LEVELS - 2; i >= 0; i--) {
      upMat.uniforms.tMap.value = prev.texture;
      upMat.uniforms.tAdd.value = rtDown[i].texture;
      upMat.uniforms.uTexel.value.set(0.5 / prev.width, 0.5 / prev.height);
      pass(upMat, rtUp[i]);
      prev = rtUp[i];
    }
    return rtUp[0].texture;
  };

  const composite = (tex: THREE.Texture) => {
    compMat.uniforms.tScene.value = tex;
    compMat.uniforms.tBloom.value = bloomFrom(tex);
    compMat.uniforms.uRes.value.set(W, H);
    compMat.uniforms.uGrain.value = offline ? 0.02 : 0.014;
    pass(compMat, null);
  };

  let shadowsDirty = true;
  const draw = () => {
    placeCamera();
    apply();
    scene.updateMatrixWorld();
    if (shadowsDirty || !offline) {
      renderer.shadowMap.needsUpdate = true;
      shadowsDirty = false;
    }
    drawHDR(rtMain);
    composite(rtMain.texture);
  };

  const HALTON = (i: number, b: number) => {
    let f = 1;
    let r = 0;
    while (i > 0) {
      f /= b;
      r += f * (i % b);
      i = Math.floor(i / b);
    }
    return r;
  };

  const APERTURE = 0.045;
  const still = (samples: number) => {
    apply();
    scene.updateMatrixWorld();
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(rtAccum);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    accMat.uniforms.uScale.value = 1 / samples;
    for (let s = 0; s < samples; s++) {
      // jitter for anti-aliasing, and a disc of aperture samples for depth of field
      const ang = HALTON(s + 1, 5) * Math.PI * 2;
      const rad = Math.sqrt(HALTON(s + 1, 7)) * APERTURE;
      placeCamera(HALTON(s + 1, 2) - 0.5, HALTON(s + 1, 3) - 0.5, Math.cos(ang) * rad, Math.sin(ang) * rad);
      drawHDR(rtMain);
      accMat.uniforms.tMap.value = rtMain.texture;
      renderer.autoClear = false;
      pass(accMat, rtAccum);
      renderer.autoClear = true;
    }
    placeCamera();
    composite(rtAccum.texture);
  };

  const resize = (w: number, h: number, dpr: number) => {
    W = Math.max(4, Math.round(w * dpr));
    H = Math.max(4, Math.round(h * dpr));
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    rtMain.setSize(W, H);
    rtAccum.setSize(W, H);
    setLevelSizes();
  };

  const proj = new THREE.Vector3();
  return {
    renderer,
    scene,
    camera,
    setComposition(c) {
      comp = COMPOSITIONS[c];
      placeRoom();
      shadowsDirty = true;
    },
    resize,
    frame(dt, focus, look) {
      const d = Math.min(dt, 0.1);
      state.t += d;
      state.yaw = damp(state.yaw, look.x * 0.16, 2.2, d);
      state.lift = damp(state.lift, -look.y * 0.18, 2.2, d);
      state.keyX = damp(state.keyX, look.x, 1.6, d);
      for (const k of ["build", "automate", "grow"] as Pillar[]) state.focus[k] = damp(state.focus[k], focus[k], 4.5, d);
      draw();
    },
    snap(focus, look = { x: 0, y: 0 }, t = 0) {
      state.t = t;
      state.yaw = look.x * 0.16;
      state.lift = -look.y * 0.18;
      state.keyX = look.x;
      Object.assign(state.focus, focus);
      placeCamera();
      apply();
    },
    still,
    project(pts) {
      placeCamera();
      sculpt.updateMatrixWorld();
      return pts.map(([x, y, z]) => {
        proj.set(x, y, z).applyMatrix4(sculpt.matrixWorld).project(camera);
        return [(proj.x * 0.5 + 0.5) * 100, (0.5 - proj.y * 0.5) * 100];
      });
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
      scene.environment = null;
      renderer.dispose();
    },
  };
}
