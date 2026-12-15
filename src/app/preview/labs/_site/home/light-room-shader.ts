/*
 * Light room · fragment shader · Copyright (c) 2026 Ascervon · MIT licence
 *
 * The Labs front door: a dark concrete room with one long window onto a calm
 * sea, and a colonnade of thick-walled glass columns on a polished stone floor. Every
 * pixel is ray traced analytically (no meshes, no library):
 *
 * - columns: thick-walled tubes, ray and cylinder intersection, Fresnel
 *   reflection, refraction in and out through both walls with one index,
 *   one internal reflection when a ray is totally reflected, Beer-Lambert
 *   absorption (soda-lime glass is faintly green-blue in thickness);
 * - light: a low sun behind the window. Sunlight reaches a point only through
 *   the window's two faces, so the floor carries the window's projection, and
 *   each column, a cylindrical lens, throws a shadow with a focused line of
 *   light inside it whose width follows the thin-lens focal distance per
 *   colour (the spectral fringes are real, if paraxial);
 * - a rooflight along the top of the back wall: its daylight falls down the
 *   wall and lights the ceiling back, so the whole room reads, not only the
 *   window; the colonnade refracts it up to the ceiling;
 * - the polished floor reflects the room, columns included; the air in the
 *   beam scatters forward (Henyey-Greenstein), sampled along the view ray;
 * - thin things (mullions, the edges of the window and the rooflight,
 *   formwork joints, the headlands, the sun's disc) are filtered to the
 *   pixel's footprint, carried along each ray as a cone. Through a column
 *   the cone's angle comes from a ray differential (the paths of the pixels
 *   either side), so where the glass squeezes a wide view into one pixel the
 *   detail fades to its share of it instead of breaking into dashes;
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
/* The rooflight: a slot in the ceiling along the back wall, ROOF deep. Its
   daylight falls down the back wall (WASH_TOP at the top, easing off by
   WASH_FALL per square metre below), and the ceiling is lit back by that
   wall (WASH_CEIL beside it, fading by WASH_CEIL_FALL per metre towards the
   eye). ROOF_GLOW is the brightness of the well seen from below: kept low,
   so that the glass refracts it as a band of light, not as bright caps. */
const float ROOF = 0.6;
const float WASH_TOP = 2.4;
const float WASH_FALL = 0.15;
const float WASH_CEIL = 0.7;
const float WASH_CEIL_FALL = 0.14;
const float ROOF_GLOW = 0.9;
/* The rooflight's edges are a rounded concrete bevel this wide (metres), not a knife edge. */
const float BEVEL = 0.08;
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

/* The angle one pixel spans, at the centre of the frame: every ray cone
   starts with it, across and up. */
float pixAng() {
  return 2.0 * u_fov / u_res.y;
}

/* How much of a pixel w wide, at distance m from the centre of a line
   2 hw wide, the line covers (a box filter). */
float lineCover(float m, float hw, float w) {
  return clamp((min(m + 0.5 * w, hw) - max(m - 0.5 * w, -hw)) / w, 0.0, 1.0);
}

float fresnel(float c) {
  return 0.04 + 0.96 * pow(1.0 - clamp(c, 0.0, 1.0), 5.0);
}

vec3 skyGrad(float y) {
  return mix(u_skyLo, u_skyHi, pow(clamp(y * 6.0, 0.0, 1.0), 0.7));
}

/* What the window looks out on: sky above a calm sea, the sun in it. ang
   is the sideways angle one pixel spans along this ray (see the ray cones
   in main): the sun's disc and the headlands' edges are filtered to it, so
   a view squeezed by the glass never breaks into specks. */
