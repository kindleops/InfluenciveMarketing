"""An engine order telegraph: a brass drum, a white enamel dial with the five orders for a budget, the pointer on Test.
run.sh scenes/still_case-scaling-paid-media.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("case-scaling-paid-media", h=2.4, el=16, lens=85, ax=.80, ay=.71, yaw=-30, roll=0, blur=8, test=150, step=47, key=1, kaz=-106, kel=38, panel=1, paz=176, pel=40, back=1, warm=1, strip=1, saz=-100, front=.25, faz=-60, fel=20, white=.55, kd=1.0, kw=.6, kk=4.2, spread=62, sheen=1, saw=-63, sel=-17, sroll=28, bg=1)
if j.kind == "tall": vars(j.p).update(dict(h=3.4, ax=.60, ay=.66, yaw=-24) | j.given)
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
st = T.night(j.w, j.h, j.spp, size=3.0, at=(0, 0, 0), key=p.key, back=p.back, warm=p.warm, surface=False, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, p.kd, p.kw, p.kw * 1.2, T.LAVENDER, p.kk * p.key, spread=p.spread, at=(-.75, .3, .55)); T.box(st, "panel", p.paz, p.pel, 2.8, 2.4, 1.6, T.LAVENDER, .9 * p.panel, falloff=.95); T.box(st, "strip", p.saz, 26, 2.6, .5, 3.2, T.LAVENDER, 2.4 * p.strip, hard="right", falloff=.92)
T.box(st, "front", p.faz, p.fel, 2.6, 1.4, 1.8, T.LAVENDER, .5 * p.front, falloff=.8); T.lamp(st, "warm", 78, 8, 1.8, .4, 1.3, T.PEACH, .32 * p.warm)
T.box(st, "sheen", p.saw, p.sel, 2.6, .42, 3.4, T.LAVENDER, 5.5 * p.sheen, hard="left", falloff=.95); st.sheen.visible_camera = False; bpy.context.view_layer.update(); st.sheen.rotation_mode = "XYZ"; st.sheen.rotation_euler = (st.sheen.matrix_world.to_3x3() @ Matrix.Rotation(math.radians(p.sroll), 3, "Z")).to_euler()
brass = T.brushed_steel("turned brass", color=(.78, .56, .28), rough=.17, lines=.45, bevel=.004); shine = T.brass("polished brass", age=.12, rough=.10); side = T.brass("drum", age=.22, rough=.15); ink = T.ink(); black = T.ink("iron black", (.006, .006, .008), .4)
enamel = T.porcelain("white enamel", color=(p.white, p.white * .985, p.white * .99), rough=.45, glaze_rough=.07, wobble=.012)
R, RB = 1.24, 1.50; parts = []; own = lambda o: (parts.append(o), o)[1]
# z = 0 is the face; the drum goes back from it. Afterwards the whole instrument is stood up.
dial = own(T.lathe([(0, -.04), (R, -.04), (R, 0), (0, 0)], enamel, bevel=.004, seg=360, name="dial"))
bezel = own(T.lathe([(R - .015, -.03), (RB, -.03), (RB, .055, .02), (RB - .045, .100, .02), (R + .075, .100, .02), (R + .055, .080), (R + .012, .035), (R - .015, .012)], brass, bevel=.006, seg=360, closed=True, name="bezel"))
drum = own(T.lathe([(0, -1.25), (RB, -1.25), (RB, -1.13, .02), (RB - .07, -1.11), (RB - .07, -.16), (RB, -.14, .02), (RB, -.035), (0, -.035)], side, bevel=.012, seg=360, name="drum"))
names = ["Stop", "Test", "Hold", "Half", "Full"]; mid = [p.test - (i - 1) * p.step for i in range(5)]; tools = []
def at(r, deg, z=0): return Matrix.Translation((0, 0, z)) @ Matrix.Rotation(math.radians(deg - 90), 4, "Z") @ Matrix.Translation((0, r, 0))
r0, r1 = .60, 1.135
bars = [(at(r0, mid[0] + p.step * (.5 - i)), .017, r1 - r0) for i in range(6)]      # the lines between the orders
for i in range(5): bars += [(at(r1 - (.075 if k == 2 else .045), mid[i] + p.step * (.5 - (k + 0) / 4)), .0085, .075 if k == 2 else .045) for k in (1, 2, 3)]
tools.append(T.bars(bars, .005, slope=.25, mat=ink))
def arc(ra, rb, a0, a1, n=160):
    a = np.radians(np.linspace(a0, a1, n)); V, F = [], []
    for z in (.004, -.005):
        for r in (ra, rb): V += list(zip(r * np.cos(a), r * np.sin(a), [z] * n))
    for i in range(n - 1): F += [(i, i + 1, n + i + 1, n + i), (2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1), (i, 2 * n + i, 2 * n + i + 1, i + 1), (n + i, n + i + 1, 3 * n + i + 1, 3 * n + i)]
    F += [(0, n, 3 * n, 2 * n), (n - 1, 3 * n - 1, 4 * n - 1, 2 * n - 1)]; o = T.mesh(V, F, ink, "arc")
    import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
A0, A1 = mid[4] - p.step / 2, mid[0] + p.step / 2; tools += [arc(r1, r1 + .017, A0, A1), arc(r0 - .012, r0, A0, A1)]
for n, a in zip(names, mid): tools.append(T.on_ring(T.words(n, "inter-600", cap=.165, depth=.006, chamfer=.0015, align="center", mat=ink, track=-.004), .845, a, 0))
low = (A0 + A1) / 2 + 180; w = T.words("TROVELLA", "inter-600", cap=.062, depth=.005, chamfer=.0012, align="center", mat=ink, track=.16)
def under(a): t = math.radians(low) + a[:, 0] / .86; r = .86 - a[:, 1]; return np.stack([r * np.cos(t), r * np.sin(t), a[:, 2]], 1)
tools.append(T.bend(w, under)); T.cut(dial, tools)
hub = own(T.lathe([(0, 0), (.285, 0), (.285, .035, .012), (.245, .060, .01), (.215, .060), (.200, .150, .02), (.150, .185, .03), (0, .195)], brass, bevel=.006, seg=240, name="hub"))
for k in range(6): s = own(T.screw(.020, shine, turn=k * 47, dome=.4)); s.matrix_world = at(.262, k * 60 + 17, .046) @ s.matrix_world
# the pointer: a slim brass hand with a peach head
def plate(pts, z0, z1, mat, name, bevel=.008):
    n = len(pts); V = [(x, y, z) for z in (z0, z1) for x, y in pts]; F = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; o = T.mesh(V, F, mat, name, smooth=False); b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 4; b.limit_method = "ANGLE"; b.angle_limit = math.radians(30); o.data.polygons.foreach_set("use_smooth", np.ones(len(F), bool)); m = o.modifiers.new("n", "WEIGHTED_NORMAL"); m.keep_sharp = False; return o
peach = T.enamel("peach", glow=.05, rough=.42, gloss=.15)
hand = own(plate([(-.052, .10), (.052, .10), (.030, .47), (-.030, .47)], .052, .080, shine, "hand")); hand.matrix_world = at(0, p.test)
tip = own(plate([(-.082, .455), (.082, .455), (.006, .755), (-.006, .755)], .050, .085, peach, "tip")); tip.matrix_world = at(0, p.test)
tail = own(plate([(-.050, -.36), (.050, -.36), (.050, -.12), (-.050, -.12)], .075, .105, shine, "tail")); tail.matrix_world = at(0, p.test)
# the lever turns with the outer ring: a forged arm over the drum and a black handle
ring = own(T.lathe([(RB - .055, -.62), (RB + .035, -.62), (RB + .035, -.40), (RB - .055, -.40)], brass, bevel=.012, seg=360, closed=True, name="ring"))
arm = own(plate([(-.13, RB - .03), (.13, RB - .03), (.075, RB + .16), (.060, RB + .62), (-.060, RB + .62), (-.075, RB + .16)], -.585, -.435, shine, "arm", .025)); arm.matrix_world = at(0, p.test)
wood = T.satin_black("ebony", color=(.006, .005, .006), rough=.26, tooth=.0012); H = T.lathe([(0, 0), (.070, 0), (.078, .025), (.062, .055, .08), (.086, .17, .9), (.112, .35, .5), (.104, .50, .25), (.074, .595, .06), (0, .63)], wood, bevel=.01, seg=96, name="handle"); own(H); H.matrix_world = at(0, p.test) @ Matrix.Translation((0, RB + .56, -.51)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
F2 = own(T.lathe([(0, 0), (.095, 0), (.095, .05, .012), (.070, .07), (0, .07)], shine, bevel=.008, seg=96, name="ferrule")); F2.matrix_world = at(0, p.test) @ Matrix.Translation((0, RB + .52, -.51)) @ Matrix.Rotation(-math.pi / 2, 4, "X")
for k in range(8): s = own(T.screw(.040, shine, turn=k * 71 + 20, dome=.42)); s.matrix_world = at(R + .165, 22.5 + k * 45 + p.test, .100) @ s.matrix_world
col = own(T.lathe([(0, 0), (.62, 0), (.62, .10, .02), (.46, .16), (.40, .30), (.36, .6), (.36, 3), (0, 3)], side, bevel=.02, seg=200, name="column")); col.matrix_world = Matrix.Translation((0, -RB + .10, -.63)) @ Matrix.Rotation(math.pi / 2, 4, "X")
stand = Matrix.Rotation(math.radians(p.yaw), 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "X")
bpy.context.view_layer.update()
for o in parts: o.matrix_world = stand @ o.matrix_world
P = lambda r, a, z=0: stand @ Vector((r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), z))
T.cam(j.kind, (0, 0, 0), p.h, az=0, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=P(.9, p.test), blur=p.blur, roll=p.roll)
print("rim left", T.where(P(RB, 180, .05)), "handle end", T.where(P(RB + 1.18, p.test, -.51)), *[f"{n} {T.where(P(.92, a))}" for n, a in zip(names, mid)])
backdrop(st, .74, .30, .42, .55, (12, 16, 52), p.bg)
T.finish(j.path, st)
ease(j.path, .0, .16)
