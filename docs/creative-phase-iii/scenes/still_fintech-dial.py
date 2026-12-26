"""The combination dial of a safe: turned steel in a black ring, set to 21, the index in peach.
run.sh scenes/still_fintech-dial.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("fintech-dial", el=40, az=-18, h=1.56, ax=.94, ay=.625, idx=134, set=21, lens=85, blur=9, key=1, pool=1, back=.85, warm=1, boxes=1, roll=-8, fr=1.05, fa=0, kr=.47, kh=.40, waz=52, wk=.45, wel=11, ww=.42, wh=.9)
if j.kind == "tall": vars(j.p).update(dict(h=2.05, ax=.935, ay=.665, az=-14, idx=130) | j.given)
if j.near: vars(j.p).update(dict(az=20, el=64, h=1.34, ax=.731, ay=.441, idx=170, roll=0, fr=.95) | (dict(h=1.5, ax=.71, ay=.592, idx=132) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "warm", p.waz, p.wel, 1.8, p.ww, p.wh, T.PEACH, p.wk)
turned = T.brushed_steel("turned", bevel=.004); black = T.lacquer("fill", (.004, .004, .005), .3); peach = T.enamel("index", glow=.10, rough=.5, gloss=.1); knurl = T.brushed_steel("knurl", rough=.2, lines=.5); mirror = T.brushed_steel("chamfer", rough=.13, lines=.25)
ringm = T.brushed_steel("ring", color=(.052, .052, .064), rough=.30, lines=.45, bevel=.004); silver = S.principled("silver", (.80, .80, .84), .5)

RI, RO, ZR = 1.205, 1.52, .150            # the ring that stands still
RD, ZD = 1.188, .185                      # the dial that turns
ring = T.lathe([(RI, 0), (RO, 0), (RO, ZR - .040), (RO - .040, ZR), (RI + .018, ZR), (RI, ZR - .018)], ringm, bevel=.004, seg=360, closed=True, name="ring")
T.paint(ring, mirror, lambda c, n: (np.abs(n[:, 2] - .707) < .06) & (np.hypot(c[:, 0], c[:, 1]) > RO - .05))
dial = T.lathe([(0, .02), (RD, .02), (RD, ZD - .022), (RD - .022, ZD), (.735, ZD), (.722, ZD - .022), (.700, ZD - .022), (.690, ZD), (.690, ZD + .012), (.612, ZD + .075), (0, ZD + .075)], turned, bevel=.004, seg=360, name="dial")
A = p.idx
def at(r, deg, z): return Matrix.Translation((0, 0, z)) @ Matrix.Rotation(math.radians(deg - 90), 4, "Z") @ Matrix.Translation((0, r, 0))
items = []
for k in range(100):
    L = .150 if k % 10 == 0 else .112 if k % 5 == 0 else .075; W = .0135 if k % 10 == 0 else .0105 if k % 5 == 0 else .0085
    items.append((at(RD - .034 - L, A - (k - p.set) * 3.6, ZD), W, L))
nums = [T.on_ring(T.words(str(k), "inter-500", cap=.128, depth=.012, chamfer=.004, align="center", mat=black), .845, A - (k - p.set) * 3.6, ZD) for k in range(0, 100, 10)]
T.cut(dial, [T.bars(items, .010, slope=.25, mat=black)] + nums)
a0, a1, b0, b1, d = .030, .015, .345, .018, .007     # the index: a tapered slot, enamelled almost to the brim
wedge = T.mesh([(-a0, b0, -d), (a0, b0, -d), (a1, b1, -d), (-a1, b1, -d), (-a0, b0, .02), (a0, b0, .02), (a1, b1, .02), (-a1, b1, .02)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], peach); wedge.data.transform(at(RI, A, ZR))
W1 = T.on_ring(T.words("TOLVANE", "inter-600", cap=.085, depth=.006, chamfer=.002, track=.16, align="center", mat=silver), RI + .115, A + 24, ZR)
T.cut(ring, [wedge, W1])
def knob(r0, r1, z0, z1, n=48, seg=18, depth=.022):
    """Straight ribs with round valleys, a polished chamfer above, a very shallow dish on top."""
    N = n * seg; th = np.arange(N) / N * 2 * math.pi; ph = (np.arange(N) % seg) / seg; v = np.clip(1 - np.abs(ph - .5) / .32, 0, 1); groove = depth * np.sqrt(np.clip(1 - (1 - v) ** 2, 0, 1))
    prof = [(r0 + .014, z0, 0), (r0 + .014, z0 + .035, 0), (r0 + .004, z0 + .045, 0), (r0, z0 + .050, 0), (r0, z0 + .060, .25), (r0 - .001, z0 + .075, .60), (r0 - .002, z0 + .095, .88), (r0 - .003, z0 + .120, 1), (r1, z1 - .105, 1), (r1, z1 - .082, .85), (r1, z1 - .066, .5), (r1, z1 - .052, 0), (r1, z1 - .040, 0), (r1 - .036, z1, 0), (r1 - .050, z1 + .002, 0), (r1 - .062, z1 - .004, 0), (.10, z1 - .026, 0), (0, z1 - .027, 0)]
    V, F = [], []
    for r, z, g in prof: rr = r - groove * g; V += list(zip(rr * np.cos(th), rr * np.sin(th), [z] * N))
    for a in range(len(prof) - 1):
        for i in range(N): k = (i + 1) % N; F.append((a * N + i, a * N + k, (a + 1) * N + k, (a + 1) * N + i))
    return T.mesh(V, F, knurl, "knob", sharp=28)
knob(p.kr, p.kr - .035, ZD + .07, ZD + .07 + p.kh)
t = math.radians(A + p.fa); foc = Vector((p.fr * math.cos(t), p.fr * math.sin(t), ZD))
T.cam(j.kind, foc if j.near else (0, 0, .12), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
t = math.radians(A); print("index", T.where((1.32 * math.cos(t), 1.32 * math.sin(t), ZR)), "center", T.where((0, 0, .3)))
T.finish(j.path, st)
