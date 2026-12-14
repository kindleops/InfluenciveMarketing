/* Concept A, "Architectural Intelligence": the light router.

   An optical installation in a dark concrete gallery. A machined collimator
   throws one beam of white light into a long titanium frame that holds a row
   of glass prisms. The beam runs along the row; three routing prisms send it
   on, across the room, to three honed panels on the wall:
   BUILD, AUTOMATE and GROW. One input, three outcomes, one engineered
   structure.

   Every change is physical. Choosing a pillar turns the prisms (the routing
   prism swings to take the whole beam, the fins either side open or close
   like louvres), so the light moves to that panel and leaves the others
   dark. The pointer re-aims the collimator, so the beam, its landing points
   and the caustics on the floor all shift with it.

   The same module draws the offline posters (quality "offline": jittered
   accumulation, a little depth of field, full-resolution reflections) and the
   live scene (quality "live"), so the live canvas lands on the poster without
   a jump.

   Rendering: physical glass (transmission, IOR, dispersion, a dichroic
   thin-film coat on the routing prisms), anisotropic brushed metal, a
   procedural studio environment through PMREM, rect-area and VSM spot
   lights, volumetric beams drawn as soft additive shafts with spectral
   fringes, caustics projected onto the floor from each prism, a blurred
   planar reflection in the polished floor, threshold bloom that only light
   sources reach, ACES tone mapping and a filmic grade. No per-frame
   allocation. */

import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Pillar = "build" | "automate" | "grow";
export type Composition = "desktop" | "mobile";
export type Quality = "live" | "offline";
export type Focus = Record<Pillar, number>;
/** Pointer in -1..1 on both axes: re-aims the collimator. */
export type Look = { x: number; y: number };

type Comp = {
  aspect: number;
  fov: number;
  /** Camera x and distance from the array line. */
  x: number;
  dist: number;
  eye: number;
  /** World height that sits at the vertical centre of the frame (lens shift). */
  frameY: number;
  /** Horizontal lens shift in NDC. */
  shiftX: number;
  /** Where the three panels hang along the wall (build, automate, grow). */
  panelX: [number, number, number];
};

export const COMPOSITIONS: Record<Composition, Comp> = {
  desktop: { aspect: 16 / 9, fov: 30, x: -1.1, dist: 10.5, eye: 2.0, frameY: 2.55, shiftX: 0.0, panelX: [-2.0, 0, 2.0] },
  mobile: { aspect: 1080 / 2340, fov: 44, x: -0.12, dist: 9.6, eye: 2.2, frameY: 3.15, shiftX: 0.0, panelX: [-1.3, 0, 1.3] },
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
  /** World points to percent of the frame. */
  project(pts: [number, number, number][]): [number, number][];
  dispose(): void;
};

// ------------------------------------------------------------------ layout
export const BEAM_Y = 1.11;
const ARRAY_Z = 0.4;
const STEP = 0.55;
const N_EL = 6;
const elX = (k: number) => -1.65 + STEP * k;
export const ROUTE: Record<Pillar, number> = { build: 1, automate: 3, grow: 5 };
const PILLARS: Pillar[] = ["build", "automate", "grow"];
export const WALL_Z = -4.2;
export const PANEL = { w: 0.62, h: 1.95, y0: 1.8, face: WALL_Z + 0.11 };
const LAND_Y = 2.52;
const SRC = new THREE.Vector3(-3.6, BEAM_Y, ARRAY_Z);
const LAMP_S = 1.35;
const FIN_TRI: [number, number][] = [
  [0, -0.1732],
  [0.15, 0.0866],
  [-0.15, 0.0866],
];
const RIGHT_TRI: [number, number][] = [
  [-0.14, -0.14],
  [0.14, -0.14],
  [-0.14, 0.14],
];
const PLINTH_GAP = 0.05;
const DECK_Y0 = 0.46;
const DECK_Y1 = 0.485;
const GLASS_Y0 = 0.5;
const GLASS_Y1 = 1.86;
const FRAME_X0 = elX(0) - 0.32;
const FRAME_X1 = elX(N_EL - 1) + 0.32;

// ------------------------------------------------------------------ palette
const lin = (hex: string) => new THREE.Color(hex); // three converts sRGB hex to linear
const WHITE = lin("#fff7ee");
/* Five spectral bands. They sum to a warm white, so a beam reads white in
   its core and splits into colour only where dispersion pulls them apart. */
const SPECTRUM = [lin("#ff2a10"), lin("#ffb000"), lin("#7dff5a"), lin("#18c8ff"), lin("#3a3bff")];
const SPEC_SUM = SPECTRUM.reduce((a, c) => a.add(c), new THREE.Color(0, 0, 0));
const SPEC_NORM = SPECTRUM.map((c) => new THREE.Color(c.r / SPEC_SUM.r, c.g / SPEC_SUM.g, c.b / SPEC_SUM.b));

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));

// ------------------------------------------------------------------ geometry
/** A lathe from a closed profile of [r, y] corners, every corner chamfered so
    the edges catch a crisp highlight, as on a turned part. */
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

/** Explicit tangents, so anisotropic brushing stays clean at grazing angles. */
function withTangents(g: THREE.BufferGeometry) {
  if (!g.index) g = mergeVertices(g);
  g.computeTangents();
  const t = g.attributes.tangent;
  for (let i = 0; i < t.count; i++) {
    if (!Number.isFinite(t.getX(i)) || !Number.isFinite(t.getY(i)) || !Number.isFinite(t.getZ(i))) t.setXYZW(i, 1, 0, 0, 1);
  }
  return g;
}
function mergeVertices(g: THREE.BufferGeometry) {
  const n = g.attributes.position.count;
  const idx: number[] = [];
  for (let i = 0; i < n; i++) idx.push(i);
  g.setIndex(idx);
  return g;
}

/** A machined bar: a box with a small radius on every edge. */
function bar(w: number, h: number, d: number, r = 0.006) {
  return withTangents(new RoundedBoxGeometry(w, h, d, 3, r));
}

