"""What the Hollowfield shop sells, each alone on nothing: the vase in its four glazes, the carafe, the open carton. The vase and the light are those of still_ecommerce-vase.py.
run.sh scenes/industry_shop.py [sketch|proof|final] [only=tide,ember,…]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
SC = dict(sketch=(.35, 14), proof=(.6, 24), final=(1.0, 48)); import sys
q0 = next((a for a in sys.argv[1:] if a in SC), "sketch"); sc, SPP = SC[q0]
j = T.job("industry-shop", only="tide,ember,moss,chalk,carafe,carton", el=12, az=-6, lens=85, blur=0, shade=.045, sun_el=24, sun_az=-78, soft=2.0, warm=.30, win=60, sun=.50, waz=-62, wel=20, ww=.42, wh=1.9, cool=1, deep=.72, bh=1.95)
p = j.p; W0, H0 = int(700 * sc), int(1400 * sc)
st = T.morning(W0, H0, SPP, size=3.0, sun=p.sun, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, warm=p.warm, boxes=0, cool=p.cool)
st.floor.visible_glossy = False; st.s.cycles.film_transparent_glass = True
T.box(st, "window", p.waz, p.wel, 2.6, p.ww, p.wh, (246, 246, 255), p.win, hard="left", falloff=.92, at=(0, 0, 1.5))
def frame(w, h, cz, high):
    st.s.render.resolution_x, st.s.render.resolution_y = int(w * sc), int(h * sc); T.cam("tall" if h > w else "wide", (0, 0, cz), high, az=p.az, el=p.el, lens=p.lens, at=(.5, .5), focus=(0, -.6, cz), blur=p.blur)
want = str(p.only).split(","); base = T.OUT + "industry-shop-" ; ext = ("." + q0 if q0 != "final" else "") + ".png"
sm = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1))
# ---- the vase: the page's own outline, thrown on a wheel ----
def bez(a, b, c, d, n): t = np.linspace(0, 1, n)[:, None]; a, b, c, d = map(np.array, (a, b, c, d)); return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
P = np.concatenate([bez((180, 20), (178, 40), (172, 60), (172, 110), 40), bez((172, 110), (172, 150), (250, 180), (252, 250), 90)[1:], bez((252, 250), (254, 330), (244, 410), (222, 470), 100)[1:], bez((222, 470), (214, 492), (200, 500), (184, 502), 24)[1:]])[::-1]
k = 3.0 / 482; r0, z0 = (P[:, 0] - 150) * k, (502 - P[:, 1]) * k; s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(r0), np.diff(z0)))]); u = np.linspace(0, s[-1], 520); ro, zo = np.interp(u, s, r0), np.interp(u, s, z0); ker = np.hanning(15); ker /= ker.sum(); pad = lambda a: np.convolve(np.pad(a, 7, mode="edge"), ker, "valid"); ro, zo = pad(ro), pad(zo)
N = 640; th = np.arange(N) / N * math.tau; g = np.random.default_rng(12)
def around(scale, seed, n=9): q = np.random.default_rng(seed); return sum(q.normal() / (m + 1) ** .75 * np.cos(m * th + q.uniform(0, math.tau)) for m in range(1, n)) * scale
line = .60 + around(.040, 5) + .05 * np.cos(th * 1 + 1.0)
for a, w, d in ((-1.75, .085, .15), (-2.35, .06, .09), (-.75, .07, .11), (.6, .08, .12), (2.2, .07, .1)): line = line - d * np.exp(-((np.angle(np.exp(1j * (th - a)))) / w) ** 2)     # where it ran
Z = zo[:, None]; gz = sm((Z - line[None]) / .022); bead = np.exp(-((Z - line[None] - .035) / .035) ** 2)
rings = .0045 * np.sin(zo * 46 + 1.3 * np.sin(zo * 5)) * np.interp(zo, [0, .1, 2.2, 2.9, 3], [0, 1, .8, .2, 0]); wob = 1 + .004 * np.cos(2 * th + .4) + .003 * np.cos(3 * th + zo[:, None] * 1.1)
nr = np.gradient(zo, u); nz = -np.gradient(ro, u); thick = .016 * gz + .013 * bead * gz; Rr = (ro[:, None] * wob + (rings[:, None] * (1 - .78 * gz)) + thick * nr[:, None]); Zz = Z + thick * nz[:, None] * .6
V = np.stack([Rr * np.cos(th), Rr * np.sin(th), Zz], -1).reshape(-1, 3); M = len(zo); att = gz.reshape(-1); pool = (bead * gz).reshape(-1)
rim = [(ro[-1] - .012, zo[-1] + .022), (ro[-1] - .030, zo[-1] + .024), (ro[-1] - .046, zo[-1] + .006), (ro[-1] - .056, zo[-1] - .08), (ro[-1] - .075, zo[-1] - .5), (ro[-1] + .2, zo[-1] - 1.3)]
for r, z in rim: V = np.concatenate([V, np.stack([r * np.cos(th), r * np.sin(th), np.full(N, z)], 1)]); att = np.concatenate([att, np.ones(N)]); pool = np.concatenate([pool, np.zeros(N)])
nn = M + len(rim); i = (np.arange(nn - 1)[:, None] * N + np.arange(N)).ravel(); jx = (np.arange(nn - 1)[:, None] * N + (np.arange(N) + 1) % N).ravel(); Q = np.stack([i, jx, jx + N, i + N], 1); foot = [tuple(range(N - 1, -1, -1))]
me = bpy.data.meshes.new("vase"); me.from_pydata(V.tolist(), [], Q.tolist() + foot); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.attributes.new("glaze", "FLOAT", "POINT").data.foreach_set("value", att.astype(np.float32)); me.attributes.new("pool", "FLOAT", "POINT").data.foreach_set("value", pool.astype(np.float32))
def glazed(name, C):
    h = T.Hand(name); A = h.node("Attribute", {"attribute_name": "glaze"}, out=2); B = h.node("Attribute", {"attribute_name": "pool"}, out=2)
    z = h.node("SeparateXYZ", out=2, Vector=h.at()); run = h.noise(1.0, 5, .6, .3, h.at((7, 7, 1.1))); mott = h.noise(3.2, 6, .62, .6); fine = h.noise(38, 3, .6)
    teal = h.mix(h.range(run, .32, .70, 0, 1), C[0], C[1]); teal = h.mix(h.range(mott, .50, .74, 0, .55), teal, C[2]); teal = h.mix(h.range(fine, .60, .74, 0, .28), teal, C[3])
    thin = h.math("MAXIMUM", h.range(z, 2.94, 3.01, 0, .9), h.range(z, 1.95, 2.9, 0, .22)); teal = h.mix(thin, teal, C[4]); teal = h.mix(h.math("MULTIPLY", B, .75), teal, C[5])
    speck = h.range(h.node("TexVoronoi", Vector=h.at(), Scale=21), .05, .10, .8, 0); clay = h.mix(h.range(h.noise(5, 6, .6), .3, .7, 0, 1), (.33, .205, .125), (.42, .275, .17)); clay = h.mix(speck, clay, (.12, .06, .035)); clay = h.mix(h.range(h.noise(1.0, 3, .6, 0, h.at((1.5, 1.5, 60))), .45, .72, 0, .28), clay, (.25, .145, .085))
    teal = h.mix(1 - C[6], teal, (0, .004, .006))
    h.set(color=h.mix(A, clay, teal), rough=h.mix(A, (.86,) * 3, (.42,) * 3), spec=.35, coat=h.math("MULTIPLY", A, .8), coat_rough=h.range(h.smudge(1.2), 0, 1, .035, .085), coat_ior=1.55, coat_normal=h.bump(h.noise(3.1, 3, .5), .010, 1.0), normal=h.bump(h.math("ADD", h.noise(170, 4, .7), h.math("MULTIPLY", speck, .5)), .0045, .55))
    return h.m
COLORS = dict(tide=((.009, .080, .086), (.022, .150, .152), (.055, .225, .215), (.010, .060, .075), (.21, .155, .085), (.006, .060, .080), .72),
    ember=((.19, .038, .010), (.34, .080, .020), (.44, .135, .040), (.12, .024, .009), (.30, .16, .08), (.15, .026, .010), .85),
    moss=((.052, .066, .014), (.105, .128, .030), (.17, .19, .060), (.034, .043, .012), (.22, .17, .085), (.032, .044, .012), .80),
    chalk=((.50, .465, .40), (.64, .61, .545), (.70, .675, .62), (.42, .375, .31), (.42, .31, .20), (.46, .425, .37), 1.0))
vase = S._link(me, "vase", glazed("tide", COLORS["tide"]))
frame(700, 1400, 1.51, 3.24)
for g in COLORS:
    if g in want: vase.data.materials[0] = glazed(g, COLORS[g]); T.alone(base + g + ext, st, [vase])
vase.hide_render = True
# ---- the carafe: blown glass, a collar of cork ----
if "carafe" in want:
    out = bez((0, .0), (.40, .0), (.70, .02), (.80, .30), 160).tolist() + bez((.80, .30), (.92, .72), (.72, 1.12), (.37, 1.36), 260).tolist()[1:] + bez((.37, 1.36), (.31, 1.42), (.30, 1.50), (.30, 1.62), 60).tolist()[1:] + [[.30, 2.12]] + bez((.30, 2.12), (.30, 2.20), (.33, 2.24), (.36, 2.27), 30).tolist()[1:]
    o_ = np.array(out); t_ = .042; dn = np.gradient(o_, axis=0); nr_ = np.stack([-dn[:, 1], dn[:, 0]], 1) / np.maximum(np.hypot(dn[:, 0], dn[:, 1]), 1e-9)[:, None]; inn = o_ + nr_ * t_; inn[0] = (0, .10); inn = inn[(inn[:, 0] > .0) | (np.arange(len(inn)) == 0)]
    prof = [tuple(q) for q in o_] + [tuple(q) for q in inn[::-1] if q[1] >= .09]; prof[-1] = (0, prof[-1][1])
    glass = T.lathe(prof, T.clear_glass("carafe", tint=(.80, .90, .96), density=.5), bevel=.004, seg=400, name="carafe"); glass.data.polygons.foreach_set("use_smooth", np.ones(len(glass.data.polygons), bool)); glass.data.normals_split_custom_set([(0, 0, 0)] * len(glass.data.loops))     # one skin, no facets
    ch = T.Hand("cork", rough=.85, spec=.2); ck = ch.range(ch.node("TexVoronoi", Vector=ch.at((1, 1, .6)), Scale=16), .10, .42, 0, 1); ch.set(color=ch.mix(ck, (.20, .10, .045), ch.mix(ch.noise(7, 5, .6), (.44, .27, .14), (.56, .37, .21))), normal=ch.bump(ck, .010, .6))
    cork = T.lathe([(.312, 1.60), (.375, 1.60), (.385, 1.98), (.312, 1.98)], ch.m, bevel=.02, closed=True, name="cork"); st.floor.visible_camera = False
    frame(700, 900, 1.13, 2.50); T.alone(base + "carafe" + ext, st, [glass, cork]); glass.hide_render = cork.hide_render = True
def crush(x, y, seed, f=1.0, n=15):
    """Flat facets between sharp creases, coarse ones and fine ones; 0 to 1."""
    q = np.random.default_rng(seed); o = np.zeros_like(x); wx = .16 * np.sin(y * 2.3 + 1) + .07 * np.sin(x * 5.1 + 2); wy = .16 * np.sin(x * 2.1 + 4) + .07 * np.sin(y * 4.7)
    tot = 0
    for i in range(n): a = q.uniform(0, math.pi); w = f * 1.25 ** (i % 8) * .95; t = ((x + wx) * math.cos(a) + (y + wy) * math.sin(a)) * w + q.uniform(0, 9); amp = q.uniform(.6, 1.2) / w; o += amp * 2 * np.abs(t - np.round(t)); tot += amp
    o /= tot; return (o - o.min()) / np.ptp(o)
def tissue(name, c):
    tm = T.Hand(name, rough=.72, spec=.25, sheen=.15); tl = tm.node("BsdfTranslucent", Color=tuple(min(1, v * 1.05) for v in c)); tm.set(color=tm.mix(tm.range(tm.noise(24, 5, .6), .3, .7, 0, 1), c, tuple(v * .93 for v in c)), normal=tm.bump(tm.noise(95, 4, .65), .002, .5)); m = tm.n.new("ShaderNodeMixShader"); m.inputs[0].default_value = .42; tm.l.new(tm.p.outputs[0], m.inputs[1]); tm.l.new(tl, m.inputs[2]); tm.l.new(m.outputs[0], tm.out.inputs[0]); return tm.m
white = tissue("white tissue", (.72, .71, .75)); peach = tissue("peach tissue", tuple(T.enamel("tmp", (248, 192, 164)).node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value[:3]))
def grid(Pt, mat, name, subs=0):
    ny, nx = Pt.shape[:2]; k = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([k, k + 1, k + nx + 1, k + nx], 1); o = T.mesh(Pt.reshape(-1, 3).tolist(), q.tolist(), mat, name, smooth=True, sharp=24); return o
def ragged(n, seed, a): q = np.random.default_rng(seed); t = np.linspace(0, 1, n); return a * sum(q.normal() / (i + 1) * np.sin(math.tau * (i + 1) * t * .5 + q.uniform(0, 6)) for i in range(9))
card = T.Hand("carton", color=(.62, .61, .64), rough=.8, spec=.2); f1 = card.noise(1.0, 3, .6, 0, card.at((3, 60, 60))); card.set(color=card.mix(card.range(card.noise(2.2, 6, .6), .35, .7, 0, 1), (.60, .595, .63), (.65, .645, .67)), normal=card.bump(card.math("ADD", card.noise(120, 4, .7), card.math("MULTIPLY", f1, .5)), .0016, .5)); card = card.m
kh = T.Hand("kraft", rough=.9, spec=.1); kx = kh.node("SeparateXYZ", Vector=kh.at()); kraft = kh.set(color=kh.mix(kh.range(kh.math("SINE", kh.math("MULTIPLY", kx, 95)), -.3, .3, 0, 1), (.13, .075, .04), (.44, .29, .175))).m
BW, BD, BH, ct = 2.9, 2.3, p.bh, .055; box = Matrix.Translation((0, 0, 0)) @ Matrix.Rotation(math.radians(0), 4, "Z")
def panel(w, hh, mtx, seed=1, wave=.012):
    """A board standing on its lower edge in the plane of mtx: x along, y up, z outwards."""
    o = T.sheet(w, hh, card, thick=ct, wave=wave, edge=kraft, seed=seed, n=30); o.data.transform(Matrix.Translation((0, hh / 2, -ct))); o.matrix_world = box @ mtx; return o
front = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))          # x right, y up, z towards the camera
fm = Matrix.Translation((0, -BD / 2, .02)) @ front; bm_ = Matrix.Translation((0, BD / 2, .02)) @ Matrix.Rotation(math.pi, 4, "Z") @ front; lm = Matrix.Translation((-BW / 2, 0, .02)) @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ front; rm = Matrix.Translation((BW / 2, 0, .02)) @ Matrix.Rotation(math.pi / 2, 4, "Z") @ front
flap = lambda deg: Matrix.Translation((0, BH + .012, 0)) @ Matrix.Rotation(math.radians(deg), 4, "X")
for mm, w, deg, sd in ((fm, BW, 128, 1), (lm, BD - .12, 66, 3), (rm, BD - .12, 70, 4)): panel(w, BH, mm, sd, .003 if sd == 1 else .012); (panel(w - .05, .84, mm @ flap(deg), sd + 10, .03) if sd > 1 else None)
n = 240; x, y = np.meshgrid(np.linspace(-BW / 2 + .07, BW / 2 - .07, n), np.linspace(-BD / 2 + .07, BD / 2 - .07, 190)); cr = crush(x, y, 33, .95); hill = np.exp(-(((x + .55) / 1.0) ** 2 + ((y + .25) / .9) ** 2)); o = grid(np.stack([x + .10 * crush(y, x, 8, 1.3), y - .10 * crush(x, y, 9, 1.3), BH - .30 + .40 * cr + .10 * crush(x, y, 41, 2.6) + .26 * hill], -1), white, "fill"); o.matrix_world = box
if "carton" in want:
    w_ = T.words("Hollowfield", next(f for f in __import__("os").listdir(T.FONTS) if "ital" in f.lower()).rsplit(".", 1)[0], cap=.25, depth=.003, align="center", mat=T.ink()); w_.matrix_world = box @ fm @ Matrix.Translation((0, .84, .008))
    frame(1500, 1150, 1.22, 3.95); w_.visible_shadow = False; T.alone(base + "carton" + ext, st, [o for o in bpy.data.objects if o.type in ("MESH", "CURVE") and not o.hide_render and o is not st.floor and o.visible_camera])
