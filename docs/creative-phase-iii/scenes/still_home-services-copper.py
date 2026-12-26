"""A copper pipe turns a corner into a brass ball valve; fresh solder at the joints, and from one of them hangs a drop that holds the peach light. The lever is engraved "Water heater".
run.sh scenes/still_home-services-copper.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("home-services-copper", el=9, az=16, h=3.4, ax=.505, ay=.54, tx=.35, tz=0, lens=90, blur=8, vx=2.98, turn=34, key=.5, warm=.25, back=.6, top=1, tel=80, th=.85, side=1, wide_=.4, low=1.0, haze=.8, drop=1.2, da=5, de=10, ds=.56, under=.15, roll=0, lever=1, tk=1, dk=1)
if j.kind == "tall": vars(j.p).update(dict(h=4.25, ax=.29, ay=.60, vx=2.8) | j.given)
if j.near: vars(j.p).update(dict(az=44, el=-7, h=2.1, ax=.84, ay=.60, gx=1.285, gz=-.55, ox=1.285, oy=-.25, oz=-.7, vx=2.98, lever=0) | (dict(h=2.8, ax=.70, ay=.66) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, warm=p.warm, back=p.back, boxes=0, surface=False, crop=j.crop)
# ---- the wall behind
h = T.Hand("wall", color=(.0085, .0085, .012), spec=.35); h.set(rough=h.range(h.smudge(.5), 0, 1, .42, .56), normal=h.bump(h.noise(60, 5, .6), .004, .35)); T._rim(h, st.ground, None if st.tall else (.05, .46), (.0, .16), (.04, .30) if st.tall else (.0, .12)); st.floor = T.mesh([(-40, 1.35, -40), (40, 1.35, -40), (40, 1.35, 40), (-40, 1.35, 40)], [(0, 1, 2, 3)], h.m, "wall", smooth=False)
T.lamp(st, "haze", -40, 40, 2.0, 1.2, 1.2, (134, 136, 240), .55 * p.haze, at=(2.6, 1.3, .3), floor="only")
T.lamp(st, "key", -100, 30, 2.4, 1.5, 1.5, T.LAVENDER, 1.0 * p.key); T.lamp(st, "warm", 70, -25, 1.8, .5, 1.2, T.PEACH, .34 * p.warm)
T.box(st, "top", 0, p.tel, 2.2, 4.6, p.th, (214, 214, 252), 1.9 * p.top, hard="right", falloff=.55); T.box(st, "side", -82, 8, 2.2, .55, 2.8, T.LAVENDER, 2.4 * p.side, hard="left", falloff=.6)
T.box(st, "wide", -42, 22, 2.4, 1.6, 1.8, (226, 214, 246), .9 * p.wide_, hard="left", falloff=.95); T.box(st, "low", 10, -48, 2.2, 3.5, .6, T.INDIGO, 1.5 * p.low, hard="left", falloff=.9)
T.box(st, "under", 0, -84, 2.2, 3.6, .8, (150, 152, 246), 1.3 * p.under, hard="left", falloff=.9)
# ---- finishes
def cu(name, rough=.16):
    """Copper, new and wiped; where the torch was it goes brown and rose. The heat is written into the mesh."""
    h = T.Hand(name, metal=1.0); heat = h.node("Attribute", {"attribute_name": "heat"}, out=2); sm = h.smudge(1.4); sc = h.scratches(1.3); n = h.noise(2.6, 7, .62, .5); q = h.range(h.math("MULTIPLY", heat, h.range(n, .30, .70, .45, 1.35)), .10, .95, 0, 1); spot = h.range(h.noise(21, 5, .7), .62, .76, 0, .35)
    col = h.mix(h.math("MAXIMUM", q, h.math("MULTIPLY", spot, .6)), h.mix(sm, (.92, .47, .31), (.86, .41, .26)), h.mix(h.range(n, .4, .65, 0, 1), (.33, .10, .085), (.24, .085, .10)))
    return h.set(color=col, rough=h.math("ADD", h.math("ADD", h.range(sm, 0, 1, rough, rough + .10), h.math("MULTIPLY", sc, .10)), h.math("MULTIPLY", q, .17))).m
copper = cu("copper"); brass = T.brass("brass", age=.12, rough=.15, bevel=.012); cast = T.brass("cast", age=.22, rough=.24, bevel=.012); steel = T.brushed_steel("lever", "along", (.60, .61, .65), .26, bevel=.004); tin = T.Hand("tin", metal=1.0, color=(.74, .75, .78)); tin.set(rough=tin.range(tin.noise(5, 5, .6), .3, .7, .10, .30), normal=tin.bump(tin.noise(7, 3, .5), .004, .4)); tin = tin.m; ink = T.ink()
def sweep(P, r, mat, heat=None, seg=192, name="pipe"):
    """A round thing along a path in the x-z plane. P: (n, 2) of x, z; r: its radius at each point; heat: 0 to 1 at each point."""
    P = np.asarray(P, float); d = np.gradient(P, axis=0); d /= np.maximum(np.hypot(*d.T), 1e-9)[:, None]; r = np.broadcast_to(r, len(P)); t = np.arange(seg) / seg * math.tau; c, s = np.cos(t), np.sin(t); n = np.stack([-d[:, 1], d[:, 0]], 1)
    V = np.stack([P[:, 0, None] + n[:, 0, None] * r[:, None] * c, r[:, None] * s, P[:, 1, None] + n[:, 1, None] * r[:, None] * c], -1).reshape(-1, 3); i = np.arange(seg); k = (i + 1) % seg; F = [(a * seg + x, (a + 1) * seg + x, (a + 1) * seg + y, a * seg + y) for a in range(len(P) - 1) for x, y in zip(i, k)]
    o = T.mesh(V, F, mat, name, sharp=50); o.data.attributes.new("heat", "FLOAT", "POINT").data.foreach_set("value", np.repeat(np.zeros(len(P)) if heat is None else heat, seg).astype(np.float32)); return o
R, SK, ro, rp = .74, .50, .575, .50; E = R + SK; X = E      # the elbow's bend, its sockets, fitting and pipe
def lip(L, r, e=.022):      # rounded end of a socket: (distance from the end, radius)
    t = np.linspace(0, math.pi / 2, 6); return e * (1 - np.sin(t)), r - e + e * np.cos(t)
a = np.linspace(0, math.pi / 2, 40); path = [(0, z) for z in np.linspace(-E, -R, 18)[:-1]] + [(R - R * math.cos(q), -R + R * math.sin(q)) for q in a] + [(x, 0) for x in np.linspace(R, E, 18)[1:]]; path = np.array(path); L = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))]); D = np.minimum(L, L[-1] - L)      # distance from the nearer end
re = ro - .030 * T.np.clip((D - SK * .80) / .42, 0, 1) ** 2 * (3 - 2 * np.clip((D - SK * .80) / .42, 0, 1)); ee = .024; re = re - ee * (1 - np.sqrt(np.clip(1 - (1 - np.clip(D / ee, 0, 1)) ** 2, 0, 1)))
extra = np.array([.003, .007, .012, .018]); path = np.concatenate([[(0, -E)], [(0, -E + q) for q in extra], path[1:-1], [(E - q, 0) for q in extra[::-1]], [(E, 0)]]); f = lambda d: ro - ee * (1 - math.sqrt(max(0, 1 - (1 - min(1, d / ee)) ** 2))); re = np.concatenate([[f(0)], [f(q) for q in extra], re[1:-1], [f(q) for q in extra[::-1]], [f(0)]]); D = np.concatenate([[0], extra, D[1:-1], extra[::-1], [0]])
sweep(path, re, copper, np.clip(1 - D / .62, 0, 1) ** .8 * .8, name="elbow")
heat = lambda d: np.clip(1 - np.abs(d) / .75, 0, 1) ** 1.3      # d: distance from a joint
xs = np.linspace(E - .1, p.vx + 4, 260); V0 = p.vx - 1.12; sweep([(x, 0) for x in xs], rp, copper, np.maximum(heat(xs - E), heat(xs - V0) * .8)); zs = np.linspace(-E + .1, -9, 220); sweep([(0, z) for z in zs], rp, copper, heat(zs + E))
def solder(M, r0=ro, seed=1, sag=0.0, k=1.0):
    """A fillet of tin around the joint: never the same width twice, a little run at the bottom."""
    g = np.random.default_rng(seed); n = 256; t = np.arange(n) / n * math.tau; w = sum(g.uniform(.3, 1) / q * np.sin(q * t + g.uniform(0, 6)) for q in (1, 2, 3, 5, 7, 11)); w = (w - w.min()) / np.ptp(w); Lw = (.055 + .060 * w ** 1.6) * k; V = []; m = 12
    for i in range(m + 1):
        s = i / m; r = rp + (r0 - rp - .004) * (1 - s) ** 1.9 + .010 * np.sin(math.pi * min(1, s * 1.05)) * (.5 + w) - (.003 if i == m else 0); V.append(np.column_stack([r * np.cos(t), r * np.sin(t), -.010 + (Lw + .010) * s]))
    F = [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(m) for i in range(n)]; o = T.mesh(np.concatenate(V), F, tin, "solder", sharp=0); o.matrix_world = M; return o
ax = Matrix.Rotation(math.pi / 2, 4, "Y"); solder(Matrix.Translation((E, 0, 0)) @ ax, seed=3); solder(Matrix.Translation((0, 0, -E)) @ Matrix.Rotation(math.pi, 4, "X"), seed=8)
# ---- the valve
def prism(n, rf, L, x, mat, e=.05, name="hex"):
    """A hexagon as from a bar, its corners turned off at both ends."""
    R_ = rf / math.cos(math.pi / n); o = T.mesh([(sx * L / 2, R_ * math.cos(q), R_ * math.sin(q)) for sx in (-1, 1) for q in [math.tau * (i + .5) / n for i in range(n)]], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], mat, name, smooth=False)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); q = T.lathe([(0, -L / 2 - .001), (rf * 1.0, -L / 2 - .001), (R_ * 1.02, -L / 2 + e * 1.3), (R_ * 1.02, L / 2 - e * 1.3), (rf * 1.0, L / 2 + .001), (0, L / 2 + .001)], mat, bevel=0, seg=192); q.data.transform(ax)
    m = o.modifiers.new("i", "BOOLEAN"); m.operation = "INTERSECT"; m.solver = "EXACT"; m.object = q; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(q); T.dress(o, sharp=20); b = o.modifiers.new("b", "BEVEL"); b.width = .012; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = math.radians(20); w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = True; o.data.transform(Matrix.Translation((x, 0, 0))); return o
turn = Matrix.Rotation(math.radians(p.turn), 4, "X"); parts = []
def on(o, M=Matrix()): o.matrix_world = Matrix.Translation((p.vx, 0, 0)) @ turn @ M @ o.matrix_world; return o
hexa = [on(prism(6, .665, .46, s * .86, brass)) for s in (-1, 1)]
ring = [on(T.lathe([(.45, -1.12 if s < 0 else 1.06), (.60, -1.12 if s < 0 else 1.06), (.60, -1.06 if s < 0 else 1.12), (.45, -1.06 if s < 0 else 1.12)], brass, bevel=.012, closed=True), ax) for s in (-1, 1)]
solder(Matrix.Translation((p.vx - 1.115, 0, 0)) @ ax @ Matrix.Rotation(math.pi, 4, "X"), r0=.585, seed=21)
on(T.lathe([(0, -.66), (.60, -.66), (.60, -.60), (.735, -.50, .06), (.775, -.30, .10), (.79, 0, .3), (.775, .30, .10), (.735, .50, .06), (.60, .60), (.60, .66), (0, .66)], cast, bevel=.03, seg=256, name="body"), ax)
on(T.lathe([(0, .55), (.40, .55), (.40, .86, .04), (.33, .92, .02), (.33, .96), (0, .96)], cast, bevel=.02, name="boss"))
nut = prism(6, .27, .16, 0, brass, .03, "gland"); nut.data.transform(Matrix.Rotation(-math.pi / 2, 4, "Y")); on(nut, Matrix.Translation((0, 0, 1.04)))
on(T.lathe([(0, 1.0), (.15, 1.0), (.15, 1.30), (0, 1.30)], brass, bevel=.015, name="stem"))
zl, LL, wl, th = 1.17, 2.55, .46, .085      # the lever: under side, length to the left of the stem, width, thickness
if p.lever:
    lev = S.rounded_slab(LL + .30, wl, th, r=.20, bevel=.014, seg=20, mat=steel, name="lever", loc=(0, 0, 0)); word = T.words("WATER HEATER", "inter-600", cap=.170, depth=.014, chamfer=.004, track=.030, align="center", mat=ink); T.shift(word, -.11, -.0875, th / 2)
    eye = T.lathe([(0, -.2), (.078, -.2), (.078, .2), (0, .2)], steel, bevel=0, seg=64); eye.data.transform(Matrix.Translation((-LL / 2 + .06, 0, 0))); T.cut(lev, [word, eye]); on(lev, Matrix.Translation((-LL / 2 + .15, 0, zl + th / 2)))
    n2 = prism(6, .185, .12, 0, steel, .025, "nut"); n2.data.transform(Matrix.Rotation(-math.pi / 2, 4, "Y")); on(n2, Matrix.Translation((0, 0, zl + th + .06)) @ Matrix.Rotation(.3, 4, "Z")); on(T.lathe([(0, zl), (.095, zl), (.095, zl + th + .20), (0, zl + th + .20)], brass, bevel=.015))
# ---- water
wm = T.Hand("water", color=(1, 1, 1), rough=0.0, ior=1.333, glass=1.0).m
dx = E + .045; top = -ro + .035
if p.drop:
    q = p.drop; prof = [(0, -.345), (.052, -.336), (.093, -.308), (.121, -.262), (.131, -.212), (.127, -.165), (.114, -.122), (.102, -.086), (.098, -.056), (.106, -.030), (.125, -.012), (.150, .002), (.150, .06), (0, .06)]
    P = np.array(prof); u = np.linspace(0, 1, 70); tt = np.linspace(0, 1, len(P)); from_ = lambda c: np.interp(u, tt, c); k = np.ones(7) / 7; sm = lambda v: np.concatenate([[v[0]], np.convolve(np.pad(v, 3, "edge"), k, "valid")[1:-1], [v[-1]]]); rr, zz = sm(from_(P[:, 0])), sm(from_(P[:, 1])); rr[0] = rr[-1] = 0
    d = T.lathe(list(zip(rr * q, zz * q)), wm, bevel=0, seg=128, name="drop"); T.bend(d, lambda a: np.column_stack([a[:, 0], a[:, 1], a[:, 2] + np.clip(1 + a[:, 2] / (.10 * q), 0, 1) * (.53 - np.sqrt(.53 ** 2 - np.clip(a[:, 1], -.4, .4) ** 2))])); T.dress(d); d.location = (dx, 0, top)
    c = Vector((dx, 0, top - .25)); H = T.Hand("ember"); u = H.math("SUBTRACT", H.node("SeparateXYZ", Vector=H.at(space="UV")), .5); v = H.math("SUBTRACT", H.node("SeparateXYZ", out=1, Vector=H.at(space="UV")), .5); rr = H.math("SQRT", H.math("ADD", H.math("MULTIPLY", u, u), H.math("MULTIPLY", v, v)))
    H.l.new(H.node("Emission", Color=S.rgb((244, 152, 108)), Strength=H.math("MULTIPLY", H.math("POWER", H.range(rr, .0, .5, 1, 0), 1.5), 3.2 * p.dk)), H.out.inputs[0]); em = S.plane(p.ds, p.ds, H.m, name="ember"); em.location = c + T._dir(p.az + 180 + p.da, -p.el + p.de) * .80; em.rotation_euler = (c - em.location).to_track_quat("Z", "Y").to_euler()      # only the water sees it: turned over in the drop, as in every lens
    for a in ("camera", "diffuse", "glossy", "shadow"): setattr(em, "visible_" + a, False)
g = np.random.default_rng(5)
for x, a_, r in [(E + .50, 188, .040), (E + .62, 196, .022), (E - .20, 200, .030), (E + .30, 215, .018), (E - .32, 176, .020), (E + .86, 184, .028)]:      # beads that the pipe sweats, near the leak
    r *= 1.4; rr = ro if x < E else rp; t = math.radians(a_); n = Vector((0, math.sin(t) * -1 if False else -math.sin(math.radians(a_ - 180)), math.cos(t))); o = T.lathe([(0, -r * .6), (r * .75, -r * .5), (r, 0), (r * .80, r * .55), (0, r * .85)], wm, bevel=r * .5, seg=40); o.matrix_world = Matrix.Translation(Vector((x, 0, 0)) + n * rr) @ n.to_track_quat("Z", "Y").to_matrix().to_4x4()
T.cam(j.kind, Vector((p.gx, p.gy, p.gz)) if j.near else (p.tx, 0, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=Vector((p.ox, p.oy, p.oz)) if j.near else (E, -.35, -.2), blur=p.blur, roll=p.roll)
print("drop", T.where((dx, 0, top - .25)), "elbow", T.where((.2, 0, -.2)), "valve", T.where((p.vx, 0, 0)))
T.finish(j.path, st)