/** A vertical glass prism from a triangle in plan (x, z), bevelled edges. */
function prism(tri: [number, number][], height: number) {
  const shape = new THREE.Shape();
  shape.moveTo(tri[0][0], -tri[0][1]);
  for (let i = 1; i < tri.length; i++) shape.lineTo(tri[i][0], -tri[i][1]);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: height - 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0025, bevelSegments: 2, steps: 1, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); // extrusion along +y, shape in x/z
  g.translate(0, 0.003, 0);
  return g;
}

// ------------------------------------------------------------------ shaders
const FS_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/* A shaft of light in faintly hazy air: a soft additive cylinder whose
   brightness falls off towards its silhouette, with slow drifting motes. */
function beamMaterial(color: THREE.Color, soft: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone() }, uI: { value: 0 }, uLen: { value: 1 }, uT: { value: 0 }, uSoft: { value: soft } },
    vertexShader: /* glsl */ `
      varying vec3 vW; varying vec3 vN; varying float vL;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vL = position.y;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uI; uniform float uLen; uniform float uT; uniform float uSoft;
      varying vec3 vW; varying vec3 vN; varying float vL;
      void main(){
        float c = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
        float prof = pow(c, uSoft);
        float s = vL * uLen;
        float motes = 0.88 + 0.12 * sin(s * 23.0 + uT * 0.7) * sin(s * 7.1 - uT * 0.43);
        float ends = smoothstep(0.0, 0.04, s) * smoothstep(0.0, 0.02, uLen - s);
        gl_FragColor = vec4(uColor * uI * prof * motes * ends, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/* Light piped along a prism's long edges from where the beam crosses it:
   brightest at the beam's height, fading up and down the glass. */
function edgeMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0 }, uY: { value: BEAM_Y } },
    vertexShader: /* glsl */ `
      varying vec3 vW; varying vec3 vN;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uI; uniform float uY; varying vec3 vW; varying vec3 vN;
      void main(){
        float c = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
        float d = abs(vW.y - uY);
        float k = exp(-d / 0.2) + 0.05 * exp(-d / 0.9);
        gl_FragColor = vec4(vec3(0.9, 1.0, 0.96) * uI * k * pow(c, 1.5), 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/* A small point of scattered light, where the beam strikes a glass face. */
function glintMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: WHITE.clone() }, uI: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uI; varying vec3 vN; varying vec3 vW;
      void main(){ float c = abs(dot(normalize(vN), normalize(cameraPosition - vW))); gl_FragColor = vec4(uColor * uI * pow(c, 3.0), 1.0); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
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
   seeded by pixel and never by time on the posters, so the four poster
   states match pixel for pixel wherever nothing moved. */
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

/* Value noise shared by the floor, the wall and the caustics. */
const NOISE_GLSL = /* glsl */ `
  float aHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float aNoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(aHash(i), aHash(i + vec2(1.0, 0.0)), f.x), mix(aHash(i + vec2(0.0, 1.0)), aHash(i + vec2(1.0, 1.0)), f.x), f.y); }
  float aFbm(vec2 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ s += a * aNoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
`;

/* Caustics: where the beam crosses a prism, some light leaks out through the
   lower faces and falls on the floor either side of the rail as a fan, split
   into a spectrum and laced with the bright net of a caustic. Each fan turns
   with its prism (twice the prism's angle, as a reflection does) and drifts
   with the aim of the collimator. */
const CAUSTIC_FRAG = /* glsl */ `
  #define N ${N_EL}
  uniform float uX[N]; uniform float uAng[N]; uniform float uFlow[N]; uniform vec2 uAim; uniform float uZ; uniform vec3 uSpec[5]; uniform float uGain; uniform float uStart; uniform float uFall;
  varying vec3 vW;
  ${NOISE_GLSL}
  float net(vec2 p){
    vec2 q = p * vec2(5.0, 2.2);
    float w = aNoise(q * 0.6) * 2.2 + aNoise(q * 1.7) * 0.6;
    float a = 1.0 - abs(sin(q.x + w));
    float b = 1.0 - abs(sin(q.x * 0.71 - w * 1.3 + q.y * 0.4));
    return 0.4 + pow(a, 6.0) * 0.55 + pow(b, 8.0) * 0.45;
  }
  void main(){
    vec3 col = vec3(0.0);
    for (int k = 0; k < N; k++){
      if (uFlow[k] < 0.002) continue;
      vec2 d = vW.xz - vec2(uX[k], uZ);
      float a = uAng[k] * 2.0 + uAim.x * 0.5;
      float cs = cos(a); float sn = sin(a);
      vec2 lp = vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y);
      float along = abs(lp.y) - uStart;
      if (along <= 0.0) continue;
      float lobe = lp.y < 0.0 ? 1.0 : 0.55;
      float spread = 0.018 + along * 0.2;
      float fall = exp(-along / uFall) * smoothstep(0.0, uFall * 0.13, along);
      float n = net(vec2(lp.x / spread, along * 3.0 + uAim.y * 0.6) + float(k) * 3.7);
      for (int c = 0; c < 5; c++){
        float off = (float(c) - 2.0) * along * 0.055;
        float x = (lp.x - off) / spread;
        col += uSpec[c] * exp(-x * x) * fall * lobe * n * uFlow[k];
      }
    }
    gl_FragColor = vec4(col * uGain, 1.0);
  }`;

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
  // A procedural studio for reflections: an overhead strip, a tall key strip
  // on the left, a thin fill on the right, a round softbox for the glass.
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x020203);
  const panel = (w: number, h: number, c: [number, number, number], pos: [number, number, number], look: [number, number, number], round = false) => {
    const m = new THREE.Mesh(round ? new THREE.CircleGeometry(w / 2, 48) : new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(...look);
    envScene.add(m);
  };
  panel(5.5, 0.9, [3.0, 2.95, 2.85], [0, 6, 1.2], [0, 0, 0]); // overhead strip softbox
  panel(1.1, 5, [3.4, 3.3, 3.1], [-5.6, 2.2, 3.0], [0, 1.0, 0]); // key strip, left front
  panel(0.6, 6, [0.9, 0.93, 1.0], [5.2, 2.6, 1.8], [0, 1.0, 0]); // thin fill strip, right
  panel(2.6, 2.6, [6, 5.9, 5.7], [-3.4, 4.4, 5.0], [0, 1.0, 0], true); // round softbox: the glass's highlight
  panel(8, 0.5, [1.4, 1.4, 1.45], [0, 2.4, -5.5], [0, 1.0, 0]); // a long low strip behind, edge light on the glass
  panel(0.5, 4, [2.6, 2.6, 2.6], [-2.6, 2.0, 6.5], [0, 1.0, 0]); // tall strips in front, for the prism faces
  panel(0.4, 4, [1.8, 1.85, 1.9], [3.0, 2.0, 6.2], [0, 1.0, 0]);
  panel(0.3, 4, [2.2, 2.2, 2.2], [-6.0, 2.0, -1.0], [0, 1.0, 0]);
  panel(0.3, 4, [1.0, 1.0, 1.05], [6.0, 2.0, -1.5], [0, 1.0, 0]);
  panel(12, 12, [0.012, 0.011, 0.01], [0, -0.02, 0], [0, 1, 0]); // floor
  panel(8, 3, [0.05, 0.05, 0.055], [0, 1.4, 8], [0, 1.2, 0]); // faint front wall
  panel(9, 0.7, [0.9, 0.88, 0.85], [0, 0.35, 7.5], [0, 0.3, 0]); // a low wide bounce in front: the plinth's face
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
  const SEG = offline ? 128 : 64;
  const brushed = keep(new THREE.MeshPhysicalMaterial({ color: lin("#d2d3d5"), metalness: 1, roughness: 0.32, anisotropy: 0.8, envMapIntensity: 0.95 }));
  const titanium = keep(new THREE.MeshPhysicalMaterial({ color: lin("#9c978f"), metalness: 1, roughness: 0.26, anisotropy: 0.6, anisotropyRotation: 0, envMapIntensity: 1.0 }));
  const polished = keep(new THREE.MeshPhysicalMaterial({ color: lin("#e6e7ea"), metalness: 1, roughness: 0.08, envMapIntensity: 1.1 }));
  const anodized = keep(new THREE.MeshPhysicalMaterial({ color: lin("#141519"), metalness: 0.65, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.9 }));
  const engraved = keep(new THREE.MeshStandardMaterial({ color: lin("#08080a"), metalness: 0.4, roughness: 0.6 }));
  const glass = keep(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.01,
      transmission: 1,
      thickness: 0.11,
      ior: 1.52,
      dispersion: 0.35,
      attenuationColor: lin("#cfe3df"),
      attenuationDistance: 0.45,
      specularIntensity: 1,
      envMapIntensity: 2.2,
    }),
  );
  glass.depthWrite = false;
  // The routing prisms carry a dichroic thin-film coat on the hypotenuse:
  // the only colour in the room that isn't the beam's own.
  const coated = keep(glass.clone());
  coated.iridescence = 0.0;
  coated.envMapIntensity = 1.0;
  coated.iridescenceIOR = 1.7;
  coated.iridescenceThicknessRange = [260, 420];
  coated.thickness = 0.15;
  coated.depthWrite = false;

  const root = new THREE.Group();
  scene.add(root);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root, shadow = true) => {
    keep(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };

  // ---------------------------------------------------------- the frame
  // A long brushed-aluminium plinth that floats on a shadow gap, with a
  // titanium deck plate on top and an engraved scale at every prism station.
  // The prisms stand free on polished turntables let into the deck.
  const frame = new THREE.Group();
  root.add(frame);
  const railLen = FRAME_X1 - FRAME_X0;
  const railCx = (FRAME_X0 + FRAME_X1) / 2;
  const DEPTH = 0.52;
  add(bar(railLen - 0.1, PLINTH_GAP, DEPTH - 0.1, 0.004), anodized, frame).position.set(railCx, PLINTH_GAP / 2, ARRAY_Z);
  add(bar(railLen, DECK_Y0 - PLINTH_GAP, DEPTH, 0.014), brushed, frame).position.set(railCx, (DECK_Y0 + PLINTH_GAP) / 2, ARRAY_Z);
  add(bar(railLen + 0.02, DECK_Y1 - DECK_Y0, DEPTH + 0.02, 0.006), titanium, frame).position.set(railCx, (DECK_Y0 + DECK_Y1) / 2, ARRAY_Z);
  // a machined reveal along the plinth's front and back faces
  for (const dz of [-1, 1]) add(bar(railLen - 0.06, 0.014, 0.01, 0.003), anodized, frame).position.set(railCx, 0.33, ARRAY_Z + dz * (DEPTH / 2 + 0.001));
  // cap screws along the deck
  for (let i = 0; i < 8; i++) {
    const x = FRAME_X0 + 0.07 + ((railLen - 0.14) * i) / 7;
    for (const dz of [-1, 1]) add(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 20), polished, frame).position.set(x, DECK_Y1 + 0.002, ARRAY_Z + dz * (DEPTH / 2 - 0.035));
  }
  {
    // the engraved scale on the deck's front edge: a tick at every station,
    // a long one at the routers
    const ticks: THREE.BufferGeometry[] = [];
    for (let i = 0; i <= (N_EL - 1) * 5; i++) {
      const x = elX(0) + (STEP / 5) * i;
      const major = i % 5 === 0;
      const route = major && Object.values(ROUTE).includes(i / 5);
      const h = route ? 0.018 : major ? 0.012 : 0.006;
      const t = new THREE.BoxGeometry(0.0024, h, 0.002);
      t.translate(x, DECK_Y1 - 0.003 - h / 2, ARRAY_Z + DEPTH / 2 + 0.0105);
      ticks.push(t);
    }
    const g = mergeGeometries(ticks);
    ticks.forEach((t) => t.dispose());
    add(g, engraved, frame, false);
  }

  // ---------------------------------------------------------- the prisms
  // Fins are equilateral; the routing prisms are right-angle prisms
  // (a beam meeting the hypotenuse turns through 90 degrees). Each stands on
  // turned pivots in the rails and turns about its own axis.
  const H = GLASS_Y1 - GLASS_Y0;
  const finGeo = keep(prism(FIN_TRI, H));
  const rightGeo = keep(prism(RIGHT_TRI, H));
  const tableGeo = keep(machined([[0, -0.015], [0.205, -0.015], [0.205, -0.004], [0.198, 0], [0, 0]], 0.0015, 96));
  const notchGeo = keep(new THREE.BoxGeometry(0.004, 0.002, 0.03).translate(0, 0.0002, 0.185));
  const els: { g: THREE.Group; kind: "fin" | Pillar; angle: number; glow: { value: number }; edge: { value: number }; edgeY: { value: number } }[] = [];
  const edgeGeos = new Map<string, THREE.BufferGeometry>();
  const edgeGeo = (tri: [number, number][]) => {
    const id = tri.join();
    let g = edgeGeos.get(id);
    if (!g) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
      const cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const parts = tri.map(([x, z]) => new THREE.CylinderGeometry(0.0024, 0.0024, 1, 6, 1, true).translate(x + (cx - x) * 0.03, 0.5, z + (cz - z) * 0.03));
      g = keep(mergeGeometries(parts));
      parts.forEach((q) => q.dispose());
      edgeGeos.set(id, g);
    }
    return g;
  };
  /* Light caught in the glass: where the beam crosses a prism, a little of
     it is piped along the faces and leaks out at the edges and bevels. */
  const litGlass = (base: THREE.MeshPhysicalMaterial) => {
    const m = keep(base.clone());
    const u = { value: 0 };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uGlow = u;
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uGlow;")
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          {
            float fr = 1.0 - abs(dot(normalize(vViewPosition), normal));
            totalEmissiveRadiance += vec3(1.0, 0.97, 0.93) * uGlow * pow(fr, 5.0) * 1.2;
          }`,
        );
    };
    m.customProgramCacheKey = () => "a-lit-glass";
    return { m, u };
  };
  for (let k = 0; k < N_EL; k++) {
    const g = new THREE.Group();
    g.position.set(elX(k), GLASS_Y0, ARRAY_Z);
    const kind: "fin" | Pillar = PILLARS.find((p) => ROUTE[p] === k) ?? "fin";
    const mat = litGlass(kind === "fin" ? glass : coated);
    const m = new THREE.Mesh(kind === "fin" ? finGeo : rightGeo, mat.m);
    m.castShadow = false;
    g.add(m);
    const table = new THREE.Mesh(tableGeo, titanium);
    table.receiveShadow = true;
    g.add(table, new THREE.Mesh(notchGeo, engraved));
    // light piped to the prism's three long edges
    const tri = kind === "fin" ? FIN_TRI : RIGHT_TRI;
    const edgeMat = keep(edgeMaterial());
    const edges = new THREE.Mesh(edgeGeo(tri), edgeMat);
    edges.scale.set(1, H, 1);
    edges.renderOrder = 2;
    g.add(edges);
    root.add(g);
    els.push({ g, kind, angle: 0, glow: mat.u, edge: edgeMat.uniforms.uI, edgeY: edgeMat.uniforms.uY });
  }

  // ---------------------------------------------------------- the collimator
  // A turned aluminium lamp body with black anodised cooling fins, a polished
  // bezel and a lens, carried in a titanium yoke on a post. The pointer turns
  // it in the yoke.
  const lamp = new THREE.Group();
  lamp.position.set(SRC.x, 0, SRC.z);
  root.add(lamp);
  add(
    machined(
      [
        [0, 0],
        [0.3, 0],
        [0.3, 0.026],
        [0.21, 0.04],
        [0.06, 0.05],
        [0, 0.05],
      ],
      0.003,
      SEG,
    ),
    brushed,
    lamp,
  );
  add(new THREE.CylinderGeometry(0.042, 0.042, BEAM_Y - 0.3, 40), titanium, lamp).position.y = 0.05 + (BEAM_Y - 0.3) / 2;
  const head = new THREE.Group();
  head.position.y = BEAM_Y;
  head.rotation.y = -Math.PI / 2; // the lamp is built along -z; this points it along +x
  head.scale.setScalar(LAMP_S);
  lamp.add(head);
  // yoke: a crossbar and two cheeks
  const yoke = new THREE.Group();
  yoke.position.y = -0.2 + 0.05;
  head.add(yoke);
  add(bar(0.3, 0.03, 0.06, 0.006), titanium, yoke).position.set(0, -0.0, 0);
  for (const sx of [-1, 1]) {
    add(bar(0.024, 0.2, 0.08, 0.006), titanium, yoke).position.set(sx * 0.138, 0.1, 0);
    add(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 32).rotateZ(Math.PI / 2), polished, yoke).position.set(sx * 0.155, 0.15, 0);
  }
  const body = new THREE.Group(); // turns in the yoke
  head.add(body);
  {
    // body profile along its axis (local y), then laid along -z
    const prof: [number, number][] = [
      [0, -0.34],
      [0.06, -0.34],
      [0.07, -0.325],
      [0.07, -0.18],
      [0.1, -0.17],
      [0.1, 0.2],
      [0.112, 0.215],
      [0.112, 0.27],
      [0.084, 0.278],
      [0.084, 0.27],
      [0, 0.27],
    ];
    const g = machined(prof, 0.003, SEG);
    g.rotateX(-Math.PI / 2);
    add(g, brushed, body);
    const fins: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const f = new THREE.CylinderGeometry(0.094, 0.094, 0.008, SEG);
      f.rotateX(Math.PI / 2);
      f.translate(0, 0, 0.3 - i * 0.016 - 0.012);
      fins.push(f);
    }
    const fg = mergeGeometries(fins);
    fins.forEach((f) => f.dispose());
    add(fg, anodized, body);
    // the lens
    const lens = add(new THREE.SphereGeometry(0.2, 48, 16, 0, Math.PI * 2, 0, 0.42), glass, body, false);
    lens.rotation.x = -Math.PI / 2;
    lens.position.z = -0.27 + 0.18;
  }
  const aperture = new THREE.Mesh(keep(new THREE.CircleGeometry(0.03, 32)), keep(glintMaterial()));
  aperture.position.z = -0.276;
  aperture.rotation.y = Math.PI;
  body.add(aperture);

  // ---------------------------------------------------------- the room
  const wallMat = keep(new THREE.MeshStandardMaterial({ color: lin("#4a4a4c"), roughness: 0.9, metalness: 0, envMapIntensity: 0.12 }));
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
  wall.position.set(0, 8, WALL_Z);
  wall.receiveShadow = true;
  root.add(wall);

  // ---------------------------------------------------------- the panels
  // Three honed panels, each in an anodised aluminium tray held off the wall
  // on four polished stand-offs. The beam lands on the honed face: a bright
  // core with its spectrum drawn out sideways, scattering into the stone.
  type PanelT = { g: THREE.Group; u: { uLand: { value: THREE.Vector2 }; uI: { value: number }; uSpread: { value: number } }; light: THREE.PointLight; wash: THREE.SpotLight };
  const panels = {} as Record<Pillar, PanelT>;
  const faceGeo = keep(new THREE.PlaneGeometry(PANEL.w, PANEL.h, 1, 1));
  PILLARS.forEach((p) => {
    // each panel is a group at x = 0, moved along the wall per composition
    const x = 0;
    const pg = new THREE.Group();
    root.add(pg);
    const cy = PANEL.y0 + PANEL.h / 2;
    const tray = add(bar(PANEL.w + 0.03, PANEL.h + 0.03, 0.05, 0.006), anodized, pg);
    tray.position.set(x, cy, PANEL.face - 0.03);
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const so = add(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 24).rotateX(Math.PI / 2), polished, pg);
        so.position.set(x + sx * (PANEL.w / 2 - 0.05), cy + sy * (PANEL.h / 2 - 0.05), WALL_Z + 0.035);
      }
    const u = { uLand: { value: new THREE.Vector2(0, LAND_Y - cy) }, uI: { value: 0 }, uSpread: { value: 0.05 } };
    const mat = keep(new THREE.MeshStandardMaterial({ color: lin("#77746e"), roughness: 0.62, metalness: 0, envMapIntensity: 0.35 }));
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u, { uSpec: { value: SPEC_NORM } });
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vP;").replace("#include <uv_vertex>", `#include <uv_vertex>\nvP = (uv - 0.5) * vec2(${PANEL.w.toFixed(3)}, ${PANEL.h.toFixed(3)});`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vP; uniform vec2 uLand; uniform float uI; uniform float uSpread; uniform vec3 uSpec[5];\n" + NOISE_GLSL)
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          // honed limestone: soft mottling and the odd fossil fleck
          float st = aFbm(vP * 3.0) * 0.6 + aFbm(vP * 18.0) * 0.4;
          diffuseColor.rgb *= 0.86 + 0.22 * st - 0.08 * step(0.985, aHash(floor(vP * 160.0)));`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          /* glsl */ `#include <emissivemap_fragment>
          {
            vec2 d = vP - uLand;
            vec3 spot = vec3(0.0);
            for (int c = 0; c < 5; c++){
              float off = (float(c) - 2.0) * uSpread;
              vec2 q = vec2((d.x - off) / 0.022, d.y / 0.05);
              spot += uSpec[c] * exp(-dot(q, q));
            }
            float r = length(d * vec2(1.0, 0.8));
            vec3 scatter = vec3(1.0, 0.97, 0.94) * (exp(-r / 0.07) * 1.1 + exp(-r / 0.3) * 0.12);
            float e = pow(max(uI - 0.01, 0.0), 0.6);
            totalEmissiveRadiance += e * (spot * 15.0 + scatter * 1.5);
          }`,
        );
    };
    const face = new THREE.Mesh(faceGeo, mat);
    face.position.set(x, cy, PANEL.face);
    face.receiveShadow = true;
    pg.add(face);
    const light = new THREE.PointLight(lin("#fff4ea"), 0, 3.2, 2);
    root.add(light);
    // a gallery wash grazing the wall above the panel
    const wash = new THREE.SpotLight(lin("#fff0de"), 5, 0, 0.4, 1, 2);
    root.add(wash, wash.target);
    panels[p] = { g: pg, u, light, wash };
  });

  const placePanels = () => {
    PILLARS.forEach((p, i) => {
      const x = comp.panelX[i];
      const pn = panels[p];
      pn.g.position.x = x;
      pn.wash.position.set(x, 6.6, WALL_Z + 2.6);
      pn.wash.target.position.set(x, 2.1, WALL_Z);
    });
  };
  placePanels();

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
    uRefl: { value: 1.6 },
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
          ruv += wob * 0.0022;
          float dd = texture2D(tRD, ruv).x;
          float sceneZ = (uNear * uFar) / ((uFar - uNear) * dd - uFar);
          float dz = max(0.0, vMirZ - sceneZ);
          float b = clamp(dz / 2.4, 0.0, 1.0);
          float lv = mix(0.25, 3.0, sqrt(b));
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
  floor.position.z = 12;
  floorGroup.add(floor);

  // caustics on the floor either side of the array
  const causU = {
    uX: { value: Array.from({ length: N_EL }, (_, k) => elX(k)) },
    uAng: { value: new Array<number>(N_EL).fill(0) },
    uFlow: { value: new Array<number>(N_EL).fill(0) },
    uAim: { value: new THREE.Vector2() },
    uZ: { value: ARRAY_Z },
    uSpec: { value: SPEC_NORM },
    uGain: { value: 0.8 },
    uStart: { value: DEPTH / 2 + 0.02 },
    uFall: { value: 0.6 },
  };
  const causMat = keep(
    new THREE.ShaderMaterial({
      uniforms: causU,
      vertexShader: /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: CAUSTIC_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const caustics = new THREE.Mesh(keep(new THREE.PlaneGeometry(FRAME_X1 - FRAME_X0 + 1.6, 3.6).rotateX(-Math.PI / 2)), causMat);
  caustics.position.set(railCx, 0.0025, ARRAY_Z);
  caustics.renderOrder = 1;
  floorGroup.add(caustics);
  // and on the deck, around the foot of each prism
  const deckMat = keep(causMat.clone());
  deckMat.uniforms = { ...causU, uStart: { value: 0.1 }, uFall: { value: 0.1 }, uGain: { value: 0.7 } };
  const deckCaus = new THREE.Mesh(keep(new THREE.PlaneGeometry(railLen, DEPTH).rotateX(-Math.PI / 2)), deckMat);
  deckCaus.position.set(railCx, DECK_Y1 + 0.0008, ARRAY_Z);
  deckCaus.renderOrder = 1;
  root.add(deckCaus);

  // contact occlusion under the foot plates and the lamp base
  {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,255,255,0.9)");
    grd.addColorStop(0.45, "rgba(255,255,255,0.45)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const t = keep(new THREE.CanvasTexture(c));
    const m = keep(new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, depthWrite: false, opacity: 0.85 }));
    const spot = (x: number, z: number, sx: number, sz: number) => {
      const d = new THREE.Mesh(keep(new THREE.PlaneGeometry(sx, sz).rotateX(-Math.PI / 2)), m);
      d.position.set(x, 0.0015, z);
      floorGroup.add(d);
    };
    spot(SRC.x, SRC.z, 0.85, 0.85);
    // under the plinth: a soft-edged rectangle
    const rc = document.createElement("canvas");
    rc.width = 256;
    rc.height = 64;
    const rg = rc.getContext("2d")!;
    rg.filter = "blur(7px)";
    rg.fillStyle = "#fff";
    rg.fillRect(16, 16, 224, 32);
    const rt = keep(new THREE.CanvasTexture(rc));
    const rm = keep(new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: rt, transparent: true, depthWrite: false, opacity: 0.9 }));
    const under = new THREE.Mesh(keep(new THREE.PlaneGeometry(railLen * 1.14, DEPTH * 1.9).rotateX(-Math.PI / 2)), rm);
    under.position.set(railCx, 0.0015, ARRAY_Z);
    floorGroup.add(under);
  }

  // ---------------------------------------------------------- the beams
  const unitBeam = keep(new THREE.CylinderGeometry(1.35, 1, 1, 14, 1, true).translate(0, 0.5, 0));
  type Beam = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; r: number };
  const beams: Beam[] = [];
  const mkBeam = (color: THREE.Color, r: number, soft: number) => {
    const mat = keep(beamMaterial(color, soft));
    const mesh = new THREE.Mesh(unitBeam, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    root.add(mesh);
    const b = { mesh, mat, r };
    beams.push(b);
    return b;
  };
  const yAxis = new THREE.Vector3(0, 1, 0);
  const tmpD = new THREE.Vector3();
  const setBeam = (b: Beam, a: THREE.Vector3, c: THREE.Vector3, intensity: number, t: number) => {
    tmpD.subVectors(c, a);
    const len = Math.max(1e-4, tmpD.length());
    b.mesh.position.copy(a);
    b.mesh.quaternion.setFromUnitVectors(yAxis, tmpD.multiplyScalar(1 / len));
    b.mesh.scale.set(b.r, len, b.r);
    b.mat.uniforms.uI.value = intensity;
    b.mat.uniforms.uLen.value = len;
    b.mat.uniforms.uT.value = t;
    b.mesh.visible = intensity > 1e-3;
  };
  // the incident beam and the three runs along the array: a core and a haze
  const CORE_R = 0.008;
  const HAZE_R = 0.032;
  const inc = { core: mkBeam(WHITE, CORE_R, 1.2), haze: mkBeam(WHITE, HAZE_R, 2.6) };
  const runs = [0, 1, 2, 3].map(() => ({ core: mkBeam(WHITE, CORE_R, 1.2), haze: mkBeam(WHITE, HAZE_R, 2.6) }));
  // each branch: five spectral cores that part with distance, and a haze
  const branches = {} as Record<Pillar, { spec: Beam[]; haze: Beam }>;
  PILLARS.forEach((p) => {
    branches[p] = { spec: SPEC_NORM.map((c) => mkBeam(c, CORE_R * 0.9, 1.2)), haze: mkBeam(WHITE, HAZE_R, 2.6) };
  });
  // glints where the beam meets a glass face
  const glintGeo = keep(new THREE.SphereGeometry(1, 16, 12));
  const glints = Array.from({ length: N_EL }, (_, k) => {
    const mat = keep(glintMaterial());
    const m = new THREE.Mesh(glintGeo, mat);
    m.position.set(elX(k), BEAM_Y, ARRAY_Z);
    m.scale.setScalar(0.012);
    m.renderOrder = 3;
    root.add(m);
    return mat;
  });

  // ---------------------------------------------------------- lights
  const key = new THREE.SpotLight(lin("#fff3e6"), 140, 0, 0.42, 0.9, 2);
  key.position.set(-1.6, 7.6, 4.6);
  key.target.position.set(-0.2, 0.7, ARRAY_Z);
  key.castShadow = true;
  key.shadow.mapSize.set(offline ? 2048 : 1024, offline ? 2048 : 1024);
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 16;
  key.shadow.radius = offline ? 10 : 6;
  key.shadow.blurSamples = offline ? 20 : 10;
  key.shadow.bias = -0.0004;
  root.add(key, key.target);

  const soft = new THREE.RectAreaLight(lin("#fff6ec"), 3.2, 3.2, 2.2);
  soft.position.set(-4.4, 2.4, 4.0);
  soft.lookAt(-0.6, 0.9, ARRAY_Z);
  root.add(soft);
  const rim = new THREE.RectAreaLight(lin("#eef1f8"), 6, 6, 0.4);
  rim.position.set(0.2, 2.6, -2.2);
  rim.lookAt(-0.2, 0.9, ARRAY_Z);
  root.add(rim);
  // a low soft light in front, raking the plinth's brushed face
  const low = new THREE.RectAreaLight(lin("#f6f1ea"), 0.9, 7, 0.5);
  low.position.set(-0.3, 0.28, ARRAY_Z + 3.6);
  low.lookAt(-0.3, 0.25, ARRAY_Z);
  root.add(low);
  const fill = new THREE.RectAreaLight(lin("#c9d2e6"), 0.9, 1.2, 4);
  fill.position.set(5.4, 2.0, 3.4);
  fill.lookAt(0, 1.0, 0);
  root.add(fill);
  // light spilling from the lamp's bezel
  const lampSpill = new THREE.PointLight(lin("#fff4ea"), 0.5, 1.6, 2);
  root.add(lampSpill);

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
  const preMat = fsm(PREFILTER_FRAG, { tMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 3.0 }, uKnee: { value: 1.2 } });
  const downMat = fsm(DOWN_FRAG, { tMap: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const upMat = fsm(UP_FRAG, { tMap: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const accMat = fsm(ACCUM_FRAG, { tMap: { value: null }, uScale: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
  const compMat = fsm(COMPOSITE_FRAG, {
    tScene: { value: null },
    tBloom: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uExposure: { value: 1.0 },
    uBloom: { value: 0.2 },
    uVig: { value: 0.4 },
    uGrain: { value: 0.018 },
    uCA: { value: 0.0012 },
    uSeed: { value: 0 },
    uSat: { value: 0.94 },
    uLift: { value: new THREE.Vector3(0.006, 0.007, 0.01) },
    uWarm: { value: new THREE.Vector3(1.04, 1.0, 0.94) },
  });
  const pass = (m: THREE.Material, target: THREE.WebGLRenderTarget | null) => {
    quad.material = m;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  };

  // ---------------------------------------------------------- camera
  let W = 4;
  let H_PX = 4;
  const state = {
    t: 0,
    aimX: 0,
    aimY: 0,
    par: 0,
    focus: { build: 0, automate: 0, grow: 0 } as Focus,
  };

  const tanHalf = () => Math.tan(THREE.MathUtils.degToRad(comp.fov / 2));
  const right = new THREE.Vector3();
  const upv = new THREE.Vector3();
  const roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI);
  const placeCamera = (jx = 0, jy = 0, ax = 0, ay = 0) => {
    const eye = comp.eye;
    camera.fov = comp.fov;
    camera.aspect = W / H_PX;
    // a whisper of parallax with the pointer, so the room has depth
    const cx = comp.x + state.par * 0.22;
    camera.position.set(cx, eye, ARRAY_Z + comp.dist);
    camera.lookAt(cx, eye, ARRAY_Z);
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
    const sx = comp.shiftX + (state.par * 0.22) / (comp.dist * th * camera.aspect); // keeps the array plane still
    e[8] = -(sx + (jx * 2) / W + ax / (comp.dist * th * camera.aspect));
    e[9] = -(sy + (jy * 2) / H_PX + ay / (comp.dist * th));
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    // the mirror camera: below the floor, rolled half a turn, lens shift mirrored in x
    mirrorCam.position.set(camera.position.x, -camera.position.y, camera.position.z);
    mirrorCam.quaternion.copy(camera.quaternion).multiply(roll);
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

  // ---------------------------------------------------------- routing
  /* Share of the arriving light each router sends to its panel: at rest the
     beam is split three ways (a third, then half the rest, then the rest);
     with a pillar chosen, the routers before it pass everything and its
     router takes everything. Blended by the eased focus weights. */
  const share = (f: Focus): Record<Pillar, number> => {
    const rest = clamp01(1 - f.build - f.automate - f.grow);
    return {
      build: rest / 3 + f.build,
      automate: rest * 0.5 + f.automate,
      grow: rest + f.grow,
    };
  };
  /* Prism angles. A router at 0 rad meets the beam with its hypotenuse at 45
     degrees and turns all of it; turned towards PASS it lets the beam by.
     Fins sit at a gentle tuned spread at rest; with a pillar chosen, those
     on the beam's way to it open (align with the beam) and those past it
     close, like louvres. */
  const PASS = 0.62;
  const finRest = (k: number) => 0.2 * Math.sin(k * 1.9 + 0.4);
  const targetAngle = (k: number, f: Focus, r: Record<Pillar, number>) => {
    const kind = els[k].kind;
    if (kind !== "fin") return (1 - r[kind]) * PASS;
    const rest = clamp01(1 - f.build - f.automate - f.grow);
    let a = finRest(k) * rest;
    for (const p of PILLARS) a += f[p] * (k < ROUTE[p] ? 0 : 0.95);
    return a;
  };

  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const C = new THREE.Vector3();
  const L = new THREE.Vector3();
  const apply = (dt: number, snap: boolean) => {
    const t = state.t;
    const f = state.focus;
    const r = share(f);
    // turn the prisms; the wave runs down the array from the lamp
    for (let k = 0; k < N_EL; k++) {
      const el = els[k];
      const target = targetAngle(k, f, r);
      el.angle = snap ? target : damp(el.angle, target, 3.4 - k * 0.12, dt);
      // a router at 0 turns the beam to the wall
      el.g.rotation.y = el.angle;
    }
    // the light follows the prisms' actual angles, so it moves as they turn
    const rk = (p: Pillar) => clamp01(1 - els[ROUTE[p]].angle / PASS);
    const rb = rk("build");
    const ra = rk("automate");
    const rg = rk("grow");
    const flow = [1, 1 - rb, (1 - rb) * (1 - ra), (1 - rb) * (1 - ra) * (1 - rg)];
    const out: Record<Pillar, number> = { build: rb, automate: flow[1] * ra, grow: flow[2] * rg };

    // the lamp: aimed by the pointer, the beam leaves its lens
    const yaw = state.aimX * 0.03;
    const pitch = -state.aimY * 0.018;
    body.rotation.set(pitch, yaw, 0, "YXZ");
    // the lamp points along +x (its head is turned a quarter); where the
    // beam meets the first prism moves with the aim
    const run = elX(0) - SRC.x;
    const ez = -Math.tan(yaw) * run;
    const ey = Math.tan(pitch) * run;
    const lensR = 0.29 * LAMP_S;
    A.set(SRC.x + Math.cos(yaw) * lensR, BEAM_Y + Math.sin(pitch) * lensR, SRC.z - Math.sin(yaw) * lensR);
    B.set(elX(0), BEAM_Y + ey, ARRAY_Z + ez);
    lampSpill.position.set(A.x + 0.08, A.y, A.z);
    (aperture.material as THREE.ShaderMaterial).uniforms.uI.value = 60;
    const I0 = 42;
    const HAZE_I = 0.16;
    setBeam(inc.core, A, B, I0, t);
    setBeam(inc.haze, A, B, HAZE_I, t);
    // along the array
    const bz = ARRAY_Z + ez;
    const stations = [0, ROUTE.build, ROUTE.automate, ROUTE.grow];
    for (let i = 0; i < 4; i++) {
      A.set(elX(stations[i]), BEAM_Y + ey, bz);
      C.set(i === 3 ? FRAME_X1 - 0.07 : elX(stations[i + 1]), BEAM_Y + ey, bz);
      setBeam(runs[i].core, A, C, I0 * flow[i], t);
      setBeam(runs[i].haze, A, C, HAZE_I * flow[i], t);
    }
    // the branches: each leaves its router and crosses the room to its panel;
    // the aim moves the landing point (a prism's deviation is sensitive to
    // the angle the light meets it at)
    for (const p of PILLARS) {
      const x = panels[p].g.position.x;
      const I = out[p];
      A.set(elX(ROUTE[p]), BEAM_Y + ey, bz);
      L.set(x + state.aimX * 0.17 - ez * 0.8, LAND_Y - state.aimY * 0.15 + ey * 2, PANEL.face + 0.002);
      const br = branches[p];
      const spread = 0.028;
      br.spec.forEach((b, c) => {
        C.set(L.x + (c - 2) * spread, L.y, L.z);
        setBeam(b, A, C, I0 * I, t);
      });
      setBeam(br.haze, A, L, HAZE_I * I, t);
      const pn = panels[p];
      pn.u.uI.value = I;
      pn.u.uSpread.value = spread;
      pn.u.uLand.value.set(L.x - x, L.y - (PANEL.y0 + PANEL.h / 2));
      pn.light.intensity = Math.pow(I, 0.6) * 1.2;
      pn.light.position.set(L.x, L.y, PANEL.face + 0.35);
    }
    // glints at each glass face the beam crosses
    for (let k = 0; k < N_EL; k++) {
      const seg = k <= ROUTE.build ? 0 : k <= ROUTE.automate ? 1 : k <= ROUTE.grow ? 2 : 3;
      const here = k === 0 ? 1 : flow[seg];
      const isRouter = els[k].kind !== "fin";
      glints[k].uniforms.uI.value = (isRouter ? 30 : 9) * here;
      els[k].glow.value = here * (isRouter ? 1.1 : 0.7);
      els[k].edge.value = here * (isRouter ? 3.4 : 2.6) + 0.12;
      els[k].edgeY.value = BEAM_Y + ey;
      causU.uFlow.value[k] = here * (isRouter ? 1.4 : 0.8);
      causU.uAng.value[k] = els[k].angle;
    }
    causU.uAim.value.set(state.aimX, state.aimY);
  };

  // ---------------------------------------------------------- render
  const setLevelSizes = () => {
    const mScale = offline ? 1 : 0.5;
    const mw = Math.max(4, Math.round(W * mScale));
    const mh = Math.max(4, Math.round(H_PX * mScale));
    rtMirror.setSize(mw, mh);
    for (let i = 0; i < 3; i++) {
      const d = 2 ** (i + 1);
      rtM[i].setSize(Math.max(2, Math.round(mw / d)), Math.max(2, Math.round(mh / d)));
      rtMT[i].setSize(Math.max(2, Math.round(mw / d)), Math.max(2, Math.round(mh / d)));
    }
    for (let i = 0; i < BLOOM_LEVELS; i++) {
      const d = 2 ** (i + 1);
      rtDown[i].setSize(Math.max(2, Math.round(W / d)), Math.max(2, Math.round(H_PX / d)));
      rtUp[i].setSize(Math.max(2, Math.round(W / d)), Math.max(2, Math.round(H_PX / d)));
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
    for (let i = 0; i < 3; i++) {
      blurMat.uniforms.tMap.value = src;
      blurMat.uniforms.uDir.value.set(1 / sw, 0);
      pass(blurMat, rtMT[i]);
      blurMat.uniforms.tMap.value = rtMT[i].texture;
      blurMat.uniforms.uDir.value.set(0, 1 / rtMT[i].height);
      pass(blurMat, rtM[i]);
      src = rtM[i].texture;
      sw = rtM[i].width;
    }
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
  };

  const bloomFrom = (tex: THREE.Texture) => {
    preMat.uniforms.tMap.value = tex;
    preMat.uniforms.uTexel.value.set(1 / W, 1 / H_PX);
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
    compMat.uniforms.uRes.value.set(W, H_PX);
    compMat.uniforms.uGrain.value = offline ? 0.016 : 0.012;
    pass(compMat, null);
  };

  let shadowsDirty = true;
  const draw = () => {
    placeCamera();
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

  // A small aperture: the wall softens a touch, the array stays sharp.
  const APERTURE = 0.014;
  const still = (samples: number) => {
    scene.updateMatrixWorld();
    renderer.shadowMap.needsUpdate = true;
    renderer.setRenderTarget(rtAccum);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    accMat.uniforms.uScale.value = 1 / samples;
    for (let s = 0; s < samples; s++) {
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
    H_PX = Math.max(4, Math.round(h * dpr));
    renderer.setPixelRatio(1);
    renderer.setSize(W, H_PX, false);
    rtMain.setSize(W, H_PX);
    rtAccum.setSize(W, H_PX);
    setLevelSizes();
  };

  const proj = new THREE.Vector3();
  return {
    renderer,
    scene,
    camera,
    setComposition(c) {
      comp = COMPOSITIONS[c];
      placePanels();
      shadowsDirty = true;
    },
    resize,
    frame(dt, focus, look) {
      const d = Math.min(dt, 0.1);
      state.t += d;
      state.aimX = damp(state.aimX, look.x, 1.8, d);
      state.aimY = damp(state.aimY, look.y, 1.8, d);
      state.par = damp(state.par, look.x, 1.2, d);
      for (const k of PILLARS) state.focus[k] = damp(state.focus[k], focus[k], 3.2, d);
      apply(d, false);
      draw();
    },
    snap(focus, look = { x: 0, y: 0 }, t = 0) {
      state.t = t;
      state.aimX = look.x;
      state.aimY = look.y;
      state.par = look.x;
      Object.assign(state.focus, focus);
      placeCamera();
      apply(0, true);
    },
    still,
    project(pts) {
      placeCamera();
      return pts.map(([x, y, z]) => {
        proj.set(x, y, z).project(camera);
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