vec3 outside(vec3 rd, float ang, float angUp) {
  float s = max(dot(rd, u_sun), 0.0);
  vec3 c;
  if (rd.y >= 0.0) {
    c = skyGrad(rd.y) + u_skyLo * 0.35 * exp(-rd.y * 30.0);
    // The disc widens and dims with the pixel's angle, keeping its energy.
    float ks = 1.0 / (1.0 / 2600.0 + ang * angUp * 0.5);
    c += u_sunCol * (pow(s, ks) * 30.0 * ks / 2600.0 + pow(s, 420.0) * 0.6 + pow(s, 36.0) * 0.1 + pow(s, 6.0) * 0.035);
    // Two headlands across the bay, hazed by distance: a shape for the glass to bend.
    float az = atan(rd.x, -rd.z);
    float far1 = (0.012 + 0.012 * vnoise(vec2(az * 9.0, 1.0)) + 0.006 * vnoise(vec2(az * 31.0, 4.0))) * smoothstep(-0.62, -0.42, az) * (1.0 - smoothstep(-0.16, 0.02, az));
    float far2 = (0.007 + 0.008 * vnoise(vec2(az * 13.0, 7.0))) * smoothstep(0.16, 0.3, az) * (1.0 - smoothstep(0.5, 0.75, az));
    float e = 0.5 * angUp + 0.1 * ang;
    c = mix(c, u_skyLo * 0.62 + u_skyHi * 0.4, 0.75 * (1.0 - smoothstep(far2 - e, far2 + e, rd.y)));
    c = mix(c, u_skyLo * 0.32 + u_skyHi * 0.45, 0.9 * (1.0 - smoothstep(far1 - e, far1 + e, rd.y)));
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
  return smoothstep(SLOT.x - soft, SLOT.x + soft, a.x) * (1.0 - smoothstep(SLOT.z - soft, SLOT.z + soft, a.x))
       * smoothstep(SLOT.y - soft, SLOT.y + soft, a.y) * (1.0 - smoothstep(SLOT.w - soft, SLOT.w + soft, a.y));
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

/* Sunlight passing the columns on its way to p: each tube's shadow, lighter
   where the light crossed only the two thin walls of the core, and the line
   of light its walls throw beside it. */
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
      float under = 1.0 - smoothstep(c.w - 0.04, c.w + 0.04, p.y + along * slope);
      if (under > 0.0) {
        float soft = 0.01 + along * 0.009;
        // Footprint of the tube, and of its hollow core.
        float sh = 1.0 - smoothstep(r - soft, r + soft, q);
        float core = 1.0 - smoothstep(r * 0.8 - soft, r * 0.8 + soft, q);
        float trans = mix(0.14, 0.8, core);
        // The walls bend their light outwards into a bright line beside the
        // shadow; the spread grows a little with the index, so the line
        // carries a soft spectral edge (smooth, never a hairline).
        vec3 at = r + along * vec3(0.07, 0.085, 0.1);
        vec3 wl = soft * 2.2 + along * 0.02 + vec3(0.02);
        vec3 dq = (q - at) / wl;
        vec3 line = exp(-dq * dq) * min(0.22 * r / wl, vec3(3.0));
        vec3 t = (1.0 - sh) + sh * trans + line * vec3(0.95, 1.0, 0.98);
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

/* The rooflight's daylight: the sky overhead, with the warmth of the low sky
   it also sees (so it is cool at noon, and not fluorescent at morning and
   dusk), following the zenith's brightness gently. 0.077 is the morning
   zenith's luminance, so morning is the reference. */
vec3 washCol() {
  float zenith = dot(u_skyHi, vec3(0.2126, 0.7152, 0.0722));
  return mix(u_skyHi * 2.0, 0.5 * (vec3(0.4, 0.38, 0.36) + u_skyLo), 0.5) * pow(zenith / 0.077, 0.35);
}

/* Board-marked concrete. fy is the pixel's footprint up the surface: the
   formwork joints, a centimetre wide, are filtered to it so that they never
   alias into broken lines across the lit wall. */
vec3 concrete(vec3 p, vec3 n, float fy) {
  vec2 uv = abs(n.x) > 0.5 ? p.zy : p.xz;
  if (abs(n.z) > 0.5) uv = p.xy;
  float joint = (0.5 - abs(fract(uv.y / 0.42) - 0.5)) * 0.42;
  float board = lineCover(joint, 0.0053, max(fy, 0.0053));
  float tex = vnoise(uv * 2.3) * 0.5 + vnoise(uv * 9.0) * 0.25;
  vec3 alb = vec3(0.16, 0.155, 0.15) * (0.75 + 0.5 * tex) * (0.82 + 0.18 * (1.0 - board));
  vec3 e = fill(p, n);
  // The rooflight along the back wall: daylight falls down the wall from the
  // top, grazing its board marks, strongest just under the slot.
  if (n.z > 0.5) {
    float below = RMAX.y - p.y;
    e += washCol() * (WASH_TOP / (1.0 + below * below * WASH_FALL)) * (0.85 + 0.3 * board);
  }
  // The ceiling is lit back by that wall (strongest beside it) and by the rooflight's spill.
  if (n.y < -0.5 && p.y > RMAX.y - 0.01) e += washCol() * WASH_CEIL * exp((BACK - p.z) * WASH_CEIL_FALL);
  return alb * e;
}


/* How far a point of the wall's plane lies inside the window's edge (negative
   outside), in pixel footprints: fw is the footprint across and fwy up. */
float slotIn(vec2 a, float fw, float fwy) {
  return min(min(a.x - SLOT.x, SLOT.z - a.x) / fw, min(a.y - SLOT.y, SLOT.w - a.y) / fwy);
}

/* The reveal of the window: sill, head and jambs, then the view out. cone
   is the ray's cone at p (its width there, and its angle): the mullions and
   the edge of the opening are filtered to the pixel's footprint on the
   outer face, so lines thinner than a pixel (as the glass squeezes them)
   fade to their share of it instead of breaking into dashes. */
vec3 windowView(vec3 p, vec3 rd, vec3 cone, float fy) {
  float tOut = (BACK - DEPTH - p.z) / rd.z;
  vec3 q = p + rd * tOut;
  float fw = max(cone.x + cone.y * tOut, 1e-4);
  float open = clamp(0.5 + slotIn(q.xy, fw, fy + cone.z * tOut), 0.0, 1.0);
  vec3 view = vec3(0.0);
  if (open > 0.0) {
    // Slender steel mullions, set in the outer face of the wall.
    float m = abs(fract((q.x - SLOT.x) / 1.5 + 0.5) - 0.5) * 1.5;
    float w = max(fw, 0.012);
    float frame = mix(lineCover(m, 0.024, w), 0.032, smoothstep(0.75, 1.5, w));
    view = mix(outside(rd, cone.y, cone.z), (u_skyLo * 0.04 + u_sunCol * 0.004), frame);
    if (open >= 1.0) return view;
  }
  float t = tOut;
  vec3 n = vec3(0.0);
  if (rd.y < 0.0) { float s = (SLOT.y - p.y) / rd.y; if (s < t) { t = s; n = vec3(0.0, 1.0, 0.0); } }
  if (rd.y > 0.0) { float s = (SLOT.w - p.y) / rd.y; if (s < t) { t = s; n = vec3(0.0, -1.0, 0.0); } }
  if (rd.x < 0.0) { float s = (SLOT.x - p.x) / rd.x; if (s < t) { t = s; n = vec3(1.0, 0.0, 0.0); } }
  if (rd.x > 0.0) { float s = (SLOT.z - p.x) / rd.x; if (s < t) { t = s; n = vec3(-1.0, 0.0, 0.0); } }
  vec3 h = p + rd * t;
  vec3 c = concrete(h, n, fy + cone.z * t) * 1.6;
  // Sun reaches only the outer part of the reveal: a strip that the glass
  // can squeeze far below a pixel. When the footprint there is that wide,
  // the strip gives way to its average over the reveal's depth.
  float strip = smoothstep(-DEPTH - 0.05, -DEPTH + 0.3, h.z - BACK);
  float lit = max(dot(n, u_sun), 0.0) * mix(strip, 0.4, smoothstep(0.05, 0.4, cone.x + cone.y * t));
  c += vec3(0.16, 0.155, 0.15) * u_sunCol * lit * 0.9;
  c += (u_skyLo * 0.6 + u_skyHi * 0.4) * 0.06;
  return mix(c, view, open);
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

/* Walls, ceiling, the rooflight and the window. cone is the ray's cone at p
   (footprint across, angle across, angle up); fy its footprint up. The
   window's edges are filtered to the footprint, the rooflight's to at
   least its bevel. */
vec3 surface(vec3 p, vec3 rd, vec3 n, vec3 cone, float fy) {
  fy = max(fy, 1e-4);
  vec3 glow = washCol() * ROOF_GLOW;
  if (n.y < -0.5) {
    // Looking up into the rooflight's lit well. The ceiling is seen at a
    // slant, so its footprint is longer in depth than up. Both of the well's
    // edges are filtered: the ceiling's, and the top of the back wall.
    float fz = fy / max(-rd.y, 0.05);
    float bz = max(fz, BEVEL);
    float open = clamp(0.5 + (BACK + ROOF - p.z) / bz, 0.0, 1.0);
    vec3 c = open < 1.0 ? concrete(p, n, fz) : vec3(0.0);
    c = open > 0.0 ? mix(c, glow, open) : c;
    float wall = clamp(0.5 - (p.z - BACK) / bz, 0.0, 1.0);
    return wall > 0.0 ? mix(c, concrete(vec3(p.x, RMAX.y, BACK), vec3(0.0, 0.0, 1.0), fy), wall) : c;
  }
  if (n.z < 0.5) return concrete(p, n, fy);
  float open = clamp(0.5 + slotIn(p.xy, max(cone.x, 1e-4), fy), 0.0, 1.0);
  vec3 v = open > 0.0 ? windowView(p, rd, cone, fy) : vec3(0.0);
  if (open >= 1.0) return v;
  vec3 c = mix(concrete(p, n, fy), glow, clamp(0.5 - (RMAX.y - p.y) / max(fy, BEVEL), 0.0, 1.0));
  return mix(c, v, open);
}

/* The room without glass: floor (lit, no reflection), walls, the window. */
vec3 room(vec3 ro, vec3 rd, vec3 cone, out float t) {
  vec3 n;
  roomHit(ro, rd, t, n);
  vec3 p = ro + rd * t;
  if (n.y > 0.5) return floorShade(p);
  // The footprint up a wall grows with the cone's upward angle, and also
  // with its sideways angle in proportion to how steeply the ray climbs or
  // falls (a sideways spread of a sloping ray lands at different heights).
  // After a grazing bounce in a column that second term dominates.
  float fy = cone.x + cone.z * t + max(cone.y - cone.z, 0.0) * t * abs(rd.y) / max(length(rd.xz), 0.1);
  return surface(p, rd, n, vec3(cone.x + cone.y * t, cone.yz), fy);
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

/* The cone of a ray mirrored by a column's outer face: the convex surface
   spreads it by twice the turn of the normal across the footprint. */
vec3 mirrorCone(vec3 cone, float t, float r, float cosI) {
  float w = cone.x + cone.y * t;
  return vec3(w, min(cone.y + 2.0 * w / (r * max(cosI, 0.1)), 0.5), cone.z);
}

/* A column seen in a reflection or through another column: Fresnel over a
   straight, tinted view through it. */
vec3 traceLite(vec3 ro, vec3 rd, vec3 cone) {
  float tc;
  vec3 nc;
  vec4 cc;
  hitColumns(ro, rd, tc, nc, cc);
  float tr;
  vec3 c = room(ro, rd, cone, tr);
  if (tc < tr) {
    vec3 p = ro + rd * tc;
    float cosI = dot(-rd, nc);
    float F = fresnel(cosI);
    float t2;
    vec3 refl = room(p + nc * 0.003, reflect(rd, nc), mirrorCone(cone, tc, cc.z, cosI), t2);
    c = mix(c * vec3(0.8, 0.93, 0.9), refl, F);
  }
  return c;
}

/* Where a ray inside the glass first meets a circle of radius r about the
   column's axis (the hollow core): the near root. FAR when it misses. */
float circleHit(vec3 p, vec3 d, vec4 c, float r) {
  vec2 oc = p.xz - c.xy;
  float a = dot(d.xz, d.xz);
  if (a < 1e-7) return FAR;
  float b = dot(oc, d.xz);
  float disc = b * b - a * (dot(oc, oc) - r * r);
  if (disc < 0.0) return FAR;
  float t = (-b - sqrt(disc)) / a;
  return t > 1e-4 ? t : FAR;
}

/* Where a ray that starts inside, or on, a circle about the column's axis
   leaves it: the far root. It never misses. Near a tangent the discriminant
   and the root can round below zero (a grazing ray, or a start a hair
   outside the circle); both are clamped, so the ray leaves where it is
   rather than being sent off to FAR. The chord is at most the diameter. */
float circleExit(vec3 p, vec3 d, vec4 c, float r) {
  vec2 oc = p.xz - c.xy;
  float a = max(dot(d.xz, d.xz), 1e-6);
  float b = dot(oc, d.xz);
  float disc = max(b * b - a * (dot(oc, oc) - r * r), 0.0);
  return clamp((-b + sqrt(disc)) / a, 0.0, 2.0 * r * inversesqrt(a));
}

vec3 radial(vec3 q, vec4 c) {
  return normalize(vec3(q.x - c.x, 0.0, q.z - c.y));
}

/* A thick-walled glass tube (wall a fifth of the radius): the light crosses
   glass, the air inside, then glass again. The core passes the window and
   the sea through almost unbent; the walls bend them hard, and at grazing
   angles the walls reflect totally, which draws the column's edges.
   One index (1.52) for the whole path, so no colour splits into hairlines;
   the colour of the walls comes from absorption in the glass alone.

   bend() follows a ray from where it enters (p, outward normal n) to where it
   leaves the outer face (q, normal no), and returns the direction it leaves
   in: refracted out, or, when the outer face reflects it totally (tir = 1),
   mirrored back in. */
vec3 bend(vec3 p, vec3 rd, vec3 n, vec4 c, out vec3 q, out vec3 no, out float inGlass, out float keep, out float tir) {
  const float N = 1.52;
  float ri = c.z * 0.8;
  vec3 d = refract(rd, n, 1.0 / N);
  q = p - n * 0.002;
  inGlass = 0.0;
  keep = 1.0;
  // Wall one: towards the hollow core, or straight back out if it misses it.
  float t = circleHit(q, d, c, ri);
  if (t < FAR) {
    q += d * t;
    inGlass += t;
    vec3 m = radial(q, c);
    vec3 o = refract(d, m, N);
    if (dot(o, o) < 0.01) {
      d = reflect(d, m);
    } else {
      keep *= 1.0 - fresnel(dot(-d, m));
      d = o;
      // Across the air of the core, into the far wall.
      q += d * circleExit(q, d, c, ri);
      vec3 m2 = radial(q, c);
      vec3 o2 = refract(d, -m2, 1.0 / N);
      keep *= 1.0 - fresnel(dot(d, m2));
      d = dot(o2, o2) < 0.01 ? reflect(d, -m2) : o2;
    }
  }
  // Out through the outer wall.
  float t3 = circleExit(q, d, c, c.z);
  q += d * t3;
  inGlass += t3;
  no = radial(q, c);
  vec3 o3 = refract(d, -no, N);
  tir = dot(o3, o3) < 0.01 ? 1.0 : 0.0;
  return tir > 0.5 ? reflect(d, -no) : o3;
}

/* Where the eye ray rdn, a pixel beside this one, meets column c: returns
   the direction it leaves in. A ray that misses (this pixel is on the
   silhouette) is taken at the tangent instead, the column's last grazing
   ray: the silhouette pixel spans everything from here to there, which the
   glass spreads over the widest angle of all. */
vec3 bendBeside(vec3 ro, vec3 rdn, vec4 c) {
  vec2 oc = ro.xz - c.xy;
  float a = max(dot(rdn.xz, rdn.xz), 1e-8);
  float b = dot(oc, rdn.xz);
  float disc = b * b - a * (dot(oc, oc) - c.z * c.z);
  vec3 p = ro + rdn * ((-b - sqrt(max(disc, 0.0))) / a);
  if (disc <= 0.0) p.xz = c.xy + normalize(p.xz - c.xy) * c.z;
  vec3 q, no;
  float g, k, tir;
  return bend(p, rdn, radial(p, c), c, q, no, g, k, tir);
}

/* The glass as the eye sees it. cone is the eye ray's cone; rdl and rdr are
   the rays of the pixels to its left and right, rdu the one above. How far
   apart their exit directions are is the angle the glass spreads this pixel
   over (a ray differential): near the walls the lens squeezes a wide view
   into one pixel, and everything behind is filtered to that angle. The
   pixel above counts too: the eye looks slightly up, so stepping up a pixel
   also turns the ray a little sideways, and at a grazing wall the lens
   magnifies that turn as much as any other. */
vec3 glass(vec3 ro, vec3 rd, vec3 rdl, vec3 rdr, vec3 rdu, float tc, vec3 n, vec4 c, vec3 cone) {
  vec3 p = ro + rd * tc;
  float cosI = dot(-rd, n);
  // A pixel on the silhouette spans the grazing rim, where glass reflects
  // nearly everything; weight its Fresnel by how far the rim lies inside it.
  float rim = c.z * (1.0 - sqrt(max(1.0 - cosI * cosI, 0.0)));
  float F = mix(1.0, fresnel(cosI), smoothstep(0.0, 1.5, rim / max(cone.x + cone.y * tc, 1e-5)));
  vec3 refl = traceLite(p + n * 0.003, reflect(rd, n), mirrorCone(cone, tc, c.z, cosI));
  vec3 q, no;
  float inGlass, keep, tir;
  vec3 d = bend(p, rd, n, c, q, no, inGlass, keep, tir);
  float spread = max(max(length(bendBeside(ro, rdl, c) - d), length(bendBeside(ro, rdr, c) - d)), length(bendBeside(ro, rdu, c) - d));
  vec3 inner = vec3(cone.x + cone.y * tc, clamp(spread, cone.y, 0.5), cone.z);
  vec3 through;
  if (tir > 0.5) {
    // Totally reflected at the outer wall: the edge goes dark, catching a little room.
    through = traceLite(q - no * 0.004, d, inner) * 0.35;
  } else {
    through = traceLite(q + no * 0.004, d, inner);
  }
  through *= exp(-vec3(0.55, 0.12, 0.22) * inGlass) * keep * (1.0 - F);
  return through + refl * F;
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
  // The ray cone of one pixel: no width at the eye, and the angle a pixel spans, across and up.
  float px = pixAng();
  vec3 cone = vec3(0.0, px, px);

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
    vec3 side = rt * px;
    col = glass(ro, rd, normalize(rd - side), normalize(rd + side), normalize(rd + up * px), tc, nc, cc, cone);
    tEnd = tc;
  } else {
    vec3 p = ro + rd * tr;
    tEnd = tr;
    if (nr.y > 0.5) {
      col = floorShade(p);
      float polish = 0.8 + 0.2 * vnoise(p.xz * 0.45) - 0.12 * vnoise(p.xz * 6.0 + 7.0);
      float F = fresnel(-rd.y);
      vec3 r = reflect(rd, vec3(0.0, 1.0, 0.0));
      // Honed stone is not a perfect mirror: its reflection spreads by about
      // 0.03 rad up and down, so edges it mirrors (the window head, the
      // rooflight) blur with distance instead of drawing hard lines.
      vec3 rc = traceLite(p + vec3(0.0, 0.002, 0.0), r, vec3(px * tr, px, px + 0.03));
      // Its highlights are compressed too, so the bright window reads as a soft glow on the floor.
      rc /= 1.0 + max(rc.r, max(rc.g, rc.b)) * 0.6;
      col += rc * F * 0.5 * polish;
    } else {
      col = surface(p, rd, nr, vec3(px * tr, px, px), px * tr);
    }
  }

  float j = hash(gl_FragCoord.xy + floor(u_time * 24.0) * u_grain * 17.0);
  col += shafts(ro, rd, tEnd, j);
  col = aces(col * u_expo);
  col = pow(col, vec3(1.0 / 2.2));
  col *= mix(0.72, 1.0, 1.0 - smoothstep(0.3, 1.3, length(uv * vec2(0.75, 1.0))));
  col += (hash(gl_FragCoord.xy * 1.37 + 3.1) - 0.5) * (1.6 / 255.0);
  FRAG_OUT = vec4(col, 1.0);
}
`;
