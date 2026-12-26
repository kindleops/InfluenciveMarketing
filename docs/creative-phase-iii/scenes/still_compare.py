"""A double-throw knife switch of an old power station, blades upright between two positions. One scene, six pages.
run.sh scenes/still_compare.py [wide|tall] [sketch|proof|final] page=agency-vs-freelancers [key=value …]"""
import math, sys, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
A = sys.argv; page = next((a[5:] for a in A if a.startswith("page=")), "agency-vs-freelancers"); sys.argv = [a for a in A if not a.startswith("page=")]
# words, then the wide camera, then what differs in the tall one. lx: where the object's left end stands; by: where its lowest corner stands (parts of the frame)
PAGES = {
 "agency-vs-freelancers":  (("Agency", "Freelancers"), dict(az=-27, el=12, h=4.08, by=.93, lx=.402), dict(az=-32, el=12, h=4.9, by=1.0, lx=.03)),
 "agency-vs-in-house":     (("Agency", "In-house"), dict(az=34, el=34, h=3.2, by=1.05, warm=.16), dict(az=32, el=28, h=5.0, by=1.03, lx=.07, warm=.16)),
 "fractional-cmo-vs-agency": (("Fractional\nCMO", "Agency"), dict(az=-13, el=7, h=3.35, by=1.03, lens=45, lx=.395), dict(az=-24, el=18, h=5.0, by=1.03, roll=7, lx=.06)),
 "full-service-vs-specialist-agency": (("Full-service", "Specialist"), dict(az=16, el=56, h=3.45, by=1.005, roll=-4), dict(az=14, el=54, h=4.7, by=1.04, roll=-8, lx=.04)),
 "retainer-vs-project":    (("Retainer", "Project"), dict(az=54, el=20, h=2.75, by=1.05, roll=6, pool=.35, warm=.16, blur=6), dict(az=54, el=18, h=4.9, by=1.03, lx=.05, pool=.5, warm=.16, blur=6)),
 "seo-vs-ppc":             (("SEO", "PPC"), dict(az=-30, el=40, h=3.38, by=1.08, roll=12, cap=.23), dict(az=-14, el=20, h=4.9, by=1.03, lx=.05, cap=.23)),
}
WORDS, W, L = PAGES[page]
j = T.job("compare-" + page, **(dict(lens=85, blur=7, roll=0, lx=.405, ly=.0, mix=.45, key=1.0, edge=30, haze=1.0, pool=.8, back=.8, warm=.4, boxes=.6, face=1.0, plate=1.0, glow=5.0, cap=.17, white=.80, kaz=-118, kel=28, strip=2.6, saz=-86, dbg=0) | W))
if j.kind == "tall": vars(j.p).update(dict(lx=.04, by=1.0) | L | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.2, at=(0, 0, .6), key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
if p.kaz != -118 or p.kel != 28: T.lamp(st, "key", p.kaz, p.kel, 2.4, 2.3, 1.5, T.LAVENDER, 2.0 * p.key)

# ---- Materials
CU, BR = (.90, .47, .32), (.86, .55, .19)
glaze = T.porcelain("glaze", color=(p.white * .98, p.white * .97, p.white), glaze_rough=.05, wobble=.012)
blade_m = T.brushed_steel("blade", grain="along", color=CU, rough=.25, lines=.16, pitch=1.7, bevel=.006); jaw_m = T.copper("jaw", rough=.17, heat=.30, bevel=.005); foot_m = T.copper("foot", rough=.24, heat=.45, bevel=.006)
plate_m = T.brushed_steel("plate", grain="along", color=BR, rough=.23, lines=.4, pitch=1.5, bevel=.004); brass = T.brass("brass", age=.25, rough=.15, bevel=.004)
black = T.lacquer("black", (.0045, .0045, .006), .3); ink = T.ink(); hot = S.principled("hot", (0, 0, 0), .5, emission=S.rgb((255, 206, 170)), emission_k=p.glow)

# ---- Helpers
def soft(o, w, seg=3):
    b = o.modifiers.new("b", "BEVEL"); b.width = w; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = math.radians(25); n = o.modifiers.new("n", "WEIGHTED_NORMAL"); n.keep_sharp = False; n.weight = 80; return o
def extr(poly, a, b, mat, axis="x", bevel=.008, name="part", seg=3):
    """A closed outline pushed along an axis. axis x: outline in (y, z); axis y: outline in (x, z)."""
    n = len(poly); f = (lambda q, t: (t, *q)) if axis == "x" else (lambda q, t: (q[0], t, q[1])); o = T.mesh([f(q, a) for q in poly] + [f(q, b) for q in poly], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], mat, name, sharp=0)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return soft(o, bevel, seg) if bevel else o
