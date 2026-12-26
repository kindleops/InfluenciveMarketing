"""A lit poster box on a quiet wet pavement at blue hour. The poster is the stockpot ad of the page's instrument.
run.sh scenes/still_paid-lightbox.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Vector, Matrix
from lib import sky as S, still as T
j = T.job("paid-lightbox", h=2.58, az=-26, lens=62, tx=0.0, tz=.50, ax=.79, ay=.62, lit=1.5, key=1.0, fill=.8, back=.2, wet=1.0, l0=.14, l1=.45, blur=3.5, bokeh=.65, tilt=.35, trow=1.0)
if j.kind == "tall": vars(j.p).update(dict(h=3.0, az=-24, tx=.10, ax=.64, ay=.68, tz=.50) | j.given)
p = j.p; TX = T.TEX + "paid-lightbox/"; st = T.night(j.w, j.h, j.spp, size=2.6, at=(0, 0, 1.2), surface=False, boxes=0, warm=0, back=0, key=.001, fill=p.fill, crop=j.crop); tall = st.tall
def rim(h, floor=True): T._rim(h, st.ground, None if tall else (p.l0, p.l1), None if tall or not floor else (0, .08), (.02, .22) if tall else None); return h.m
# ---- pavement: dark granite flags, each a hair out of level, water standing in the low ones
def paving():
    h = T.Hand("granite", spec=.5); wo = h.node("NewGeometry", out=0); info = h.node("ObjectInfo", out=5) if False else 0.0
    n = lambda s, d=6, r=.55: h.noise(s, d, r, 0, wo); grain = h.range(n(95, 5, .75), .35, .65, 0, 1); att = h.n.new("ShaderNodeAttribute"); att.attribute_name = "slab"; tone = att.outputs[2]
    pool = h.range(h.math("ADD", n(.75, 5, .6), h.math("MULTIPLY", tone, .10)), .63 - .07 * p.wet, .69, 1, 0); base = h.mix(grain, (.034, .034, .040), (.115, .113, .122)); base = h.mix(tone, base, (.016, .016, .021)) if False else base
    h.set(color=h.mix(pool, base, (.010, .010, .013)), rough=h.math("ADD", h.math("MULTIPLY", h.math("SUBTRACT", 1.0, pool), h.range(n(2.6), .35, .65, .11, .27)), h.math("MULTIPLY", pool, .03)))
    h.set(normal=h.bump(h.math("MULTIPLY", h.math("ADD", grain, h.math("MULTIPLY", n(14, 4), 1.5)), h.math("SUBTRACT", 1.0, h.math("MULTIPLY", pool, .97))), .0022, .6)); return rim(h)
gran = paving(); g = np.random.default_rng(11); V, F, C = [], [], []; pw, ph, gap, bv = .60, .40, .010, .006
for r in range(-14, 5):
    y0 = r * ph - .13
    for c in range(-22, 30):
        x0 = c * pw + (r % 3) * pw / 3 + g.uniform(-.002, .002); t = g.normal(0, .0016 * p.tilt * 2, 3); n = len(V); tone = g.uniform()
        def z(x, y): return t[0] * (x - x0) / pw * 2 + t[1] * (y - y0) / ph * 2 + t[2]
        a, b, c0, d = x0 + gap / 2, x0 + pw - gap / 2, y0 + gap / 2, y0 + ph - gap / 2
        for e, dz in ((bv, 0), (bv * .35, -.0018), (0, -.007), (0, -.06)): V += [(x, y, z(x, y) + dz) for x, y in ((a + e, c0 + e), (b - e, c0 + e), (b - e, d - e), (a + e, d - e))]
        F.append((n, n + 1, n + 2, n + 3)); F += [(n + k * 4 + i, n + (k + 1) * 4 + i, n + (k + 1) * 4 + (i + 1) % 4, n + k * 4 + (i + 1) % 4) for k in range(3) for i in range(4)]; C += [tone] * 16
pv = T.mesh(V, F, gran, "paving", smooth=False); at = pv.data.attributes.new("slab", "FLOAT", "POINT"); at.data.foreach_set("value", np.array(C, np.float32))
ykerb = 5 * ph - .13; joint = T.Hand("joint", color=(.006, .006, .008), rough=.5); joint = rim(joint); T.mesh([(-60, -30, -.02), (60, -30, -.02), (60, ykerb, -.02), (-60, ykerb, -.02)], [(0, 1, 2, 3)], joint, "bed")
def cube(x0, x1, y0, y1, z0, z1, mat, b=.012, name="b", seg=4):
    o = T.mesh([(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, name)
    if b: m = o.modifiers.new("b", "BEVEL"); m.width = b; m.segments = seg; o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o
asph = T.Hand("asphalt", color=(.012, .012, .015), spec=.5); asph.set(rough=asph.range(asph.noise(.35, 5), .4, .6, .06, .3), normal=asph.bump(asph.noise(60, 4), .003, .4)); asph = rim(asph); T.mesh([(-60, ykerb, -.13), (60, ykerb, -.13), (60, 90, -.13), (-60, 90, -.13)], [(0, 1, 2, 3)], asph, "street")
for k in range(-9, 13): cube(k * 1.0 + .003, k * 1.0 + .997, ykerb, ykerb + .16, -.3, .004 + g.normal(0, .0015), gran, .014, "kerb")
# ---- the box
BW, BH, DP, Z0 = 2.40, 1.50, .19, .32; fr = .075
def dark(name, rough, base=(.030, .030, .040)):
    h = T.Hand(name, metal=1.0, color=base); sm = h.smudge(1.3); h.set(rough=h.range(sm, 0, 1, rough, rough + .10), normal=h.bump(h.noise(300, 3), .0004, .4)); return h.m
hous, frame, foot = dark("housing", .30, (.13, .13, .16)), dark("frame", .24, (.15, .15, .18)), dark("foot", .36, (.06, .06, .075))
X, Zt = BW / 2 + fr, Z0 + BH + fr; zb = Z0 - fr
def ring(x, z, y0, y1, w, r, mat, name, b):   # a picture frame with round corners, standing up
    def outline(a, zz0, zz1, q, n=12): return [(cx + q * math.cos(t), cz + q * math.sin(t)) for cx, cz, s in ((a - q, zz1 - q, 0), (-a + q, zz1 - q, 1), (-a + q, zz0 + q, 2), (a - q, zz0 + q, 3)) for t in np.linspace(s * math.pi / 2, (s + 1) * math.pi / 2, n)]
    o, i = outline(x, z[0], z[1], r), outline(x - w, z[0] + w, z[1] - w, max(r - w, .012)); n = len(o); q = [(a, y0, c) for a, c in o] + [(a, y0, c) for a, c in i] + [(a, y1, c) for a, c in i] + [(a, y1, c) for a, c in o]
    m = T.mesh(q, [(k * n + a, k * n + (a + 1) % n, ((k + 1) % 4) * n + (a + 1) % n, ((k + 1) % 4) * n + a) for k in range(4) for a in range(n)], mat, name); bm = m.modifiers.new("b", "BEVEL"); bm.width = b; bm.segments = 4; bm.limit_method = "ANGLE"; bm.angle_limit = math.radians(50); m.modifiers.new("n", "WEIGHTED_NORMAL"); return m
ring(X, (zb, Zt), -DP / 2 + .018, DP / 2, .09, .055, hous, "housing", .006); ring(X, (zb, Zt), -DP / 2 - .020, -DP / 2 + .012, fr - .012, .055, frame, "door", .0045)
cube(-X + .05, X - .05, DP / 2 - .03, DP / 2 - .01, zb + .05, Zt - .05, hous, 0, "rear"); black = S.principled("lining", (.004, .004, .005), .5); ring(BW / 2 + .02, (Z0 - .02, Z0 + BH + .02), -DP / 2 - .004, -DP / 2 + .06, .034, .02, black, "lining", 0)
pic = T.Hand("poster", color=(.01, .01, .012), rough=.35, spec=.5, coat=1.0, coat_rough=.012); t = pic.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TX + "poster.png"); t.interpolation = "Cubic"; pic.l.new(pic.node("TexCoord", out=2), t.inputs[0])
uv = pic.node("SeparateXYZ", Vector=pic.node("TexCoord", out=2)); v = pic.node("SeparateXYZ", out=1, Vector=pic.node("TexCoord", out=2)); e = lambda q, w: pic.range(q, 0, w, .0, 1)
even = pic.math("MULTIPLY", pic.math("MULTIPLY", pic.range(uv, 0, .10, .62, 1), pic.range(uv, .90, 1, 1, .62)), pic.math("MULTIPLY", pic.range(v, 0, .14, .66, 1), pic.range(v, .86, 1, 1, .60)))   # the tubes behind the sheet stop short of its edge
pic.set(emit=t.outputs[0], emit_k=pic.math("MULTIPLY", even, p.lit)); S.plane(BW - .02, BH - .02, pic.m, (0, -DP / 2 + .022, Z0 + BH / 2), (math.pi / 2, 0, 0), "poster")
for s in (-1, 1):
    cube(s * .86 - .06, s * .86 + .06, -.04, .04, .012, zb + .01, foot, .008, "leg"); cube(s * .86 - .13, s * .86 + .13, -.11, .11, .0, .016, foot, .004, "plate")
    for a, b in ((-.095, -.075), (.095, -.075)): T.screw(.014, foot, "hex", 15, loc=(s * .86 + a, b, .016))
for z in (Z0 + .22, Z0 + BH - .22): T.lathe([(0, 0), (.011, 0), (.010, .004), (0, .004)], S.principled("lock", (.5, .5, .55), .25, 1), bevel=.001, seg=32, name="lock").matrix_world = Matrix.Translation((-X + .034, -DP / 2 - .020, z)) @ Matrix.Rotation(math.pi / 2, 4, "X")
# ---- far down the street: a few lamps, out of focus, and their streaks on the wet asphalt
if p.bokeh:
    from PIL import Image, ImageDraw, ImageFilter
    w, hh = 2400, 800; y = np.linspace(1, 0, hh)[:, None]; e = np.exp(-(y / .20) ** 1.15); a = np.array((92, 94, 156.)) * e[..., None]; im = Image.fromarray(np.uint8(np.broadcast_to(a, (hh, w, 3)))); d = ImageDraw.Draw(im); g = np.random.default_rng(5); x = 0
    while x < w: b = int(g.uniform(70, 210)); t = int(g.uniform(60, 300)); d.rectangle([x, hh - t, x + b, hh], fill=(13, 13, 24)); x += b + int(g.choice([0, 0, 0, 34, 60]))
    for _ in range(70): x, t = g.uniform(0, w), g.uniform(20, 180); d.rectangle([x, hh - t, x + 5, hh - t + 7], fill=(150, 150, 236))
    im = im.filter(ImageFilter.GaussianBlur(4)); d = ImageDraw.Draw(im)
    for x in np.arange(60, w, 170): x += g.uniform(-25, 25); r = 7; d.ellipse([x - r, hh - 96 - r, x + r, hh - 96 + r], fill=(222, 222, 255))
    im.filter(ImageFilter.GaussianBlur(2)).save(TX + "street.png"); far = T.Hand("far", color=(0, 0, 0), spec=0); t = far.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TX + "street.png"); far.l.new(far.node("TexCoord", out=2), t.inputs[0]); far.set(emit=t.outputs[0], emit_k=p.bokeh)
    S.plane(150, 50, rim(far, False), (20, 70, 25), (math.pi / 2, 0, 0), "far")
# ---- light: what is left of the sky, from the upper left
T.lamp(st, "key", -112, 34, 2.4, 1.9, 1.2, T.LAVENDER, .75 * p.key); T.lamp(st, "back", 165, 22, 2.6, 2.6, .6, T.INDIGO, .55 * p.back); T.box(st, "edge", -154, 14, 2.4, 1.2, 1.8, T.LAVENDER, 1.5 * p.key); T.box(st, "face", 27, 7, 2.6, 1.7, 1.3, T.LAVENDER, .9 * p.key)
T.cam(j.kind, (p.tx, 0, p.tz), p.h, az=p.az, el=0, lens=p.lens, at=(p.ax, p.ay), focus=(-.6, -.1, 1.2), blur=p.blur)
print("poster", T.where((-BW / 2, -.1, Z0)), T.where((BW / 2, -.1, Z0 + BH)), "center", T.where((0, -.1, Z0 + BH / 2)), "foot", T.where((-.86, 0, 0)))
T.finish(j.path, st)
