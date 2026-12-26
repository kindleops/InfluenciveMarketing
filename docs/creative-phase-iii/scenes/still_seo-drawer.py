"""A library card drawer in oak and brass, thumbed open at one card: the search "roof inspection aurora co", its tab in peach.
run.sh scenes/still_seo-drawer.py [wide|tall] [sketch|proof|final] [key=value …]   units: a card is 1.25 wide"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("seo-drawer", el=29, az=14, h=1.9, ax=.70, ay=.365, lens=80, blur=8, key=1, kaz=-68, kel=30, kd=1.15, os=4, back=1, warm=.7, boxes=.7, dark=.35, up=.40, yc=.8, n=150, roll=0, seed=5, len=4.9)
if j.kind == "tall": vars(j.p).update(dict(h=2.5, ax=.61, ay=.57, az=14, len=3.4) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=2.2, at=(0, 1.0, .5), key=.001, pool=.7, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, p.kd, .8, .6, T.LAVENDER, 1.35 * p.key, at=(0, p.yc - .15, .75)); T.box(st, "gleam", -34, 16, 2.0, .5, 1.1, T.CREAM, 1.6)
A = T.TEX + "seo-drawer/"; rng = np.random.default_rng(int(p.seed)); R = lambda a, ax: Matrix.Rotation(math.radians(a), 4, ax); L = lambda *v: Matrix.Translation(v)
oak = T.oak("oak", dark=p.dark, scale=p.os, varnish=.45); end = T.oak("oak end", dark=min(1, p.dark + .28), scale=4, varnish=.3); brass = T.brass("brass", age=.35, rough=.16, bevel=.004); shade = T.satin_black("inside")
W, LEN, H, t = 1.36, p.len, .80, .085    # inside width, length, height of the sides, wall
def board(w, h, d, m, mat=oak, bevel=.012): o = S.rounded_slab(w, h, d, r=.012, bevel=bevel, seg=3, mat=mat); o.matrix_world = m; return o
FH = .98; FW = W + 2 * t + .06
board(FW, FH, .13, L(0, -.065, FH / 2) @ R(90, "X"), bevel=.02)
for s in (-1, 1): board(LEN, H, t, L(s * (W / 2 + t / 2), LEN / 2 - .02, H / 2) @ R(90, "Z") @ R(90, "X"))
board(W + 2 * t, H, .10, L(0, LEN - .03, H / 2) @ R(90, "X"))
board(W, LEN, .05, L(0, LEN / 2, .03), shade)
for k in range(4):   # dovetails, seen from the side
    z = .13 + k * .20; x = -(W / 2 + t + .0012); w0, w1 = .046, .072
    T.mesh([(x, -.02, z - w0), (x, .095, z - w1), (x, .095, z + w1), (x, -.02, z + w0)], [(0, 1, 2, 3)], end, "tail", smooth=False)
# ---- cards
cols = [(.80, .765, .69), (.77, .73, .65), (.82, .80, .74), (.74, .70, .63), (.62, .54, .42), (.79, .78, .76), (.42, .43, .56)]; stock = [T.paper(None, "stock%d" % i, c, scale=1.6) for i, c in enumerate(cols)]; CW, CH = 1.25, .75; ink = S.principled("ink", (.012, .012, .02), .7)
proto = []
for i in range(10):
    o = T.sheet(CW, CH, stock[(0, 1, 2, 3, 0, 5, 4, 2, 0, 6)[i]], thick=.0085, r=.018, wave=.010, bow=float(rng.uniform(-.014, .014)), lift={"tr": float(rng.uniform(0, .03))} if i % 3 == 0 else {"tl": float(rng.uniform(0, .02))}, seed=i, n=26, name="proto"); o.data.transform(L(0, CH / 2, 0)); o.hide_render = True; proto.append(o)
def stand(o, x, y, z, lean, yaw=0.0, roll=0.0): o.matrix_world = L(x, y, z) @ R(yaw, "Z") @ R(90 - lean, "X") @ R(roll, "Z"); return o   # lean: positive tips the head away
def lean_at(y):
    d = y - p.yc
    return -21 * math.exp(-((d + .10) / .55) ** 2) - 3 if d < 0 else 13 - 6 * math.exp(-d * 1.6)
y = .07; k = 0; guides = {}
while y < LEN - .2:
    if abs(y - p.yc) < .05: y = p.yc + .06
    d = proto[int(rng.choice(10, p=(.13, .13, .13, .13, .13, .12, .05, .08, .08, .02)))]; o = d.copy(); o.hide_render = False; bpy.context.collection.objects.link(o); k += 1
    ln = lean_at(y) + rng.normal(0, .8); squeeze = .55 if y < p.yc else 1; stand(o, rng.normal(0, .012), y * 1.0, .06 + abs(rng.normal(0, .012)) + (.05 if rng.random() < .04 else 0), ln, rng.normal(0, .35), rng.normal(0, .35))
    guides[round(y, 3)] = (o, ln); y += max(.012, rng.normal(.030, .010))
def tabbed(y, x, word, mat, z=.06, lean=None, w=.30, card=True):
    w = {"Lakewood": .36, "Littleton": .34}.get(word, w)
    """A guide card with a cut tab; the word is printed on it."""
    ln = lean_at(y) if lean is None else lean; m = L(0, y, z) @ R(90 - ln, "X")
    if card: c = T.sheet(CW, CH + .012, stock[2], thick=.012, r=.02, wave=.004, seed=int(y * 100), n=20); c.data.transform(L(0, CH / 2, 0)); c.matrix_world = m
    o = T.sheet(w, .125, mat, thick=.012, r=.030, wave=0, n=16); o.data.transform(L(0, CH + .045, 0)); o.matrix_world = m @ L(x, 0, 0)
    q = T.words(word, "inter-text-600", cap=.046, depth=.0006, align="center", mat=ink); q.matrix_world = m @ L(x, CH + .032, .0127 + .0004)
for yy, x, wd in ((p.yc + .62, -.42, "Denver"), (p.yc + 1.15, .05, "Lakewood"), (p.yc + 1.75, .42, "Littleton"), (p.yc - .62, .30, "Hail")): tabbed(yy, x, wd, stock[2])
face = T.paper(bpy.data.images.load(A + "card.png"), "face", scale=1.6); hero = T.sheet(CW, CH, face, thick=.010, r=.018, wave=.008, bow=-.012, lift={"tl": .012}, seed=8, n=70, edge=stock[2]); hero.data.transform(L(0, CH / 2, 0)); hl = 5.0
hero.matrix_world = L(.02, p.yc, .06 + p.up) @ R(1.2, "Y") @ R(90 - hl, "X")
peach = T.enamel("tab", color=(248, 190, 164), rough=.7, gloss=0, glow=.16); hm = hero.matrix_world
o = T.sheet(.34, .15, peach, thick=.012, r=.032, wave=0, n=16); o.data.transform(L(.36, CH + .030, -.002)); o.matrix_world = hm
q = T.words("Aurora", "inter-text-600", cap=.051, depth=.0006, align="center", mat=ink); q.matrix_world = hm @ L(.36, CH + .026, .0108)
# ---- brass on the front
fz = .55; fr = L(0, -.13, fz) @ R(90, "X"); LW, LH = .84, .30
frame = S.rounded_slab(LW + .13, LH + .13, .034, r=.035, bevel=0, mat=brass, name="frame"); [frame.modifiers.remove(m) for m in list(frame.modifiers)]
hole = S.rounded_slab(LW - .02, LH - .02, .2, r=.012, bevel=0, mat=brass); [hole.modifiers.remove(m) for m in list(hole.modifiers)]; T.cut(frame, hole, solver="EXACT"); b = frame.modifiers.new("b", "BEVEL"); b.width = .009; b.segments = 4; b.limit_method = "ANGLE"; b.angle_limit = math.radians(40); frame.modifiers.new("n", "WEIGHTED_NORMAL").keep_sharp = False; frame.matrix_world = fr @ L(0, 0, .017)
lab = T.sheet(LW, LH, T.paper(bpy.data.images.load(A + "label.png"), "label", scale=2), thick=.004, wave=.003, n=30); lab.matrix_world = fr @ L(0, 0, .002)
for s in (-1, 1): sc = T.screw(.026, brass, turn=float(20 + s * 37)); sc.matrix_world = fr @ L(s * (LW / 2 + .032), 0, .034) @ R(20 + s * 37, "Z")
knob = T.lathe([(0, 0), (.095, 0), (.095, .014), (.050, .026), (.042, .06), (.060, .095), (.105, .125), (.112, .150), (.090, .178), (0, .190)], brass, bevel=.012, seg=128); knob.matrix_world = L(0, -.13, .20) @ R(90, "X")
foc = hm @ Vector((0, CH * .7, 0))
T.cam(j.kind, foc, p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
print("cards", k, "card", T.where(foc), "tab", T.where(hm @ Vector((.36, CH, 0))), "label", T.where((0, -.13, fz)))
T.finish(j.path, st)
