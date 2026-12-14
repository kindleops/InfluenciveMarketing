/*
 * Light room · fragment shader · Copyright (c) 2026 Ascervon · MIT licence
 *
 * The Labs front door: a dark concrete room with one long window onto a calm
 * sea, and a stand of solid glass columns on a polished stone floor. Every
 * pixel is ray traced analytically (no meshes, no library):
 *
 * - columns: ray and capped-cylinder intersection, Fresnel reflection,
 *   refraction in and out with three indices for dispersion, one internal
 *   reflection when the exit ray is totally reflected, Beer-Lambert absorption
 *   (soda-lime glass is faintly green-blue in thickness);
 * - light: a low sun behind the window. Sunlight reaches a point only through
 *   the window's two faces, so the floor carries the window's projection, and
 *   each column, a cylindrical lens, throws a shadow with a focused line of
 *   light inside it whose width follows the thin-lens focal distance per
 *   colour (the spectral fringes are real, if paraxial);
 * - the polished floor reflects the room, columns included; the air in the
 *   beam scatters forward (Henyey-Greenstein), sampled along the view ray;
 * - filmic tone mapping, then dithering so slow gradients never band.
 *
 * Written in GLSL ES 1.00 so it compiles under WebGL1; the host prepends a
 * GLSL ES 3.00 prelude under WebGL2 (see light-room.ts). Indexing follows
 * GLSL ES 1.00 Appendix A: the uniform array is read only with loop indices.
 */

