"""A ship's bell in bronze, still swinging over dark water; its sound stands on the water in rings.
run.sh scenes/still_case-product-launch.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("case-product-launch", h=2.76, el=8, lens=85, ax=.645, ay=.875, blur=7, key=1, kaz=-70, kel=30, panel=1, back=1, warm=1, strip=1, saz=-84, sw=.34, front=1, ior=1.8, swing=-10, lean=-3, gap=.22, up=.08, word=-3, amp=.55, wave=.155, rough=.17, age=.5, cap=.198, zt=.985, bg=1, cord=.26, dusk=1, faz=-14, fw=2.2)
if j.kind == "tall": vars(j.p).update(dict(h=3.12, ax=.58, ay=.885) | j.given)
def ease(path, a, b):
    """The tall picture's upper fifth goes back to the page's ground, as if the light ended there."""
    from PIL import Image
    if not st.tall or st.crop: return
    im = np.asarray(Image.open(path).convert("RGB")).astype(float); y = (np.arange(len(im)) + .5) / len(im); t = np.clip((y - a) / (b - a), 0, 1); t = (t * t * (3 - 2 * t))[:, None, None]; g = np.array(T.GROUND[st.name]); Image.fromarray(np.uint8(np.clip(g + (im - g) * t + np.random.default_rng(1).uniform(-.5, .5, im.shape) + .5, 0, 255))).save(path)
def backdrop(st, cx, cy, rx, ry, peak, k=1.0, far=60):
    """The studio's far wall: a breath of indigo behind the object, the page's ground everywhere else. Seen by the camera only."""
    for o in bpy.data.objects:
        if o.name.split(".")[0] in ("panel", "strip", "front", "dusk"): o.visible_camera = False
    h = T.Hand("backdrop"); w = h.at(space="Window"); x, y = h.node("SeparateXYZ", Vector=w), h.node("SeparateXYZ", out=1, Vector=w); sq = lambda v, c, r: h.math("POWER", h.math("ABSOLUTE", h.math("DIVIDE", h.math("SUBTRACT", v, c), r)), 2.0)
    g = h.math("EXPONENT", h.math("MULTIPLY", h.math("ADD", sq(x, cx, rx), sq(y, 1 - cy, ry)), -1.0)); left = h.range(x, .05, .42, 0, 1) if not st.tall else h.range(y, .98, .72, 0, 1) if 0 else h.range(y, .72, .98, 1, 0)
    col = h.mix(h.math("MULTIPLY", g, h.math("MULTIPLY", left, k)), st.ground, T.unfilm(peak)); h.l.new(h.node("Emission", Color=col, Strength=1.0), h.out.inputs[0]); c = bpy.context.scene.camera; m = c.matrix_world; q = lambda x, y: m @ Vector((x * far, y * far, -far)); o = T.mesh([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], [(0, 1, 2, 3)], h.m, "backdrop", smooth=False)
    for v in ("diffuse", "glossy", "transmission", "shadow", "volume_scatter"): setattr(o, "visible_" + v, False)
    c.data.clip_end = 1000; return o
p = j.p
st = T.night(j.w, j.h, j.spp, size=3.0, at=(0, 0, 1.0), key=p.key, back=p.back, warm=p.warm, surface=False, crop=j.crop)
# ---- the bell: one smooth curve, with the founder's beads on it
def curve(pts, n=14):
    P = np.array(pts, float); E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); u = np.linspace(0, 1, n, endpoint=False)[:, None]
    return np.concatenate([.5 * (2 * E[i] + (E[i + 1] - E[i - 1]) * u + (2 * E[i - 1] - 5 * E[i] + 4 * E[i + 1] - E[i + 2]) * u ** 2 + (3 * E[i] - E[i - 1] - 3 * E[i + 1] + E[i + 2]) * u ** 3) for i in range(1, len(P) - 1)] + [P[-1:]])
OUTER = curve([(1.040, .035), (1.022, .105), (.955, .225), (.872, .375), (.800, .56), (.752, .76), (.722, .98), (.700, 1.20), (.676, 1.37), (.622, 1.50), (.515, 1.585), (.36, 1.625), (.18, 1.64), (.0, 1.645)])
def bead(c, z0, r, flat=0):
    """Replaces a short stretch of the curve by a half round, standing proud."""
    i = np.searchsorted(c[:, 1], [z0 - r, z0 + r]); a, b = c[i[0]], c[i[1]]; d = (b - a) / np.hypot(*(b - a)); n = np.array((d[1], -d[0])); m = (a + b) / 2; R = np.hypot(*(b - a)) / 2
    return np.concatenate([c[:i[0] + 1], [m + R * (-math.cos(t) * d + .8 * math.sin(t) * n) for t in np.linspace(0, math.pi, 14)[1:-1]], c[i[1]:]])
c = OUTER
for z0, r in ((.262, .013), (.300, .026), (.338, .013), (.800, .013), (.834, .022), (.868, .013), (1.262, .013), (1.296, .022), (1.330, .013)): c = bead(c, z0, r)
INNER = curve([(.0, 1.56), (.34, 1.545), (.50, 1.49), (.585, 1.38), (.62, 1.2), (.655, .95), (.70, .70), (.775, .45), (.87, .24), (.945, .10), (.985, .030)])
prof = np.concatenate([[(.985, .030), (1.0, .010), (1.022, .010)], c, INNER])
def turned(P, mat, name, seg=256):
    """A turned body whose normals run smoothly along the curve and break only at real corners; it can be cut like a lathe()."""
    P = np.array(P); keep = np.r_[True, np.hypot(*np.diff(P, axis=0).T) > 1e-6]; P = P[keep]; d = np.diff(P, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.stack([d[:, 1], -d[:, 0]], 1); segs = []
    for i in range(len(d)):
        n0 = n[i] + n[i - 1] if i and n[i] @ n[i - 1] > .90 else n[i]; n1 = n[i] + n[i + 1] if i + 1 < len(d) and n[i] @ n[i + 1] > .90 else n[i]; segs.append((P[i], P[i + 1], n0 / np.hypot(*n0), n1 / np.hypot(*n1)))
    a = np.arange(seg) / seg * 2 * math.pi; V, row = [], []
    for m, (r, z) in enumerate(P):
        if m == len(P) - 1 and np.hypot(*(P[m] - P[0])) < 1e-6: row.append(row[0])
        elif r < 1e-6: row.append([len(V)] * seg); V.append((0, 0, z))
        else: row.append(list(range(len(V), len(V) + seg))); V += list(zip(r * np.cos(a), r * np.sin(a), [z] * seg))
    F = []
    for A, B in zip(row, row[1:]):
        for i in range(seg):
            k = (i + 1) % seg; q = [A[i], A[k], B[k], B[i]]; q = [x for m, x in enumerate(q) if x not in q[:m]]
            if len(q) > 2: F.append(q)
    o = T.mesh(V, F, mat, name, sharp=0); T.PROFILES[o.name] = (segs, 0.0); return T.renormal(o)
def bronze(name="bronze", rough=.17, age=.5):
    h = T.Hand(name, metal=1.0); sm = h.smudge(1.2); x = h.node("SeparateXYZ", Vector=h.at()); z = h.node("SeparateXYZ", out=2, Vector=h.at()); rings = h.noise(1.0, 3, .65, 0, h.node("CombineXYZ", X=h.math("MULTIPLY", x, .7), Y=.0, Z=h.math("MULTIPLY", z, 150)))
    cre = h.range(h.occlusion(.05), .45, .93, min(1, age * 1.6), 0); veil = h.range(h.noise(1.7, 9, .66, .5), .36, .76, 0, .62 * age); drip = h.range(h.noise(1, 5, .6, .2, h.at((7, 7, .8))), .52, .74, 0, .42 * age)
    col = h.mix(h.range(rings, .3, .7, 0, 1), (.62, .335, .150), (.80, .455, .215)); col = h.mix(h.math("MAXIMUM", veil, drip), col, (.27, .125, .055)); col = h.mix(cre, col, (.030, .017, .011))
    h.set(color=col, tangent=h.node("Tangent", {"direction_type": "RADIAL", "axis": "Z"}), aniso=.55, spin=.25, rough=h.math("ADD", h.math("ADD", h.range(rings, .25, .75, rough * .75, rough * 1.3), h.range(sm, 0, 1, 0, .06)), h.math("ADD", h.math("MULTIPLY", veil, .28), h.math("MULTIPLY", cre, .3))), normal=h.bump(h.math("ADD", rings, h.math("MULTIPLY", h.noise(5, 3, .5), .6)), .0006, .5)); return h.m
metal = bronze(rough=p.rough, age=p.age); bell = turned(prof, metal, "bell")
order = np.argsort(OUTER[:, 1]); radius = lambda z: np.interp(z, OUTER[order, 1], OUTER[order, 0])
w = T.words("Day one", "news-500", cap=p.cap, depth=.028, chamfer=.006, align="center", mat=T.Hand("cut", metal=1.0, color=(.024, .013, .008), rough=.36).m, track=.012)
def wrap(a): z = p.zt + a[:, 1]; r = radius(z); t = math.radians(-90 + p.word) + a[:, 0] / .715; r = r + a[:, 2]; return np.stack([r * np.cos(t), r * np.sin(t), z], 1)
T.bend(w, wrap); count = len(bell.data.polygons); T.cut(bell, w); assert len(bell.data.polygons) != count, "the words are missing"
# the crown: a stepped boss, the eye cast in one with it, and the first links of the chain it hangs from
crown = [T.lathe([(0, 1.60), (.255, 1.60), (.255, 1.665, .012), (.215, 1.690, .02), (.150, 1.705, .03), (.118, 1.745, .03), (.118, 1.785), (0, 1.80)], metal, bevel=.008, seg=160, name="crown")]
eye = turned([(.105 + .040 * math.sin(t), .040 * math.cos(t)) for t in np.linspace(math.pi, -math.pi, 49)], metal, "eye", 128); eye["at"] = 1; EYE = Vector((0, 0, 1.878)); crown.append(eye)
iron = T.brushed_steel("iron", grain="blasted", color=(.20, .20, .235), rough=.34); links = []
for k in range(4):      # oval links, each a quarter turn from the one before; the first goes through the eye
    a, b, rr = .070, .125, .026; q = np.linspace(0, math.tau, 33)[:-1]; pts = [(a * math.cos(t), 0, b * np.sign(math.sin(t)) * abs(math.sin(t)) ** .72) for t in q]; o = T.tube(pts, rr, iron, "link", closed=True, res=8); o["k"] = k; links.append(o)
steel = T.brushed_steel("clapper steel", grain="blasted", color=(.30, .29, .31), rough=.28); peach = T.weave("line", color=(.86, .47, .33), thread=.012, sheen=.5); q = next(n for n in peach.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); peach.node_tree.links.new(q.inputs["Base Color"].links[0].from_socket, q.inputs["Emission Color"]); q.inputs["Emission Strength"].default_value = p.cord
clap = turned([(0, -.135)] + [(.125 * math.sin(t), -.01 - .125 * math.cos(t)) for t in np.linspace(.25, 2.85, 40)] + [(.03, .16), (.026, 1.45), (0, 1.45)], steel, "clapper", 96)
# the clapper's line: a braided peach cord with a knot at its end
line = [T.tube([(0, 0, -.12), (.006, .002, -.19), (-.004, 0, -.27), (0, 0, -.31)], .024, peach, "line")]
r = np.random.default_rng(3)
K = Vector((0, 0, -.215)); knot = []      # a monkey's fist: three bands of three strands around a ball
for u, v, w0 in (((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((0, 1, 0), (0, 0, 1), (1, 0, 0)), ((0, 0, 1), (1, 0, 0), (0, 1, 0))):
    for q in (-1, 0, 1):
        tw = Matrix.Rotation(.5, 3, "Z") @ Matrix.Rotation(.35, 3, "X"); R0 = .051 + .004 * abs(sum(u)) * (u[0] - u[1]); rr = math.sqrt(max(R0 ** 2 - (q * .021) ** 2, 0)); knot.append(T.tube([K + tw @ (Vector(u) * rr * math.cos(a) + Vector(v) * rr * math.sin(a) + Vector(w0) * q * .021) for a in np.linspace(0, 2 * math.pi, 25)[:-1]], .0125, peach, "knot", closed=True, res=5))
pivot = Vector((0, 0, 2.05)); base = Matrix.Translation((0, 0, p.gap)); swing = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(p.lean), 4, "X") @ Matrix.Rotation(math.radians(p.swing), 4, "Y") @ Matrix.Translation(-pivot)
late = Matrix.Translation((0, 0, p.up)) @ Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(p.swing * .25), 4, "Y") @ Matrix.Translation(-pivot)
for o in (bell, crown[0]): o.matrix_world = base @ swing
crown[1].matrix_world = base @ swing @ Matrix.Translation(EYE) @ Matrix.Rotation(math.radians(24), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X")
hang = (base @ swing) @ (EYE + Vector((0, 0, .105)))
for o in links: k = o["k"]; o.matrix_world = Matrix.Translation(hang) @ Matrix.Rotation(math.radians(p.swing * .55), 4, "Y") @ Matrix.Translation((0, 0, .098 + k * .197)) @ Matrix.Rotation(math.radians(24 + 90 * ((k + 1) % 2)), 4, "Z")
for o in [clap] + line + knot: o.matrix_world = base @ late
# ---- the water: rings that run out from under the bell
h = T.Hand("black water", color=(.0012, .0012, .0022), rough=.004, spec=.5, ior=p.ior); T._rim(h, st.ground, None if st.tall else (.03, .42), None if st.tall else (0, .10), (.05, .5))
foot = (base @ late) @ Vector((0, 0, -.30)); R = np.concatenate([np.linspace(.004, 7, 1000), np.geomspace(7.05, 90, 50)]); N = 240; th = np.arange(N) / N * 2 * math.pi
A = .0052 * p.amp * np.exp(-R / 1.7) * (1 - np.exp(-(R / .10) ** 2)) * (R < 7); k = 2 * math.pi / p.wave; zz = A * (np.cos(k * R * (1 - .012 * R)) + .22 * np.cos(k * 2.1 * R + 1)); g = np.random.default_rng(5); wob = sum(np.sin(th * m + g.uniform(0, 6)) * .012 / m for m in (2, 3, 5))
V = np.stack([R[:, None] * (1 + .4 * wob[None]) * np.cos(th) + foot.x, R[:, None] * (1 + .4 * wob[None]) * np.sin(th) + foot.y, np.repeat(zz[:, None], N, 1)], -1).reshape(-1, 3); i = np.arange((len(R) - 1) * N).reshape(-1, N); q = np.stack([i, i + N, np.roll(i, -1, 1) + N, np.roll(i, -1, 1)], -1).reshape(-1, 4)
me = bpy.data.meshes.new("water"); me.from_pydata(V.tolist(), [], q.tolist()); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); water = S._link(me, "water", h.m); st.floor = water
T.lamp(st, "key", p.kaz, p.kel, 2.4, 1.6, 1.8, T.LAVENDER, 1.1 * p.key); T.box(st, "panel", 172, 24, 2.8, 2.8, 1.1, T.LAVENDER, .42 * p.panel, falloff=.95)
T.box(st, "strip", p.saz, 24, 2.6, p.sw, 3.4, T.LAVENDER, 3.4 * p.strip, hard="right", falloff=.92); T.box(st, "front", p.faz, 34, 2.6, p.fw, 1.7, T.LAVENDER, .62 * p.front, falloff=.7); T.lamp(st, "cord", -52, 9, 1.0, .4, .5, T.LAVENDER, 1.2, mirror=False); T.lamp(st, "warm", 74, 10, 1.8, .34, 1.5, T.PEACH, .19 * p.warm); T.box(st, "dusk", 172, 17, 3.0, 3.2, 1.6, T.INDIGO, .34 * p.dusk, hard="left", falloff=.9, floor="only")
T.lamp(st, "back", 150, 18, 2.4, 1.2, 1.6, T.INDIGO, .55 * p.back)
f = base @ swing @ Vector((radius(p.zt + .1) * math.cos(math.radians(-90 + p.word)), radius(p.zt + .1) * math.sin(math.radians(-90 + p.word)), p.zt + .1))
T.cam(j.kind, (0, 0, 0), p.h, az=0, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=f, blur=p.blur)
M = base @ swing
print("lip left", T.where(M @ Vector((-1.04, 0, .03))), "right", T.where(M @ Vector((1.04, 0, .03))), "shoulder", T.where(M @ Vector((0, 0, 1.55))), "word", T.where(f), "foot", T.where(foot))
backdrop(st, .74, .34, .42, .34, (15, 19, 62), p.bg)
T.finish(j.path, st)
ease(j.path, .10, .27)