def put(o, M): o.matrix_world = M @ o.matrix_world; return o
def tr(*v): return Matrix.Translation(v)
def rot(d, ax): return Matrix.Rotation(math.radians(d), 4, ax)
def hexnut(r, h, mat=brass, turn=0, dome=True):
    """A nut with a washer and the domed end of its bolt, standing on z = 0."""
    w = T.lathe([(0, 0), (r * 1.42, 0), (r * 1.42, .016), (0, .016)], mat, bevel=.004, seg=64); n = extr([(r * 1.1 * math.cos(math.radians(60 * i + turn)), r * 1.1 * math.sin(math.radians(60 * i + turn))) for i in range(6)], 0, h, mat, "x", .010); n.matrix_world = tr(0, 0, .016) @ Matrix(((0, 1, 0, 0), (0, 0, 1, 0), (1, 0, 0, 0), (0, 0, 0, 1)))
    b = T.lathe([(0, 0), (r * .56, 0), (r * .56, h + .045), (r * .40, h + .068), (0, h + .075)], mat, bevel=.006, seg=48); return [w, n, b]
def place(objs, M):
    for o in objs: put(o, M)
def ribbon(path, t):
    """An outline of even thickness along a path (y, z)."""
    P = np.array(path, float); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; n = np.stack([-d[:, 1], d[:, 0]], 1) * t / 2; return [tuple(q) for q in P + n] + [tuple(q) for q in (P - n)[::-1]]
def smooth(pts, n=9):
    P = np.array(pts, float); E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); u = np.linspace(0, 1, n, endpoint=False)[:, None]
    return np.concatenate([.5 * (2 * E[i] + (E[i + 1] - E[i - 1]) * u + (2 * E[i - 1] - 5 * E[i] + 4 * E[i + 1] - E[i + 2]) * u ** 2 + (3 * E[i] - E[i - 1] - 3 * E[i + 1] + E[i + 2]) * u ** 3) for i in range(1, len(P))] + [P[-1:]])

# ---- How long the plates are decides how long the base is
def wide(w):
    if chr(10) in w: return max(wide(x) for x in w.split(chr(10))) * .94
    t = T.words(w, "inter-500", cap=p.cap, track=.012, align="center"); v = t["width"]; bpy.data.objects.remove(t); return v
