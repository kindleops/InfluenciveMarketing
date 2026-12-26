"""A steel micrometer lying on its side, closed on a brass coin: the coin's edge reads "One new customer", the scale 20.90 (the page's $209 per customer).
run.sh scenes/still_solution-lower-acquisition-cost.py [wide|tall] [sketch|proof|final] [key=value …]   units: centimeters; the measuring axis runs along x at height ZC"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("solution-lower-acquisition-cost", az=-47, el=37, h=4.2, tx=0, ty=0, tz=.86, ax=.705, ay=.725, lens=85, blur=3.2, roll=-14, fx=.9, fy=-.6, fz=.85, key=.8, pool=.8, back=1, warm=.35, boxes=1, e0=48, ta=-23.5, pel=40, paz=180, dat=0, face=1, top=1.0, slit=1, sb=1, ea=40, ee=4, ek=.8, wa=104, wb=48)
if j.kind == "tall": vars(j.p).update(dict(h=5.8, ax=.485, ay=.71, az=-47, el=38, roll=-3) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=4.0, at=(.8, 0, .7), key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
class K: stripe = 1; swing = 24
_p = p; p = K; exec(open(T.ROOT + "scenes/still_solution-website-redesign_kit.txt").read().split("# ---- finishes")[0]); p = _p
ZC, RC, HC = .86, 1.045, .32
ax = lambda x: Matrix.Translation((x, 0, ZC)) @ Matrix.Rotation(math.pi / 2, 4, "Y")      # a lathe's z becomes the measuring axis
chrome = T.brushed_steel("satin chrome", rough=.24, lines=.7, color=(.60, .60, .64)); mirror = T.polished("chamfer", rough=.10); ground = T.polished("spindle", rough=.085, color=(.60, .61, .66)); black = T.ink(); peach = T.enamel("datum", glow=.25, rough=.5, gloss=.1)
framem = T.brushed_steel("frame", grain="turned", rough=.30, color=(.105, .105, .125), lines=.8, pitch=.8); knurlm = T.brushed_steel("knurl", rough=.2, lines=.4, color=(.52, .52, .57)); carb = T.polished("carbide", rough=.12, color=(.30, .30, .34))
# ---- the frame: a C, thick at the back
def frame():
    def f(x, y):
        o = np.hypot(x - .10, y - .10) - 2.12; i = np.hypot(x - .08, y - .05) - 1.42; c = -(y + .34)
        return np.maximum(np.maximum(o, -i), c)
    a = smin(.30, f, cap((-1.62, .02), (-1.52, .02), .38), cap((1.66, 0), (2.02, 0), .56)); L = outline(a, (-3, -1.2, 3.4, 3.4), .02, .03)
    o = solid(L, [(-.44, .07), (-.37, 0), (.37, 0), (.44, .07)], framem, "frame"); o.data.transform(Matrix.Translation((0, 0, ZC))); T.paint(o, mirror, lambda c, n: (np.abs(n[:, 2]) > .3) & (np.abs(n[:, 2]) < .95)); return o
fr = frame()
def arc(s, r, a, cap_, mat, track=.03, d=.010, font="inter-600", out=True):
    w = T.words(s, font, cap=cap_, depth=d, chamfer=d * .3, align="center", track=track, mat=mat); w = T.on_ring(w, r, a, ZC + .44); w.data.transform(Matrix.Translation((.09, .08, 0))); return w
silver = S.principled("silver", (.82, .82, .86), .45)
T.cut(fr, [arc("THIMBLEWAY", 1.67, p.wa, .17, silver, track=.14)]); mk = arc("0.01 mm", 1.68, p.wb, .145, silver, track=.07, d=.007); T.shift(mk, 0, 0, .003)      # laser marked, not cut: a cut "0–25" read as 26
for x0, r in ((-1.41, .30), (1.42, .34)):      # the bosses that hold anvil and spindle
    b = T.lathe([(0, 0), (r + .05, 0, .02), (r + .05, .10, .03), (0, .10)], mirror if 0 else chrome, bevel=.006, seg=160); b.matrix_world = ax(x0 + (.0 if x0 < 0 else -.05))
# ---- anvil and spindle, carbide faces
an = T.lathe([(0, -.9), (.325, -.9), (.325, -.10), (.0, -.10)], ground, bevel=.006, seg=160); an.matrix_world = ax(-RC)
at_ = T.lathe([(0, -.12), (.318, -.12), (.318, 0, .012), (0, 0)], carb, bevel=.003, seg=160); at_.matrix_world = ax(-RC - .001)
sp = T.lathe([(0, .10), (.325, .10), (.325, 1.6), (0, 1.6)], ground, bevel=.006, seg=160); sp.matrix_world = ax(RC)
s2 = T.lathe([(0, 0), (.318, 0, .012), (.318, .12), (0, .12)], carb, bevel=.003, seg=160); s2.matrix_world = ax(RC + .001)
# ---- the sleeve with its scale; the reading is 20.90
XS, RS = 2.52, .56; READ = 2.09; E0 = math.radians(p.e0)
def on_sleeve(o, r=RS): return T.bend(o, lambda a: (lambda f: np.stack([(r + a[:, 2]) * np.cos(f), (r + a[:, 2]) * np.sin(f), a[:, 0]], 1))(-math.pi / 2 - E0 - a[:, 1] / r))
sl = T.lathe([(0, -.35), (.62, -.35), (.62, -.10, .02), (RS, -.08), (RS, READ + .3), (0, READ + .3)], chrome, bevel=.006, seg=256, name="sleeve")
F = lambda x, y, turn=0: Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z")
it = []
for k in range(0, 21): L = .27 if k % 5 == 0 else .17; it.append((F(k * .1, .030), .017, L))
lo = [(F(k * .1 + .05, -.030 - .15), .017, .15) for k in range(0, 21)]
datum = [(F(READ + .1, 0, 90), .026, READ + .16)]
T.cut(sl, [on_sleeve(T.bars(it + lo, .044, slope=.06, mat=black)), on_sleeve(T.bars(datum, .012, slope=.2, mat=peach if p.dat else black))] + [on_sleeve(T.shift(T.words(str(k), "inter-600", cap=.155, depth=.012, chamfer=.003, align="center", mat=black), k * .1, .345)) for k in range(0, 21, 5)])
sl.matrix_world = ax(XS)
# ---- the thimble: a cone with fifty lines, then the knurl
R0, R1, LC = .585, .80, .46; al = math.atan2(R1 - R0, LC); sl_ = math.hypot(R1 - R0, LC)
th = T.lathe([(0, .02), (R0 - .012, .02), (R0 - .012, 0), (R0, 0), (R1, LC), (R1, LC + .30, .015), (R1 - .05, LC + .34, .01), (R1 - .05, LC + .42, .01), (0, LC + .42)], chrome, bevel=.005, seg=360, name="thimble")
tk = []
for k in range(50):
    f = -math.pi / 2 - E0 - (k - 40) / 50 * tau; rh = Vector((math.cos(f), math.sin(f), 0)); zh = Vector((0, 0, 1)); y = rh * math.sin(al) + zh * math.cos(al); n = rh * math.cos(al) - zh * math.sin(al); x = y.cross(n); o = rh * R0 + y * .012
    tk.append((Matrix(((x.x, y.x, n.x, o.x), (x.y, y.y, n.y, o.y), (x.z, y.z, n.z, o.z), (0, 0, 0, 1))), .015, .24 if k % 5 == 0 else .15))
def on_cone(o, k):
    def g(a): s = a[:, 0]; r = R0 + s * math.sin(al) + a[:, 2] * math.cos(al); f = -math.pi / 2 - E0 - (k - 40) / 50 * tau - a[:, 1] / (R0 + .08); return np.stack([r * np.cos(f), r * np.sin(f), s * math.cos(al) - a[:, 2] * math.sin(al)], 1)
    return T.bend(o, g)
T.cut(th, [T.bars(tk, .012, slope=.2, mat=black)] + [on_cone(T.shift(T.words(str(k), "inter-600", cap=.13, depth=.010, chamfer=.002, align="left", mat=black), .275, -.065), k) for k in range(0, 50, 5)])
th.matrix_world = ax(XS + READ)
def knurl(z0, z1, r, n=54, d=.030, name="knurl"):
    N = n * 10; m = int((z1 - z0) / .0085); t = np.arange(N) / N; zz = np.linspace(z0, z1, m); TT, ZZ = np.meshgrid(t, zz); w = tau * r / n; u = TT * n + ZZ / w; v = TT * n - ZZ / w; g = np.maximum(np.abs(u % 1 - .5), np.abs(v % 1 - .5)) * 2; g = np.clip((g - .45) / .55, 0, 1); e = np.clip(np.minimum(ZZ - z0, z1 - ZZ) / .05, 0, 1); rr = r - d * g * e - .04 * (1 - np.minimum(1, np.minimum(ZZ - z0, z1 - ZZ) / .03)); V = np.stack([rr * np.cos(TT * tau), rr * np.sin(TT * tau), ZZ], -1).reshape(-1, 3)
    i, a = np.meshgrid(np.arange(N), np.arange(m - 1)); k = (i + 1) % N; Fc = np.stack([a * N + i, a * N + k, (a + 1) * N + k, (a + 1) * N + i], -1).reshape(-1, 4).tolist() + [list(range(N))[::-1], list(range((m - 1) * N, m * N))]; return T.mesh(V, Fc, knurlm, name, sharp=25)
kn = knurl(0, 2.3, R1 + .012); kn.matrix_world = ax(XS + READ + LC + .40)
# the lock on the spindle: a small knurled lever
lk = T.lathe([(0, 0), (.17, 0), (.17, .16, .02), (0, .16)], chrome, bevel=.006, seg=96); lk.matrix_world = Matrix.Translation((1.78, .06, ZC + .44)); lv = solid(outline(cap((0, 0), (.50, .26), .15, .075), (-.4, -.4, .8, .6), .01, .014), [(.05, .012), (.062, 0), (.128, 0), (.15, .022)], mirror, "lever"); lv.matrix_world = Matrix.Translation((1.78, .06, ZC + .50)) @ Matrix.Rotation(math.radians(25), 4, "Z")
# ---- the coin
bh = T.Hand("coin brass", metal=1.0); sm = bh.smudge(1.4); bh.set(color=bh.mix(sm, (.86, .58, .33), (.78, .50, .27)), rough=bh.math("ADD", bh.range(sm, 0, 1, .15, .27), bh.math("MULTIPLY", bh.scratches(1.8), .08))); coinm = bh.m; field = T.brushed_steel("coin field", grain="turned", color=(.80, .53, .30), rough=.27, lines=.8, pitch=.8); edgem = T.brushed_steel("coin edge", grain="blasted", color=(.86, .58, .34), rough=.27, lines=.6)
t = HC / 2; coin = T.lathe([(0, -t + .03), (RC - .13, -t + .03), (RC - .12, -t), (RC - .025, -t), (RC, -t + .025), (RC, t - .025), (RC - .025, t), (RC - .115, t), (RC - .14, t - .035), (0, t - .035)], coinm, bevel=.006, seg=360, name="coin")
T.paint(coin, field, lambda c, n: (n[:, 2] > .9) & (np.hypot(c[:, 0], c[:, 1]) < RC - .13)); T.paint(coin, edgem, lambda c, n: np.abs(n[:, 2]) < .2)
A0 = math.radians(p.az + 2 if p.ta > 900 else p.ta)      # the words look at the camera
w = T.words("ONE NEW CUSTOMER", "inter-600", cap=.125, depth=.018, chamfer=.004, align="center", track=.015, mat=black); T.bend(w, lambda a: np.stack([(RC + a[:, 2]) * np.sin(A0 + a[:, 0] / RC), -(RC + a[:, 2]) * np.cos(A0 + a[:, 0] / RC), a[:, 1] - .066], 1)); T.cut(coin, w)
coin.matrix_world = Matrix.Translation((0, 0, ZC))
if p.face:
    q = T.words("$209", "news-500", cap=.44, depth=.05, chamfer=.010, align="center", mat=coinm); T.shift(q, 0, -.20, 0, turn=0); q.matrix_world = Matrix.Translation((0, 0, ZC + t - .035 + .030)) @ Matrix.Rotation(math.radians(p.az + 8), 4, "Z")
    bd = [T.lathe([(0, 0), (.022, 0), (.020, .012), (.012, .019), (0, .022)], coinm, bevel=0, seg=16, name="bead")]; 
    for i in range(72):
        o = bd[0] if i == 0 else bd[0].copy(); bpy.context.collection.objects.link(o) if i else None; o.matrix_world = Matrix.Translation(((RC - .20) * math.cos(i / 72 * tau), (RC - .20) * math.sin(i / 72 * tau), ZC + t - .036))
# ---- light
T.box(st, "panel", p.az + p.paz, p.pel, 2.4, 2.6, 1.6, T.LAVENDER, 1.25 * p.boxes, hard="left", falloff=.95)
T.box(st, "strip", p.az - 20, 78, 2.0, 3.2, .34, T.LAVENDER, 2.4 * p.slit, hard="left", falloff=.8)
T.lamp(st, "warm", p.az + 62, 14, 1.8, .5, .8, T.PEACH, .5 * p.warm)
T.box(st, "scale", 50, 38, 2.0, 1.3, .8, T.LAVENDER, 1.3 * p.sb, hard="left", falloff=.8)
T.box(st, "front", p.az + 20, 14, 1.8, 3.4, .8, T.LAVENDER, .16, hard="left", falloff=.9)
T.lamp(st, "edge", p.az + p.ea, p.ee, 1.0, .42, .30, (244, 230, 238), 3.4 * p.ek, at=(0, 0, ZC), fall=.6)
col = bpy.data.collections.new("coin only"); col.objects.link(coin); st.edge.light_linking.receiver_collection = col
T.cam(j.kind, (p.tx, p.ty, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(p.fx, p.fy, p.fz), blur=p.blur, roll=p.roll)
print("center", T.where((0, 0, ZC)), "scale 0", T.where((XS, -.4, ZC + .4)), "scale 20", T.where((XS + 2, -.4, ZC + .4)), "frame left", min(T.where((.10 + 2.12 * math.cos(a), .10 + 2.12 * math.sin(a), ZC)) for a in np.linspace(0, tau, 80)), "anvil", T.where((-2.0, -.42, ZC + .4)), "thimble", T.where((XS + READ, 0, ZC)))
T.finish(j.path, st)