export const LIGHT_ROOM_FRAGMENT = /* glsl */ `
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_cam;
uniform vec3 u_look;
uniform float u_fov;
uniform vec3 u_sun;
uniform vec3 u_sunCol;
uniform vec3 u_skyLo;
uniform vec3 u_skyHi;
uniform vec3 u_sea;
uniform vec3 u_bounce;
uniform float u_q;
uniform float u_grain;
uniform float u_expo;
uniform vec4 u_col[7];

#define NC 7
const float BACK = -9.0;
const float DEPTH = 0.7;
const vec4 SLOT = vec4(-7.4, 0.3, 4.6, 3.0);
const vec3 RMIN = vec3(-11.0, 0.0, -9.0);
const vec3 RMAX = vec3(11.0, 5.6, 16.0);
const vec3 IOR = vec3(1.508, 1.522, 1.548);
/* The floor's spectral fringes use a wider spread than the glass itself, so they read at this scale. */
const vec3 IORC = vec3(1.47, 1.52, 1.6);
const float FAR = 1e9;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fresnel(float c) {
  return 0.04 + 0.96 * pow(1.0 - clamp(c, 0.0, 1.0), 5.0);
}

vec3 skyGrad(float y) {
  return mix(u_skyLo, u_skyHi, pow(clamp(y * 6.0, 0.0, 1.0), 0.7));
}

/* What the window looks out on: sky above a calm sea, the sun in it. */
vec3 outside(vec3 rd) {
  float s = max(dot(rd, u_sun), 0.0);
  vec3 c;
  if (rd.y >= 0.0) {
    c = skyGrad(rd.y) + u_skyLo * 0.35 * exp(-rd.y * 30.0);
    c += u_sunCol * (pow(s, 2600.0) * 30.0 + pow(s, 420.0) * 0.6 + pow(s, 36.0) * 0.1 + pow(s, 6.0) * 0.035);
  } else {
    float y = -rd.y;
    vec3 r = vec3(rd.x, y, rd.z);
    float F = 0.02 + 0.98 * pow(1.0 - y, 5.0);
    c = u_sea + F * skyGrad(y) * 0.85;
    float g = max(dot(r, u_sun), 0.0);
    float z = 1.0 / max(y, 0.004);
    float rip = vnoise(vec2(rd.x * z * 7.0, z * 2.2));
    c += u_sunCol * (pow(g, 90.0) * (0.15 + 1.6 * rip * rip * rip) + pow(g, 900.0) * 3.0) * 0.6;
    c = mix(c, u_skyLo * 0.95, exp(-y * 70.0));
  }
  return c;
}

float inRect(vec2 a, float soft) {
  return smoothstep(SLOT.x - soft, SLOT.x + soft, a.x) * smoothstep(SLOT.z + soft, SLOT.z - soft, a.x)
       * smoothstep(SLOT.y - soft, SLOT.y + soft, a.y) * smoothstep(SLOT.w + soft, SLOT.w - soft, a.y);
}

/* How much of the sun a point sees through the window (both faces of the wall). */
float slotVis(vec3 p) {
  if (u_sun.z > -0.01 || u_sun.y < 0.0) return 0.0;
  float k1 = (BACK - p.z) / u_sun.z;
  float k2 = (BACK - DEPTH - p.z) / u_sun.z;
  if (k1 < 0.0) return 0.0;
  float soft = 0.015 + 0.0075 * k1;
  return inRect((p + u_sun * k1).xy, soft) * inRect((p + u_sun * k2).xy, soft);
}

/* Sunlight passing the columns on its way to p: shadow, and the focused line
   each cylinder throws, one width per colour. */
vec3 colLight(vec3 p) {
  vec3 m = vec3(1.0);
  float Ll = max(length(u_sun.xz), 1e-3);
  vec2 Lh = u_sun.xz / Ll;
  float slope = u_sun.y / Ll;
  for (int i = 0; i < NC; i++) {
    vec4 c = u_col[i];
    vec2 u = c.xy - p.xz;
    float along = dot(u, Lh);
    float q = abs(u.x * Lh.y - u.y * Lh.x);
    float r = c.z;
    if (along > r * 0.5 && q < r * 6.0) {
      float under = smoothstep(c.w + 0.04, c.w - 0.04, p.y + along * slope);
      if (under > 0.0) {
        float soft = 0.01 + along * 0.009;
        float sh = 1.0 - smoothstep(r - soft, r + soft, q);
        vec3 f = r * IORC / (2.0 * (IORC - 1.0));
        vec3 w = max(r * abs(1.0 - along / f), vec3(0.022 + soft));
        vec3 x = q / w;
        vec3 band = (1.0 - smoothstep(vec3(0.78), vec3(1.0), x)) * (0.7 + 0.75 * x * x * x * x) * min(r / w, vec3(5.0));
        vec3 t = (1.0 - sh) + band * vec3(0.78, 0.9, 0.86);
        m *= mix(vec3(1.0), t, under);
      }
    }
  }
  return m;
}

/* Skylight from the window and sunlight bounced off the bright floor patch. */
vec3 fill(vec3 p, vec3 n) {
  vec3 w = vec3(clamp(p.x, SLOT.x, SLOT.z), clamp(p.y, SLOT.y, SLOT.w), BACK) - p;
  float d = length(w);
  vec3 sky = (u_skyLo * 0.75 + u_skyHi * 0.25) * max(dot(n, w / max(d, 1e-3)), 0.0) * 0.6 / (1.0 + d * d * 0.06);
  vec3 b = u_bounce - p;
  float db = length(b);
  vec3 sun = u_sunCol * max(u_sun.y, 0.0) * max(dot(n, b / max(db, 1e-3)), 0.0) * 0.16 / (1.0 + db * db * 0.08);
  return sky + sun + vec3(0.0012, 0.0013, 0.0016);
}

vec3 floorShade(vec3 p) {
  float stone = vnoise(p.xz * 0.45) * 0.6 + vnoise(p.xz * 6.0 + 7.0) * 0.4;
  vec3 alb = vec3(0.05, 0.048, 0.046) * (0.84 + 0.32 * stone);
  float ao = 1.0;
  for (int i = 0; i < NC; i++) {
    vec4 c = u_col[i];
    ao *= 0.45 + 0.55 * smoothstep(0.0, 0.6, length(p.xz - c.xy) - c.z);
  }
  vec3 sun = u_sunCol * slotVis(p) * max(u_sun.y, 0.0) * 2.2;
  if (dot(sun, sun) > 0.0) sun *= colLight(p);
  return alb * (sun + fill(p, vec3(0.0, 1.0, 0.0)) * ao);
}

vec3 washCol() {
  return mix(u_skyHi * 2.0, vec3(0.4, 0.38, 0.36), 0.5);
}

vec3 concrete(vec3 p, vec3 n) {
  vec2 uv = abs(n.x) > 0.5 ? p.zy : p.xz;
  if (abs(n.z) > 0.5) uv = p.xy;
  float board = smoothstep(0.0, 0.025, abs(fract(uv.y / 0.42) - 0.5) - 0.475);
  float tex = vnoise(uv * 2.3) * 0.5 + vnoise(uv * 9.0) * 0.25;
  vec3 alb = vec3(0.16, 0.155, 0.15) * (0.75 + 0.5 * tex) * (0.82 + 0.18 * (1.0 - board));
  vec3 e = fill(p, n);
  // A rooflight runs along the back wall and grazes it with daylight.
  if (n.z > 0.5) {
    float below = RMAX.y - p.y;
    e += washCol() * (0.3 / (1.0 + below * below * 0.5)) * (0.85 + 0.3 * board);
  }
  return alb * e;
}


/* The reveal of the window: sill, head and jambs, then the view out. */
vec3 windowView(vec3 p, vec3 rd) {
  float tOut = (BACK - DEPTH - p.z) / rd.z;
  vec3 q = p + rd * tOut;
  if (q.x > SLOT.x && q.x < SLOT.z && q.y > SLOT.y && q.y < SLOT.w) {
    // Slender steel mullions, set in the outer face of the wall.
    float m = abs(fract((q.x - SLOT.x) / 1.5 + 0.5) - 0.5) * 1.5;
    float frame = 1.0 - smoothstep(0.018, 0.03, m);
    return mix(outside(rd), (u_skyLo * 0.04 + u_sunCol * 0.004), frame);
  }
  float t = tOut;
  vec3 n = vec3(0.0);
  if (rd.y < 0.0) { float s = (SLOT.y - p.y) / rd.y; if (s < t) { t = s; n = vec3(0.0, 1.0, 0.0); } }
  if (rd.y > 0.0) { float s = (SLOT.w - p.y) / rd.y; if (s < t) { t = s; n = vec3(0.0, -1.0, 0.0); } }
  if (rd.x < 0.0) { float s = (SLOT.x - p.x) / rd.x; if (s < t) { t = s; n = vec3(1.0, 0.0, 0.0); } }
  if (rd.x > 0.0) { float s = (SLOT.z - p.x) / rd.x; if (s < t) { t = s; n = vec3(-1.0, 0.0, 0.0); } }
  vec3 h = p + rd * t;
  vec3 c = concrete(h, n) * 1.6;
  float lit = max(dot(n, u_sun), 0.0) * smoothstep(-DEPTH - 0.05, -DEPTH + 0.3, h.z - BACK) ;
  c += vec3(0.16, 0.155, 0.15) * u_sunCol * lit * 0.9;
  c += (u_skyLo * 0.6 + u_skyHi * 0.4) * 0.06;
  return c;
}

void roomHit(vec3 ro, vec3 rd, out float t, out vec3 n) {
  vec3 ird = 1.0 / (rd + vec3(1e-7));
  vec3 tA = (RMIN - ro) * ird;
  vec3 tB = (RMAX - ro) * ird;
  vec3 tF = max(tA, tB);
  t = min(min(tF.x, tF.y), tF.z);
  if (t == tF.x) n = vec3(-sign(rd.x), 0.0, 0.0);
  else if (t == tF.y) n = vec3(0.0, -sign(rd.y), 0.0);
  else n = vec3(0.0, 0.0, -sign(rd.z));
}

/* Walls, ceiling, the window and the rooflight. */
vec3 surface(vec3 p, vec3 rd, vec3 n) {
  if (n.z > 0.5 && p.x > SLOT.x && p.x < SLOT.z && p.y > SLOT.y && p.y < SLOT.w) return windowView(p, rd);
  if (n.y < -0.5 && p.z < BACK + 0.25) return washCol() * 0.9;
  return concrete(p, n);
}

/* The room without glass: floor (lit, no reflection), walls, the window. */
vec3 room(vec3 ro, vec3 rd, out float t) {
  vec3 n;
  roomHit(ro, rd, t, n);
  vec3 p = ro + rd * t;
  if (n.y > 0.5) return floorShade(p);
  return surface(p, rd, n);
}

void hitColumns(vec3 ro, vec3 rd, out float best, out vec3 n, out vec4 col) {
  best = FAR;
  n = vec3(0.0, 1.0, 0.0);
  col = vec4(0.0, 0.0, 1.0, 1.0);
  float a = dot(rd.xz, rd.xz);
  for (int i = 0; i < NC; i++) {
    vec4 k = u_col[i];
    vec2 oc = ro.xz - k.xy;
    float b = dot(oc, rd.xz);
    float cc = dot(oc, oc) - k.z * k.z;
    float disc = b * b - a * cc;
    if (disc > 0.0 && a > 1e-8) {
      float ts = (-b - sqrt(disc)) / a;
      float y = ro.y + rd.y * ts;
      if (ts > 1e-3 && ts < best && y > 0.0 && y < k.w) {
        best = ts;
        n = vec3((oc + rd.xz * ts) / k.z, 0.0).xzy;
        col = k;
      }
    }
    if (rd.y < 0.0 && ro.y > k.w) {
      float tc = (k.w - ro.y) / rd.y;
      vec2 h = ro.xz + rd.xz * tc - k.xy;
      if (tc < best && dot(h, h) < k.z * k.z) {
        best = tc;
        n = vec3(0.0, 1.0, 0.0);
        col = k;
      }
    }
  }
}

/* A column seen in a reflection or through another column: Fresnel over a
   straight, tinted view through it. */
vec3 traceLite(vec3 ro, vec3 rd) {
  float tc;
  vec3 nc;
  vec4 cc;
  hitColumns(ro, rd, tc, nc, cc);
  float tr;
  vec3 c = room(ro, rd, tr);
  if (tc < tr) {
    vec3 p = ro + rd * tc;
    float F = fresnel(dot(-rd, nc));
    float t2;
    vec3 refl = room(p + nc * 0.003, reflect(rd, nc), t2);
    c = mix(c * vec3(0.74, 0.88, 0.84), refl, F);
  }
  return c;
}

void exitColumn(vec3 p, vec3 d, vec4 c, out vec3 q, out vec3 no, out float len) {
  vec2 oc = p.xz - c.xy;
  float a = dot(d.xz, d.xz);
  float b = dot(oc, d.xz);
  float cc = dot(oc, oc) - c.z * c.z;
  float ts = a > 1e-7 ? (-b + sqrt(max(b * b - a * cc, 0.0))) / a : FAR;
  float tt = d.y > 1e-5 ? (c.w - p.y) / d.y : FAR;
  float tb = d.y < -1e-5 ? -p.y / d.y : FAR;
  float t = min(ts, min(tt, tb));
  q = p + d * t;
  len = t;
  if (t == ts) no = vec3((q.x - c.x) / c.z, 0.0, (q.z - c.y) / c.z);
  else if (t == tt) no = vec3(0.0, 1.0, 0.0);
  else no = vec3(0.0, -1.0, 0.0);
}

vec3 leave(vec3 q, vec3 T, vec3 no, float eta) {
  vec3 o = refract(T, -no, eta);
  if (dot(o, o) < 0.01) return reflect(T, -no);
  return o;
}

vec3 glass(vec3 p, vec3 rd, vec3 n, vec4 c) {
  float F = fresnel(dot(-rd, n));
  vec3 refl = traceLite(p + n * 0.003, reflect(rd, n));
  vec3 T = refract(rd, n, 1.0 / IOR.y);
  vec3 q;
  vec3 no;
  float len;
  exitColumn(p - n * 0.003, T, c, q, no, len);
  vec3 through;
  if (no.y < -0.5) {
    through = floorShade(q) * 1.4;
  } else {
    vec3 T2 = refract(T, -no, IOR.y);
    if (dot(T2, T2) < 0.01) {
      vec3 R = reflect(T, -no);
      vec3 q2;
      vec3 no2;
      float len2;
      exitColumn(q - no * 0.003, R, c, q2, no2, len2);
      len += len2;
      T = R;
      q = q2;
      no = no2;
    }
    if (no.y < -0.5) {
      through = floorShade(q) * 1.4;
    } else if (u_q > 0.5) {
      vec3 o = q + no * 0.004;
      through = vec3(traceLite(o, leave(q, T, no, IOR.x)).r, traceLite(o, leave(q, T, no, IOR.y)).g, traceLite(o, leave(q, T, no, IOR.z)).b);
    } else {
      through = traceLite(q + no * 0.004, leave(q, T, no, IOR.y));
    }
  }
  through *= exp(-vec3(0.34, 0.075, 0.15) * len);
  vec3 col = mix(through, refl, F);
  // The polished arris at the top of each column catches the window.
  if (n.y > 0.5) {
    float rim = smoothstep(0.86, 0.99, length(p.xz - c.xy) / c.z);
    col += rim * (u_skyLo * 0.5 + u_sunCol * 0.05);
  }
  return col;
}

/* Forward scattering in the beam, sampled along the view ray. */
vec3 shafts(vec3 ro, vec3 rd, float tEnd, float j) {
  float n = u_q > 0.5 ? 16.0 : 9.0;
  float tm = min(tEnd, 26.0);
  float dt = tm / n;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    if (float(i) >= n) break;
    vec3 p = ro + rd * ((float(i) + j) * dt);
    float v = slotVis(p);
    if (v > 0.002) acc += v * colLight(p);
  }
  float mu = dot(rd, u_sun);
  float g = 0.68;
  float hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);
  return u_sunCol * acc * dt * (hg * 0.00009 + 0.00006);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec3 fw = normalize(u_look - u_cam);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);
  vec3 ro = u_cam;
  vec3 rd = normalize(fw + (uv.x * rt + uv.y * up) * 2.0 * u_fov);

  float tc;
  vec3 nc;
  vec4 cc;
  hitColumns(ro, rd, tc, nc, cc);
  float tr;
  vec3 nr;
  roomHit(ro, rd, tr, nr);

  vec3 col;
  float tEnd;
  if (tc < tr) {
    col = glass(ro + rd * tc, rd, nc, cc);
    tEnd = tc;
  } else {
    vec3 p = ro + rd * tr;
    tEnd = tr;
    if (nr.y > 0.5) {
      col = floorShade(p);
      float polish = 0.8 + 0.2 * vnoise(p.xz * 0.45) - 0.12 * vnoise(p.xz * 6.0 + 7.0);
      float F = fresnel(-rd.y);
      // Honed, not mirrored: a little roughness, stretched toward the viewer.
      vec2 jit = vec2(hash(gl_FragCoord.xy * 0.91 + 5.3), hash(gl_FragCoord.xy * 1.13 + 1.7)) - 0.5;
      vec3 r = reflect(rd, normalize(vec3(jit.x * 0.006, 1.0, jit.y * 0.022)));
      col += traceLite(p + vec3(0.0, 0.002, 0.0), r) * F * 0.42 * polish;
    } else {
      col = surface(p, rd, nr);
    }
  }

  float j = hash(gl_FragCoord.xy + floor(u_time * 24.0) * u_grain * 17.0);
  col += shafts(ro, rd, tEnd, j);
  col = aces(col * u_expo);
  col = pow(col, vec3(1.0 / 2.2));
  col *= mix(0.72, 1.0, smoothstep(1.3, 0.3, length(uv * vec2(0.75, 1.0))));
  col += (hash(gl_FragCoord.xy * 1.37 + 3.1) - 0.5) * (1.6 / 255.0);
  FRAG_OUT = vec4(col, 1.0);
}
`;