JX, PY, PAD = 1.02, .44, .055; WD = [wide(w) for w in WORDS]; big = max(WD); cap = min(p.cap, p.cap * 1.46 / big); PW = max(.90, big * cap / p.cap + .34); two = any(chr(10) in w for w in WORDS); PH = .50 if two else .40; PX = max(.80, PW / 2 + .06); LX = max(1.56, PX + PW / 2 + .09)
# ---- The base: cast porcelain with a sloping front for the plates, and a raised pad under every contact
Y0, Y1, ZT, SL = -1.34, 1.02, .42, 35
ys = -.90; zs = ZT - math.tan(math.radians(SL)) * (ys + .06 - Y0) + .0
base = extr([(Y0, 0), (Y1, 0), (Y1, ZT), (ys, ZT), (Y0, zs)], -LX, LX, glaze, "x", .055, "base", 8)
under = S.rounded_slab(2 * LX - .10, Y1 - Y0 - .10, .06, r=.05, bevel=.01, mat=black, loc=(0, (Y0 + Y1) / 2, .0))      # the shadow gap it stands on
base.location.z = .035
cobalt = T.lacquer("cobalt", (.020, .018, .16), .3); g0, g1, gw = ys + .13, Y1 - .12, .014      # a fired line around the top
ZT += .035; zs += .035; bx = LX - .12
def line(x, y, l, turn): return (tr(x, y, ZT) @ rot(turn, "Z") @ tr(0, -l / 2, 0), gw, l)
bpy.context.view_layer.update(); T.cut(base, T.bars([line(0, g0, 2 * bx + gw, 90), line(0, g1, 2 * bx + gw, 90)], .006, slope=.2, mat=cobalt)); T.cut(base, T.bars([line(-bx, (g0 + g1) / 2, g1 - g0 - gw * 1.2, 0), line(bx, (g0 + g1) / 2, g1 - g0 - gw * 1.2, 0)], .006, slope=.2, mat=cobalt))
pads = []
for x in (-JX, 0, JX):
    for y in (-PY, PY):
        a = S.rounded_slab(.86 if x else .74, .54, PAD * 2, r=.09, bevel=.030, mat=glaze, loc=(x, y, ZT)); pads.append(a)
Z0 = ZT + PAD
# ---- Jaws: two spring leaves with a slit, a second leaf outside, a foot with two nuts
leaf = smooth([(.150, .02), (.146, .10), (.110, .24), (.066, .42), (.052, .53), (.066, .62), (.118, .70)]); outer = smooth([(.176, .02), (.172, .10), (.137, .24), (.098, .355), (.083, .41)])
rng = np.random.default_rng(3); hot_at = []
for x in (-JX, JX):
    s = 1 if x > 0 else -1
    for y in (-PY, PY):
        put(extr([(-.215, 0), (.215, 0), (.215, .06), (-.215, .06)], -.34, .34, foot_m, "x", .012, "foot"), tr(x, y, Z0))
        for side in (-1, 1):
            for a, b in ((-.250, -.010), (.010, .250)):
                q = rng.normal(0, .0015); l = extr(ribbon([(side * (u + q), z) for u, z in leaf], .024), a, b, jaw_m, "x", .005, "leaf", 2); put(l, tr(x, y, Z0 + .04))
            put(extr(ribbon([(side * u, z) for u, z in outer], .020), -.228, .228, jaw_m, "x", .005, "leaf2", 2), tr(x, y, Z0 + .04))
            nb = T.lathe([(0, 0), (.034, 0), (.034, .012), (.022, .026), (0, .030)], brass, bevel=.004, seg=40)      # the rivet of the two leaves
            for dx in (-.13, .13):
                k = nb.copy(); bpy.context.collection.objects.link(k); k.matrix_world = tr(x + dx, y + side * .186, Z0 + .16) @ rot(-90 * side - side * 14, "X")
            bpy.data.objects.remove(nb)
        place(hexnut(.050, .055, turn=rng.uniform(0, 60)), tr(x + s * .292, y, Z0 + .06) @ tr(0, 0, 0))
        e = S.plane(.46, .15, hot, loc=(x, y, Z0 + .075)); hot_at.append(e)
        g = S.area((x, y, Z0 + .11), (x, y, 5), .44, (255, 206, 170), .35 * p.glow, size_y=.05, name="ember"); g.visible_glossy = False
