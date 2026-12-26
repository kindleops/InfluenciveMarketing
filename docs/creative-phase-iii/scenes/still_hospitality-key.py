"""The key to room 214: a heavy brass tag, a steel key and a green silk tassel on a leather tray, fanned out from one ring.
run.sh scenes/still_hospitality-key.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("hospitality-key", el=40, az=-8, h=2.05, ax=.632, ay=.55, lens=85, blur=8, roll=0, lean=14, key=1, back=.7, warm=.7, pool=1.2, bk=1.5, baz=12, bc=.4, bel=0, bw=1.5, bh=2.4, age=.3, rough=.17, tas=-40, kang=-9, tx0=.42, ty0=-.02, n=620, leath=1, green=1, fx=0, fy=-.15, seed=4, tx=0, ty=0, sk=4, sel=80, saz=0, silk=1.6, tl=1.1, tx_=.5, ty_=-.3, rx0=.24, rx1=.52)
if j.kind == "tall": vars(j.p).update(dict(h=2.85, ax=.41, ay=.60) | j.given)
if j.near: vars(j.p).update(dict(az=38, el=20, h=1.85, ax=.69, ay=.56, gx=.1, ox=-.2, key=.12, pool=.3, tl=.5, green=2) | (dict(h=2.6, ax=.49, ay=.60) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; j.spp = min(j.spp, 30); st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=0, crop=j.crop); r = math.radians; rng = np.random.default_rng(int(p.seed)); I = lambda x, y, z=0: Matrix.Translation((x, y, z)); RZ = lambda a: Matrix.Rotation(r(a), 4, "Z")
def rim(m):      # a finished material becomes the ground: it falls to the page's black at the frame's edges
    h = T.Hand.__new__(T.Hand); h.m = m; h.n = m.node_tree.nodes; h.l = m.node_tree.links; h.p = next(n for n in h.n if n.type == "BSDF_PRINCIPLED"); h.out = next(n for n in h.n if n.type == "OUTPUT_MATERIAL")
    T._rim(h, st.ground, None if st.tall else (p.rx0, p.rx1), None if st.tall else (.0, .13), (.13, .34) if st.tall else None); return m
st.floor.data.materials.clear(); st.floor.data.materials.append(rim(T.leather("tray", color=(.016 * p.leath, .0125 * p.leath, .0145 * p.leath), scale=1.25, rough=.44)))
# ---- the tag
ink = T.ink(); brass = T.brass("tag", age=p.age, rough=p.rough, bevel=.005); steel = T.polished("key steel", color=(.56, .57, .61), rough=.13); R, D, ZT, LIP = .66, 1.02, .165, .022
tag = T.lathe([(0, 0), (R, 0, .02), (R, ZT, .022), (R - .062, ZT, .010), (R - .078, ZT - LIP, .008), (0, ZT - LIP)], brass, bevel=.01, seg=360, stretch=D, name="tag"); Z = ZT - LIP; HX = D / 2 + .30
hole = T.lathe([(0, -.1), (.115, -.1), (.115, .3), (0, .3)], brass, bevel=0, seg=128); hole.matrix_world = I(HX, 0)
def lay(w, up): return T.shift(w, *(up, 0, Z), turn=-90)
T.cut(tag, [hole, lay(T.words("The Vellamy", "news-500", cap=.122, depth=.008, chamfer=.0025, track=.008, align="center", mat=ink), .36), lay(T.words("214", "news-500", cap=.405, depth=.015, chamfer=.005, track=.0, align="center", mat=ink), -.27), lay(T.words("Savannah", "news-500", cap=.100, depth=.007, chamfer=.0022, track=.010, align="center", mat=ink), -.56)])
eye = T.lathe([(.082, .02), (.118, .02), (.118, Z), (.150, Z + .001, .004), (.146, Z + .020, .010), (.100, Z + .022, .012), (.082, Z + .004, .006)], brass, bevel=.004, seg=128, closed=True, name="eyelet")
M = RZ(90 + p.lean); tilt = Matrix.Rotation(r(-2.6), 4, "Y"); base = M @ I(-D / 2 - R, 0) @ tilt @ I(D / 2 + R, 0, .002); tag.matrix_world = base; eye.matrix_world = base @ I(HX, 0)
# ---- the ring they hang on
RR = .33; ringc = base @ Vector((HX + RR, 0, .09)); ax = (M.to_3x3() @ Vector((1, 0, 0))).normalized()
for s in (-.03, .03): k = T.lathe([(RR + .030 * math.cos(a), .030 * math.sin(a)) for a in np.linspace(0, math.tau, 20, endpoint=False)], steel, bevel=0, seg=200, closed=True, name="ring"); k.matrix_world = Matrix.Translation(ringc) @ Matrix.Rotation(r(30), 4, ax) @ I(0, 0, s)
# ---- the key: an oval bow, a turned collar, the shank, the bit
K = Matrix.Translation(ringc + Vector((.20, .02, 0))) @ RZ(p.kang); bow = T.lathe([(.30 + .058 * math.cos(a), .058 * 1.15 * math.sin(a)) for a in np.linspace(0, math.tau, 24, endpoint=False)], steel, bevel=0, seg=200, closed=True, stretch=.20, name="bow"); zb = .07 - ringc.z
bow.matrix_world = K @ I(.40, 0, zb) @ Matrix.Rotation(r(3), 4, "Y")
sh = T.lathe([(0, 0), (.075, 0, .02), (.080, .05, .02), (.125, .07, .02), (.125, .12, .02), (.085, .14, .02), (.085, .17, .01), (.110, .185, .012), (.110, .225, .012), (.074, .245, .02), (.074, 1.75, .02), (.050, 1.80, .02), (.050, 1.95, .015), (0, 1.95)], steel, bevel=.01, seg=160, name="shank"); sh.matrix_world = K @ I(.78, 0, zb + .055) @ Matrix.Rotation(r(90), 4, "Y")
bit = S.rounded_slab(.30, .34, .060, r=.02, bevel=.008, mat=steel, name="bit"); bit.matrix_world = K @ I(.78 + 1.52, -.22, zb + .04)
# ---- the tassel: twisted silk, a bound head, a peach cord around its neck
def silk(name, c, twist=1.0):
    h = T.Hand(name, color=c, rough=.30, spec=.7, sheen=.12, sheen_rough=.35); f = h.noise(1.0, 2, .6, 0, h.at((4, 4, 4))); h.set(color=h.mix(h.range(f, .3, .7, 0, 1), tuple(x * .62 for x in c), tuple(x * 1.25 for x in c))); return h.m
g = p.green; green = silk("silk", (.0040 * g, .044 * g, .026 * g)); peach = T.enamel("peach silk", glow=.06, rough=.5, gloss=.08)
def strands(paths, rad, mat, name, sides=6):
    """Many threads as one mesh. paths: (n, m, 3); rad: a radius, or one per thread."""
    n, m, _ = paths.shape; t = np.gradient(paths, axis=1); t /= np.linalg.norm(t, axis=2, keepdims=True) + 1e-9; up = np.array((0, 0, 1.0)); a = np.cross(t, up); a /= np.linalg.norm(a, axis=2, keepdims=True) + 1e-9; b = np.cross(a, t); q = np.arange(sides) / sides * math.tau; rad = np.broadcast_to(np.asarray(rad, float).reshape(-1, 1, 1, 1), (n, 1, 1, 1))
    P = paths[:, :, None] + rad * (a[:, :, None] * np.cos(q)[None, None, :, None] + b[:, :, None] * np.sin(q)[None, None, :, None]); i = np.arange(n * m * sides).reshape(n, m, sides); k = np.roll(i, -1, 2); F = np.stack([i[:, :-1], k[:, :-1], k[:, 1:], i[:, 1:]], -1).reshape(-1, 4)[:, ::-1]; return T.mesh(P.reshape(-1, 3).tolist(), [], F.tolist() if False else F.tolist(), mat, name) if False else T.mesh(P.reshape(-1, 3).tolist(), F.tolist(), mat, name, sharp=60)
TA = Matrix.Translation((ringc.x + p.tx0, ringc.y + p.ty0, 0)) @ RZ(p.tas); HB, RB = .17, .150      # the head's height over the leather, its radius
n = int(p.n); s = np.linspace(0, 1, 34); L = 1.62; NX = .62       # the neck's place along the tassel
u = np.sqrt(rng.random(n)); ph = rng.uniform(0, math.tau, n); y0, z0 = .088 * u * np.cos(ph), .088 * u * np.sin(ph); fan = y0 / .088; y1 = fan * .235 + rng.normal(0, .016, n); wide = np.sqrt(np.clip(1 - (y1 / .29) ** 2, .05, 1)); z1 = .014 + (z0 / .088 + 1) / 2 * .20 * wide; ln = L * (1 + rng.normal(0, .010, n) - .035 * np.abs(fan))
e = 1 - np.exp(-s * 5.2); swell = np.sin(np.clip(s * 2.2, 0, 1) * math.pi) * .055; x = NX + s[None] * ln[:, None]; w1, w2 = rng.uniform(0, math.tau, (2, n, 1)); fr = rng.uniform(5, 9, (n, 1)); am = rng.uniform(.002, .008, (n, 1)) * s[None]
yy = y0[:, None] * (1 - e) + y1[:, None] * e + (y0 / .088)[:, None] * swell + am * np.sin(fr * s[None] + w1) + .035 * np.sin(s * 2.6)[None]; zz = (HB + z0)[:, None] * (1 - s[None]) ** 2.2 + z1[:, None] * (1 - (1 - s[None]) ** 2.2) + (z0 / .088)[:, None] * swell * .9 + am * .6 * np.sin(fr * 1.3 * s[None] + w2)
skirt = strands(np.stack([x, yy, np.maximum(zz, .012)], -1), rng.uniform(.0115, .0155, n), green, "skirt"); skirt.matrix_world = TA
a = np.arange(120) / 120 * math.tau; t = np.linspace(.04, .985, 30) * math.pi      # the head: threads laid over a wooden ball
hx, hr = NX - .02 - RB * 1.12 - RB * 1.12 * np.cos(t), RB * np.sin(t) ** .8; tw = .5 * t / math.pi; hd = np.stack([np.broadcast_to(hx, (120, 30)), hr * np.cos(a[:, None] + tw), HB + hr * np.sin(a[:, None] + tw)], -1); head = strands(hd, .0085, green, "head"); head.matrix_world = TA
core = T.lathe([(RB * .97 * math.sin(q), -RB * 1.1 * math.cos(q)) for q in np.linspace(0, math.pi, 30)], green, bevel=0, seg=60); core.matrix_world = TA @ I(NX - .02 - RB * 1.12, 0, HB) @ Matrix.Rotation(r(90), 4, "Y")
m = 9; q = np.linspace(0, math.tau * m, m * 40); bind = np.stack([NX - .045 + .125 * q / q[-1], .108 * np.cos(q), HB + .108 * np.sin(q)], -1)[None]; b = strands(bind, .0095, peach, "binding", 8); b.matrix_world = TA
for sgn in (-1, 1): c = np.linspace(0, 1, 40); cord = np.stack([-.10 + c * (NX - .24), sgn * .045 * np.sin(c * math.pi) + .012 * np.cos(c * 60) , HB + .05 * (1 - c) + .012 * np.sin(c * 60)], -1); k = T.tube(cord[::1].tolist(), .024, green, "loop"); k.matrix_world = TA
# ---- light
T.box(st, "panel", 180 + p.az + p.baz, p.el + p.bel, 2.6, p.bw, p.bh, tuple(int(a + (b - a) * p.bc) for a, b in zip(T.LAVENDER, T.CREAM)), p.bk, hard="left", falloff=.95)
if p.sk:      # one long strip above the key: a single clean line down its shank, and nothing else sees it
    T.box(st, "strip", 180 + p.az + p.saz, p.sel, 2.4, 3.2, .26, T.LAVENDER, p.sk, hard="right", falloff=.35); c = st.strip.light_linking.receiver_collection
    for o in (sh, bow, bit): c.objects.link(o)
    [setattr(q.light_linking, "link_state", "EXCLUDE" if q == c.collection_objects[0] else "INCLUDE") for q in c.collection_objects]
if p.tl: T.lamp(st, "tray", 180 + p.az, p.el + 14, 1.9, 1.5, 1.1, T.LAVENDER, p.tl, floor="only", at=(p.tx_, p.ty_, 0), edge=.45, fall=.2)      # the leather around the tag
if j.near:      # from this side the silk would mirror the panel and turn grey: it has a small lamp of its own instead
    c = st.panel.light_linking.receiver_collection; [c.objects.link(o) for o in (skirt, head, core)]; [setattr(q.light_linking, "link_state", "EXCLUDE") for q in c.collection_objects]
    T.lamp(st, "silk", 100, 40, 1.6, .7, .7, (226, 240, 228), p.silk, floor="no", at=(TA @ Vector((NX + L * .4, 0, 0)))); c = st.silk.light_linking.receiver_collection; [c.objects.link(o) for o in (skirt, head, core, b)]; [setattr(q.light_linking, "link_state", "INCLUDE") for q in list(c.collection_objects)[1:]]
T.cam(j.kind, base @ Vector((p.gx, p.gy, Z + p.gz)) if j.near else (p.tx, p.ty, Z), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=base @ Vector((p.ox, p.oy, Z + p.oz)) if j.near else base @ Vector((p.fy, p.fx, Z)), blur=p.blur, roll=p.roll)
print("index tag", T.where(base @ Vector((-D / 2 - R, 0, 0))), T.where(base @ Vector((0, 0, Z))), "hole", T.where(base @ Vector((HX, 0, Z))), "tassel", T.where(TA @ Vector((NX, 0, HB))), T.where(TA @ Vector((NX + L, 0, 0))), "key", T.where(K @ Vector((.8, 0, 0))), T.where(K @ Vector((2.7, 0, 0))))
T.finish(j.path, st)
