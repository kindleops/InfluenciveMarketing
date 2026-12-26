"""A freight dock at dusk: corrugated wall, painted numerals, door 3 open and lit, the dock's display beside it.
run.sh scenes/still_web-app-dock.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont
from lib import sky as S, still as T
j = T.job("web-app-dock", h=5.7, az=38, el=0, lens=58, tx=-1.2, tz=.95, ax=.805, ay=.505, key=.6, kaz=-74, kel=30, inn=1.5, spot=1.6, fill=.6, back=.6, open=.72, l0=.16, l1=.68, board=1.6, wet=2.2, blur=2.5, exp=0)
if j.kind == "tall": vars(j.p).update(dict(h=6.7, az=32, tx=-1.5, ax=.56, ay=.62) | j.given)
p = j.p; TX = T.TEX + "web-app-dock/"
st = T.night(j.w, j.h, j.spp, size=5.0, at=(-1, 0, 2.4), surface=False, boxes=0, warm=0, back=0, key=0.001, fill=p.fill, exposure=p.exp, crop=j.crop)
tall = st.tall
def rim(h, bottom=True): T._rim(h, st.ground, None if tall else (p.l0, p.l1), None if tall or not bottom else (0, .07), (.03, .27) if tall else None); return h.m
D, W, SILL, TOP = 5.4, 2.7, .95, 4.0            # door spacing, opening
X0, X1, ZT = -30.0, 9.0, 9.0
# ---- the painted numerals, one long stencil in wall coordinates
Q = 220; cap = 1.60; z0 = 2.22; im = Image.new("L", (int((X1 - X0) * Q), int(6 * Q)), 0); d = ImageDraw.Draw(im); f = ImageFont.truetype(T.FONTS + "inter-700.ttf", int(cap * Q / .727))
for k in range(-1, 3):
    x = -(2 - k) * D - D / 2; d.text(((x - X0) * Q, (6 - z0) * Q), str(k + 1) if k >= 0 else "", 255, font=f, anchor="ms")
im.save(TX + "numerals.png")
def paintwork(name="wall steel", base=(.030, .031, .050), num=True):
    h = T.Hand(name, spec=.5); o = h.at(); xyz = h.node("SeparateXYZ", Vector=o); z = h.node("SeparateXYZ", out=2, Vector=o); mask = 0.0
    streak = h.range(h.noise(1.0, 5, .6, 0, h.at((3.2, 3.2, .16))), .40, .72, 0, 1); grime = h.range(z, .9, 3.0, 1, 0); sp = h.noise(28, 5, .7)
    if num:
        t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TX + "numerals.png"); t.image.colorspace_settings.name = "Non-Color"; t.interpolation = "Cubic"; t.extension = "CLIP"
        u = h.range(xyz, X0, X1, 0, 1, False); v = h.range(z, 0, 6, 0, 1, False); h.l.new(h.node("CombineXYZ", X=u, Y=v), t.inputs[0]); wear = h.range(h.math("ADD", h.math("MULTIPLY", sp, .6), h.math("MULTIPLY", h.noise(2.4, 6, .65), .4)), .36, .43, .35, 1); mask = h.math("MULTIPLY", t.outputs[0], wear)
    c = h.mix(streak, base, tuple(x * .55 for x in base)); c = h.mix(mask, c, h.mix(streak, (.74, .74, .80), (.50, .50, .56)))
    h.set(color=c, rough=h.math("ADD", h.range(streak, 0, 1, .34, .50), h.math("MULTIPLY", h.math("MULTIPLY", mask, .12), 1)), normal=h.bump(h.noise(9, 4, .6), .0016, .6)); return rim(h)
wallm = paintwork()
rubber = T.Hand("rubber", color=(.010, .010, .012), spec=.4); rubber.set(rough=rubber.range(rubber.noise(6, 5), .3, .7, .42, .62), normal=rubber.bump(rubber.noise(40, 4), .003, .5)); rubber = rim(rubber)
slat = T.Hand("slats", color=(.03, .03, .045), spec=.5); s1 = slat.range(slat.noise(1, 5, .6, 0, slat.at((2.5, 2.5, .3))), .4, .7, 0, 1); slat.set(rough=slat.range(s1, 0, 1, .32, .48), color=slat.mix(s1, (.024, .025, .040), (.011, .012, .020))); slat = rim(slat)
galv = T.Hand("galvanized", metal=1.0, color=(.42, .43, .47)); galv.set(rough=galv.range(galv.noise(5, 5), .3, .7, .28, .46)); galv = rim(galv)
def concrete(name, base, wet, z=False):   # z: the standing face, dry
    h = T.Hand(name, spec=.5); big = h.noise(.42, 5, .55, .4); fine = h.noise(14, 8, .7); m = h.range(big, .50 - .03 * wet + .06, .575, 1, 0) if not z else 0.0   # 1: standing water
    c = h.mix(h.range(fine, .3, .7, 0, 1), base, tuple(x * 1.7 for x in base)); damp = h.range(h.noise(1.7, 5, .6), .35, .65, .07, .22)
    h.set(color=h.mix(m, c, tuple(x * .45 for x in base)) if not z else c, rough=h.mix(m, damp, .022) if False else h.math("ADD", h.math("MULTIPLY", damp, h.math("SUBTRACT", 1.0, m)), h.math("MULTIPLY", m, .025)) if not z else .6)
    hh = h.math("MULTIPLY", h.math("ADD", h.math("MULTIPLY", fine, .8), h.math("MULTIPLY", h.noise(70, 4), .4)), h.math("SUBTRACT", 1.0, m)) if not z else fine; h.set(normal=h.bump(hh, .0035 if not z else .012, .55)); return rim(h)
ground = concrete("apron", (.020, .020, .026), p.wet); plinth = concrete("plinth", (.030, .030, .038), 0, True)
def cube(x0, x1, y0, y1, z0, z1, mat, b=.012, name="b", seg=3):
    o = T.mesh([(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, name)
    if b: m = o.modifiers.new("b", "BEVEL"); m.width = b; m.segments = seg; o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o
def corrugated(x0, x1, z0, z1):
    P, dp = .27, .055; one = [(0, 0), (.095, 0), (.103, .004), (.128, .050), (.135, .055), (.230, .055), (.238, .051), (.262, .004)]; pts = []; k = math.floor(x0 / P)
    while k * P < x1:
        pts += [(k * P + a, -b) for a, b in one if x0 <= k * P + a <= x1]; k += 1
    pts = [(x0, pts[0][1])] + pts + [(x1, pts[-1][1])]; n = len(pts); return T.mesh([(x, y, z) for z in (z0, z1) for x, y in pts], [(i, i + 1, i + 1 + n, i + n) for i in range(n - 1)], wallm, "wall", sharp=20)
doors = [-5 * D, -4 * D, -3 * D, -2 * D, -D, 0, D]
corrugated(X0, X1, TOP, ZT)
for a, b in zip([X0 - 3] + doors, doors + [X1 + 3]): corrugated(max(X0, a + W / 2), min(X1, b - W / 2), SILL, TOP)
cube(X0, X1, -.02, .4, -.2, SILL - .035, plinth, .02, "plinth"); cube(X0, X1, -.075, .02, SILL - .06, SILL + .015, galv, .006, "angle")
# ---- doors
def slats(x, z0, z1, y):
    P = .105; n = 7; pr = []
    k = z0
    while k < z1: pr += [(y - .020 * math.sin(math.pi * i / n) ** .7, k + (P - .012) * i / n) for i in range(n + 1)] + [(y + .012, k + P - .010), (y + .012, k + P - .002)]; k += P
    n = len(pr); T.mesh([(xx, a, b) for xx in (x - W / 2, x + W / 2) for a, b in pr], [(i, i + n, i + 1 + n, i + 1) for i in range(n - 1)], slat, "slats", sharp=30)
for x in doors:
    o = p.open if x == 0 else 0; zb = SILL + (TOP - SILL) * o; slats(x, zb + .06, TOP + .05, .10)
    cube(x - W / 2 + .03, x + W / 2 - .03, .05, .13, zb, zb + .075, galv, .008, "bar")
    for s in (-1, 1): cube(*sorted((x + s * W / 2 - s * .02, x + s * (W / 2 + .24))), -.27, .02, SILL + .02, TOP + .24, rubber, .035, "pad"); cube(x + s * 1.02 - .17, x + s * 1.02 + .17, -.20, 0, SILL - .62, SILL - .04, rubber, .025, "bumper")
    cube(x - W / 2 - .24, x + W / 2 + .24, -.29, .02, TOP - .02, TOP + .26, rubber, .035, "head"); cube(x - .72, x + .72, -.24, .02, SILL - .05, SILL + .012, galv, .008, "lip")
# ---- inside door 3
inw = S.principled("inside", (.64, .52, .45), .7); dado = S.principled("dado", (.035, .034, .060), .35); inf = S.principled("inside floor", (.22, .21, .21), .25); card = T.Hand("carton", rough=.8, spec=.2, coat=.8, coat_rough=.16); card.set(color=card.mix(card.noise(3, 4), (.21, .165, .135), (.14, .11, .09)), normal=card.bump(card.noise(30, 3), .002), coat_normal=card.bump(card.noise(1, 4, .6, .6, card.at((5, 5, 26), 0)), .02)); card = card.m; wood = S.principled("pallet", (.36, .24, .14), .8); tape = S.principled("tape", (.34, .27, .21), .3)
a, b, dd, zc = -4.2, 3.2, 7.5, 4.9
T.mesh([(a, .42, SILL), (b, .42, SILL), (b, dd, SILL), (a, dd, SILL)], [(0, 1, 2, 3)], inf); T.mesh([(a, dd, SILL), (b, dd, SILL), (b, dd, zc), (a, dd, zc)], [(0, 1, 2, 3)], inw); T.mesh([(a, .42, SILL), (a, dd, SILL), (a, dd, zc), (a, .42, zc)], [(0, 1, 2, 3)], inw); T.mesh([(b, .42, SILL), (b, dd, SILL), (b, dd, zc), (b, .42, zc)], [(0, 3, 2, 1)], inw); T.mesh([(a, .42, zc), (b, .42, zc), (b, dd, zc), (a, dd, zc)], [(0, 1, 2, 3)], inw)
cube(a, -W / 2 - .02, .30, .42, SILL, zc, inw, 0); cube(W / 2 + .02, b, .30, .42, SILL, zc, inw, 0); T.mesh([(a, .30, 0), (b, .30, 0), (b, .30, SILL), (a, .30, SILL)], [(0, 1, 2, 3)], plinth); cube(-W / 2 - .02, W / 2 + .02, .0, .5, SILL - .1, SILL + .004, inf, 0)
cube(a, b, dd - .02, dd, SILL, SILL + 1.15, dado, 0); cube(a, a + .02, .42, dd, SILL, SILL + 1.15, dado, 0); g = np.random.default_rng(7)
for px, py, nz, rot in ((-2.55, 3.3, 5, 3), (-1.05, 4.6, 4, -2), (.55, 5.6, 5, 2), (-2.6, 5.8, 5, 0)):
    M = Matrix.Translation((px, py, SILL)) @ Matrix.Rotation(math.radians(rot), 4, "Z"); objs = []
    for k in range(7): objs.append(cube(-.6 + k * .18, -.6 + k * .18 + .11, -.5, .5, .12, .145, wood, .003))
    for yy in (-.46, -.05, .36): objs.append(cube(-.6, .6, yy, yy + .10, 0, .12, wood, .003))
    for lz in range(nz):
        for ix in range(3):
            for iy in range(2):
                q = g.normal(0, .008, 3); objs.append(cube(-.59 + ix * .395 + q[0], -.59 + ix * .395 + .385 + q[0], -.49 + iy * .495 + q[1], -.49 + iy * .495 + .485 + q[1], .147 + lz * .30, .147 + lz * .30 + .292, card, .008, seg=2)); x = -.59 + ix * .395 + .19 + q[0]; objs.append(cube(x - .03, x + .03, -.492 + iy * .495 + q[1], -.49 + iy * .495 + .487 + q[1], .15 + lz * .30, .147 + lz * .30 + .2935, tape, 0))
    for o in objs: o.matrix_world = M @ o.matrix_world
PE = (255, 204, 174); L = S.area((-.3, 2.3, zc - .1), (-.3, 1.7, 0), 3.6, PE, 420 * p.inn, 1.2, "in1"); S.area((-.3, 5.6, zc - .1), (-.3, 5.6, 0), 3.6, PE, 70 * p.inn, 1.2, "in2")
S.area((0, 1.1, SILL + 1.75), (.1, -4, -.6), 2.2, PE, 130 * p.inn, .5, "spill")   # what the lamps throw through the door onto the apron
em = S.principled("tube", (1, 1, 1), .5, emission=S.rgb((255, 214, 184)), emission_k=9 * p.inn)
for y in (3.0, 5.4): cube(-2.6, 1.4, y, y + .07, 3.72, 3.78, em, .02); cube(-2.65, 1.45, y - .05, y + .12, 3.785, 3.84, rubber, .005)
# ---- the display
bw, bh = 1.86, .93; bx, bz = -D / 2, 1.555; cube(bx - bw / 2 - .07, bx + bw / 2 + .07, -.20, -.03, bz - bh / 2 - .07, bz + bh / 2 + .07, rubber, .03, "case", 5)
scr = T.Hand("screen", color=(.004, .004, .006), rough=.3, spec=.5, coat=.6, coat_rough=.05); t = scr.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TX + "board.png"); t.interpolation = "Cubic"; scr.l.new(scr.node("TexCoord", out=2), t.inputs[0]); scr.set(emit=t.outputs[0], emit_k=p.board)
o = S.plane(bw, bh, scr.m, (bx, -.2005, bz), (math.pi / 2, 0, 0), "screen")
# ---- yard
a = 60; T.mesh([(-a, -a, 0), (a, -a, 0), (a, 0, 0), (-a, 0, 0)], [(0, 1, 2, 3)], ground, "yard")
# ---- light
T.lamp(st, "key", p.kaz, p.kel, 2.4, 1.3, 1.3, T.LAVENDER, 1.1 * p.key, at=(-1.5, 0, 2.6), fall=.4)
T.lamp(st, "back", 60, 26, 2.6, 2.0, .8, T.INDIGO, .22 * p.back, at=(-1, 0, 2))
# a lamp on the wall above the numeral: a pool that falls down the ribs
q = bpy.data.lights.new("wash", "SPOT"); q.color = S.rgb(T.LAVENDER); q.energy = 900 * p.spot; q.spot_size = math.radians(74); q.spot_blend = 1.0; q.shadow_soft_size = .10; qo = bpy.data.objects.new("wash", q); bpy.context.collection.objects.link(qo); qo.location = (-D / 2 - .5, -1.15, 6.6); S.look_at(qo, (-D / 2, .15, 2.2))
T.cam(j.kind, (p.tx, 0, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(bx, -.2, bz), blur=p.blur)
print("board", T.where((bx, -.2, bz)), "door", T.where((0, 0, 2.6)), "numeral", T.where((bx, 0, 3.6)))
T.finish(j.path, st)