# ---- Hinge, blades, bar and handle. The blade is built along x, then stood up.
PZ, BT, BW, BL = .42, .074, .35, 1.36
for y in (-PY, PY):
    put(extr([(-.20, 0), (.20, 0), (.20, .06), (-.20, .06)], -.32, .32, foot_m, "x", .012, "foot"), tr(0, y, Z0))
    for side in (-1, 1):
        c = [(-.225, .05), (.225, .05)] + [(.195 * math.cos(t), PZ + .195 * math.sin(t)) for t in np.linspace(0, math.pi, 25)]
        o = extr(c, -.022, .022, jaw_m, "y", .007, "cheek"); put(o, tr(0, y + side * (BT / 2 + .026), Z0))
        place(hexnut(.080, .06, turn=17 if side < 0 else 41), tr(0, y + side * (BT / 2 + .048), Z0 + PZ) @ rot(90 if side < 0 else -90, "X"))
    for dx in (-.270, .270): put(T.screw(.036, brass, "slot", turn=rng.uniform(0, 180)), tr(dx, y, Z0 + .06))
    c = [(-.02, -BW / 2), (BL, -BW / 2), (BL, BW / 2), (-.02, BW / 2)] + [(-.02 - BW / 2 * math.sin(t), BW / 2 * math.cos(t)) for t in np.linspace(.15, math.pi - .15, 18)]
    b = extr(c, -BT / 2, BT / 2, blade_m, "y", .010, "blade"); b.matrix_world = tr(0, y, Z0 + PZ) @ rot(-90, "Y")
ZH = Z0 + PZ + BL - .02
bar = S.rounded_slab(.44, 2 * PY + .50, .22, r=.06, bevel=.030, mat=black, loc=(0, 0, ZH + .02))
for y in (-PY, PY): place(hexnut(.056, .05, turn=y * 40), tr(0, y, ZH + .13))
for y in (-PY, PY): place([T.screw(.050, brass, "slot", turn=25 + 70 * y)], tr(-.22, y, ZH + .02) @ rot(-90, "Y"))
ferr = T.lathe([(0, 0), (.150, 0), (.150, .035), (.115, .05), (.115, .13), (.128, .14), (.128, .165), (.105, .175), (0, .175)], brass, bevel=.007, seg=128); ferr.location = (0, 0, ZH + .13); ferr.scale = (1.2, 1.2, 1)
prof = [(0, 0), (.098, 0), (.100, .03)] + [(.100 + .062 * math.sin(math.pi * min(1, t / 1.12)) ** 1.3 + (.0 if t < .8 else 0), .03 + .80 * t) for t in np.linspace(.04, .93, 22)] + [(.128, .80), (.128, .815), (.150, .83)] + [(.158 * math.cos(t), .93 + .13 * math.sin(t)) for t in np.linspace(-.55, math.pi / 2 - .02, 16)] + [(0, 1.06)]
grip = T.lathe(prof, black, bevel=.006, seg=160, name="grip"); grip.location = (0, 0, ZH + .30); grip.scale = (1.25, 1.25, .88); ZTOP = ZH + .30 + 1.06 * .88

# ---- The plates on the slope, engraved
sl = tr(0, (Y0 + ys) / 2 + .015, (zs + ZT) / 2 - .004) @ rot(math.degrees(math.atan2(ZT - zs, ys - Y0)), "X"); slope = math.degrees(math.atan2(ZT - zs, ys - Y0)); n_plate = sl.to_3x3() @ Vector((0, 0, 1))
feet = []
for s, w in ((-1, WORDS[0]), (1, WORDS[1])):
    pl = S.rounded_slab(PW, PH, .036, r=.035, bevel=.007, mat=plate_m); rows = w.split(chr(10)); cc = cap * (.94 if len(rows) > 1 else 1)
    for i, r in enumerate(rows): T.cut(pl, T.shift(T.words(r, "inter-500", cap=cc, depth=.010, chamfer=.0035, track=.012, align="center", mat=ink), 0, -cc / 2 + ((len(rows) - 1) / 2 - i) * cc * 1.52, .018))
    M = sl @ tr(s * PX, 0, .018); pl.matrix_world = M @ rot(rng.uniform(-.3, .3), "Z")
    for dx in (-1, 1): put(T.screw(.030, brass, "slot", turn=rng.uniform(0, 180)), M @ tr(dx * (PW / 2 - .075), 0, .017))
    feet.append(M @ Vector((0, 0, .018)))
for x in (-LX + .16, LX - .16): put(T.screw(.075, brass, "slot", turn=rng.uniform(0, 180)), tr(x, .84, ZT))

