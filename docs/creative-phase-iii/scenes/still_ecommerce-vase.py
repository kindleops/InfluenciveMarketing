"""The Tide vase of the Hollowfield shop, just out of its carton: teal glaze over raw clay, peach tissue, the packing slip.
run.sh scenes/still_ecommerce-vase.py [wide|tall] [sketch|proof|final] [key=value …]   The vase is 3 units tall and stands on the origin."""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("ecommerce-vase", h=3.12, el=15, az=-6, ax=.545, ay=.54, tz=1.42, lens=85, blur=7, shade=.09, sun_el=25, sun_az=-85, soft=1.6, warm=.12, sun=1, bx=2.0, by=1.35, bt=-14, bh=1.95, sx=1.52, sy=-.40, st=-14, lean=70, sw=1.32, tis=1, dx=0, ta=-62, boxes=0, deep=.72, win=95, waz=-62, wel=20, ww=.42, wh=1.9, roll=0, cool=1)
if j.kind == "tall": vars(j.p).update(dict(h=4.2, ax=.36, ay=.63, el=19) | j.given)
if j.near: vars(j.p).update(dict(az=34, el=10, h=1.8, ax=.72, ay=.56, gz=2.25, ox=.25, oy=-.45, oz=2.0, sun_az=-60, waz=-22, bx=.35, by=2.9, bt=26) | (dict(el=11, h=2.45, ax=.516, ay=.54, lens=135) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, warm=p.warm, boxes=p.boxes, cool=p.cool, crop=j.crop, blush=.6)
T.far(st) if j.near else None; st.floor.visible_glossy = False          # a dark floor in the glaze: no horizon across the belly
if p.win: T.box(st, 'window', p.waz, p.wel, 2.6, p.ww, p.wh, (246, 246, 255), p.win, hard='left', falloff=.92, at=(0, 0, 1.5))
X = T.TEX + "ecommerce-vase/"; sm = lambda t: (lambda q: q * q * (3 - 2 * q))(np.clip(t, 0, 1))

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
h = T.Hand("tide"); A = h.node("Attribute", {"attribute_name": "glaze"}, out=2); B = h.node("Attribute", {"attribute_name": "pool"}, out=2)
z = h.node("SeparateXYZ", out=2, Vector=h.at()); run = h.noise(1.0, 5, .6, .3, h.at((7, 7, 1.1))); mott = h.noise(3.2, 6, .62, .6); fine = h.noise(38, 3, .6)
teal = h.mix(h.range(run, .32, .70, 0, 1), (.009, .080, .086), (.022, .150, .152)); teal = h.mix(h.range(mott, .50, .74, 0, .55), teal, (.055, .225, .215)); teal = h.mix(h.range(fine, .60, .74, 0, .28), teal, (.010, .060, .075))
thin = h.math("MAXIMUM", h.range(z, 2.94, 3.01, 0, .9), h.range(z, 1.95, 2.9, 0, .22)); teal = h.mix(thin, teal, (.21, .155, .085)); teal = h.mix(h.math("MULTIPLY", B, .75), teal, (.006, .060, .080))
speck = h.range(h.node("TexVoronoi", Vector=h.at(), Scale=21), .05, .10, .8, 0); clay = h.mix(h.range(h.noise(5, 6, .6), .3, .7, 0, 1), (.33, .205, .125), (.42, .275, .17)); clay = h.mix(speck, clay, (.12, .06, .035)); clay = h.mix(h.range(h.noise(1.0, 3, .6, 0, h.at((1.5, 1.5, 60))), .45, .72, 0, .28), clay, (.25, .145, .085))
teal = h.mix(1 - p.deep, teal, (0, .004, .006))
h.set(color=h.mix(A, clay, teal), rough=h.mix(A, (.86,) * 3, (.42,) * 3), spec=.35, coat=h.math("MULTIPLY", A, .8), coat_rough=h.range(h.smudge(1.2), 0, 1, .035, .085), coat_ior=1.55, coat_normal=h.bump(h.noise(3.1, 3, .5), .010, 1.0), normal=h.bump(h.math("ADD", h.noise(170, 4, .7), h.math("MULTIPLY", speck, .5)), .0045, .55))
vase = S._link(me, "vase", h.m)

# ---- crumpled tissue ----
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
# the sheet the vase was wrapped in, let down around its foot
n = 230; t = np.linspace(-1, 1, n); Xg, Yg = np.meshgrid(t, t); Xg = Xg * (1.30 + ragged(n, 3, .05)[:, None]); Yg = Yg * (1.02 + ragged(n, 4, .05)[None, :]); a = math.radians(24); x = Xg * math.cos(a) - Yg * math.sin(a) + .30; y = Xg * math.sin(a) + Yg * math.cos(a) + .24
d = np.hypot(x, y); ang = np.arctan2(y, x); rf = .47; near = np.exp(-np.clip(d - rf, 0, 9) / .17); back = .5 + .5 * np.cos(ang - math.radians(62)); cr = crush(x, y, 21, .9); out = sm((d - rf) / .20)
zt = .006 + out * (.04 + .23 * cr * (.45 + .75 * back)) + near * (d > .40) * (.02 + .34 * back ** 2 * (.6 + .5 * crush(x, y, 5, 1.4)))
zt = np.where(d < .42, .001, zt); edge = np.minimum(1 - np.abs(Xg) / np.abs(Xg).max(), 1 - np.abs(Yg) / np.abs(Yg).max()); zt = zt * (.18 + .82 * sm(edge / .22)); grid(np.stack([x, y, zt], -1), white, "wrap")
vase.location.z = .004
# ---- the carton ----
card = T.Hand("carton", color=(.62, .61, .64), rough=.8, spec=.2); f1 = card.noise(1.0, 3, .6, 0, card.at((3, 60, 60))); card.set(color=card.mix(card.range(card.noise(2.2, 6, .6), .35, .7, 0, 1), (.60, .595, .63), (.65, .645, .67)), normal=card.bump(card.math("ADD", card.noise(120, 4, .7), card.math("MULTIPLY", f1, .5)), .0016, .5)); card = card.m
kh = T.Hand("kraft", rough=.9, spec=.1); kx = kh.node("SeparateXYZ", Vector=kh.at()); kraft = kh.set(color=kh.mix(kh.range(kh.math("SINE", kh.math("MULTIPLY", kx, 95)), -.3, .3, 0, 1), (.13, .075, .04), (.44, .29, .175))).m
BW, BD, BH, ct = 2.9, 2.3, p.bh, .055; box = Matrix.Translation((p.bx, p.by, 0)) @ Matrix.Rotation(math.radians(p.bt), 4, "Z")
def panel(w, hh, mtx, seed=1, wave=.012):
    """A board standing on its lower edge in the plane of mtx: x along, y up, z outwards."""
    o = T.sheet(w, hh, card, thick=ct, wave=wave, edge=kraft, seed=seed, n=30); o.data.transform(Matrix.Translation((0, hh / 2, -ct))); o.matrix_world = box @ mtx; return o
front = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))          # x right, y up, z towards the camera
fm = Matrix.Translation((0, -BD / 2, .02)) @ front; bm_ = Matrix.Translation((0, BD / 2, .02)) @ Matrix.Rotation(math.pi, 4, "Z") @ front; lm = Matrix.Translation((-BW / 2, 0, .02)) @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ front; rm = Matrix.Translation((BW / 2, 0, .02)) @ Matrix.Rotation(math.pi / 2, 4, "Z") @ front
flap = lambda deg: Matrix.Translation((0, BH + .012, 0)) @ Matrix.Rotation(math.radians(deg), 4, "X")
for mm, w, deg, sd in ((fm, BW, 128, 1), (bm_, BW, 38, 2), (lm, BD - .12, 158 if j.near else 66, 3), (rm, BD - .12, 70, 4)): panel(w, BH, mm, sd); (panel(w - .05, 1.12, mm @ flap(deg), sd + 10, .03) if sd > 1 else None)
# tissue in the carton, rising over its near left corner
n = 240; x, y = np.meshgrid(np.linspace(-BW / 2 + .07, BW / 2 - .07, n), np.linspace(-BD / 2 + .07, BD / 2 - .07, 190)); cr = crush(x, y, 33, .95); hill = np.exp(-(((x + .55) / 1.0) ** 2 + ((y + .25) / .9) ** 2)); o = grid(np.stack([x + .10 * crush(y, x, 8, 1.3), y - .10 * crush(x, y, 9, 1.3), BH - .30 + .40 * cr + .10 * crush(x, y, 41, 2.6) + .26 * hill], -1), white, "fill"); o.matrix_world = box
# a corner of the tissue hangs over the front edge
def drape(xc, half, long, seed, inside=.75):
    na, ns = 150, 190; a = np.linspace(-1, 1, na); q = np.linspace(0, 1, ns); A_, Q_ = np.meshgrid(a, q); down = .10 + (long - .10) * np.clip(1 - np.abs(A_ - .12), 0, 1) ** .9; tot = inside + down; s = Q_ * tot - inside       # s: 0 at the edge of the carton, positive outside
    r = .05; y = np.where(s < 0, -s * .93, -np.minimum(s, r) * .9 - .012); z = np.where(s < 0, s * .30, -np.clip(s - r * .6, 0, 9)); fan = 1 - .22 * np.clip(s / long, 0, 1); w1 = crush(A_ * half * 1.4, s, seed, 1.7); w2 = crush(A_ * half, s, seed + 1, 4.5); lift = .016 + .10 * w1 + .030 * w2
    return grid(np.stack([xc + A_ * half * fan + .03 * w1, -BD / 2 - ct * .5 + y - np.where(s > 0, lift, lift * .4), BH + .02 + z + np.where(s > 0, .012, lift)], -1), peach, "drape")