# ---- The camera: placed by the object's left end and its lowest corner
CORN = [(x, y, z) for x in (-LX, LX) for y, z in ((Y0, .035), (Y0, zs), (Y1, .035), (Y1, ZT), (ys, ZT))]; UP = [(x, y, z) for x in (-.18, .18) for y in (-.66, .66) for z in (ZH - .08, ZH + .12)] + [(-.16, 0, ZTOP - .1), (.16, 0, ZTOP - .1)]
foc = feet[0].lerp(feet[1], p.mix); at = [.7, .6]
for _ in range(3):
    if bpy.context.scene.camera: bpy.data.objects.remove(bpy.context.scene.camera)
    c = T.cam(j.kind, (0, -.2, 1.0), p.h, az=p.az, el=p.el, lens=p.lens, at=at, focus=foc, blur=p.blur, roll=p.roll)
    q = np.array([T.where(v) for v in CORN]) / 100; u = np.array([T.where(v) for v in UP]) / 100; at = [at[0] + p.lx - min(q[:, 0].min(), u[:, 0].min()), at[1] + p.by - q[:, 1].max()]
EYE = bpy.context.scene.camera.location
def mirror(at, n): d = (EYE - at).normalized(); r = n * (2 * n.dot(d)) - d; return math.degrees(math.atan2(r.x, -r.y)), math.degrees(math.asin(max(-1, min(1, r.z))))
def only(o, who, how="INCLUDE"):
    c = bpy.data.collections.new("link"); [c.objects.link(x) for x in who]; o.light_linking.receiver_collection = c
    for x in c.collection_objects: x.light_linking.link_state = how
mid = (feet[0] + feet[1]) / 2; lip = Vector((0, ys, ZT))
T.lamp(st, "back", 160 + p.az, 15, 2.6, 2.4, .5, T.INDIGO, .7 * p.back); T.lamp(st, "haze", 176 + p.az, max(9, p.el * .8), 2.8, 2.6, .7, (150, 150, 240), .08 * p.haze, floor="only"); T.box(st, "panel", 168 + p.az, max(26, p.el), 2.6, 2.2, 1.7, T.LAVENDER, 1.5 * p.boxes, hard="left", falloff=.97)
bz, bl = mirror(lip, Vector((0, -math.sin(math.radians(22)), math.cos(math.radians(22))))); T.box(st, "edgebox", bz, bl, 1.4, 1.5, .85, (222, 222, 255), p.edge, hard="left", falloff=.86, at=lip); only(st.edgebox, [base] + pads)      # the long line on the lip of the glaze
az, el = mirror(mid, n_plate.normalized()); T.box(st, "platebox", az, el, 1.25, 2.4, 1.6, (255, 236, 214), 1.15 * p.plate, hard="left", falloff=.80, at=mid)
only(st.platebox, [base, st.floor], "EXCLUDE")
hub = Vector((0, -PY, 1.4)); az, _ = mirror(hub, Vector((0, -1, 0))); T.box(st, "facebox", az + 4, 9, 1.05, .95, .85, T.LAVENDER, 1.5 * p.face, hard="left", falloff=.88)
T.box(st, "strip", p.az + p.saz, 24, 1.7, .22, 1.7, T.LAVENDER, p.strip, hard="left", falloff=.6, at=(0, 0, 2.0))      # the long line on everything upright
print("left", round(min(q[:, 0].min(), u[:, 0].min()) * 100, 1), "right", round(q[:, 0].max() * 100, 1), "low", round(q[:, 1].max() * 100, 1), "top", T.where((0, 0, ZTOP)), "bar", round(u[:8, 1].min() * 100, 1))
print("words", [T.where(sl @ Vector((s * PX + e * (PW / 2 - .15), 0, .04))) for s in (-1, 1) for e in (-1, 1)], "center", T.where((0, 0, 1.2)), "cap", round(cap, 3), "slope", round(slope))
T.finish(j.path, st)