if p.dx: drape(p.dx, .62, .74, 51).matrix_world = box
# ---- the peach tag on the neck: a cord, an eyelet, one word ----
ta = math.radians(p.ta); prf = lambda zz: np.interp(zz, zo, ro); tw, tlg = .37, .62
tag = T.sheet(tw, tlg, T.paper(X + "tag.png", "tag", tooth=.7, scale=2), thick=.010, wave=0, n=60, name="tag"); zt0 = 2.17
def lay(a):
    s_ = tlg / 2 - a[:, 1]; zz = zt0 - s_ * .80; r = np.maximum(prf(zz) + .030, prf(zt0) + .030 + s_ * .54) + .05 * (a[:, 0] / tw * 2) ** 2 * 0 + a[:, 2]; return np.stack([r, a[:, 0], zz], 1)
T.bend(tag, lay); tag.matrix_world = Matrix.Rotation(ta, 4, "Z") @ Matrix.Translation((0, 0, .004)); lk = Matrix.Rotation(math.radians(-7), 4, "X")
cord = T.Hand("cord", color=(.02, .02, .03), rough=.8).m; zc = 2.44; zh = zt0 - .065 * .80 * (tlg / .62); rh = prf(zt0) + .030 + .065 * .54
T.tube([tuple(Matrix.Rotation(ta, 3, "Z") @ Vector(((prf(zc) + .014) * math.cos(q), (prf(zc) + .014) * math.sin(q), zc - .03 * math.cos(q)))) for q in np.linspace(.12, math.tau - .12, 60)], .009, cord, "loop")
for sg in (-1, 1): T.tube([tuple(Matrix.Rotation(ta, 3, "Z") @ Vector(v)) for v in ((( prf(zc) + .014) * math.cos(.12), sg * (prf(zc) + .014) * math.sin(.12), zc - .03), (prf(zc - .1) + .03, sg * .012, zc - .12), (rh + .012, sg * .004, zh + .05), (rh + .016, 0, zh))], .008, cord, "ends")
# ---- the packing slip, leaning on the carton ----
slip = T.sheet(p.sw, p.sw * 1.4, T.paper(X + "slip.png", "slip", tooth=.8), thick=.004, wave=.012, bow=-.035, lift={"tr": .05}, seed=6, n=80); slip.data.transform(Matrix.Translation((0, p.sw * .7, 0))); slip.matrix_world = Matrix.Translation((p.sx, p.sy, .008)) @ Matrix.Rotation(math.radians(p.st), 4, "Z") @ Matrix.Rotation(math.radians(p.lean), 4, "X")
b = slip.data.materials[0].node_tree.nodes['Principled BSDF'].inputs; b['Specular IOR Level'].default_value = .03; b['Sheen Weight'].default_value = 0       # ink has to stay black
T.cam(j.kind, Vector((p.gx, p.gy, p.gz)) if j.near else (0, 0, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=Vector((p.ox, p.oy, p.oz)) if j.near else (.2, -.55, 1.0), blur=p.blur, roll=p.roll)
print("vase", T.where((0, 0, 1.5)), "top", T.where((0, 0, 3.02)), "foot", T.where((0, 0, 0)), "slip", T.where(slip.matrix_world @ Vector((0, p.sw * .7, 0))))
T.finish(j.path, st)
