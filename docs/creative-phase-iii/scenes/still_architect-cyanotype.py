"""A blueprint in the site's indigo, one end still curling, held down by a steel ruler and a brass weight. One sentence is circled in peach pencil.
run.sh scenes/still_architect-cyanotype.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("architect-cyanotype", el=36, az=-8, h=2.15, ax=.735, ay=.56, tx=2.32, ty=2.42, turn=9, lens=85, blur=6, roll=0, key=1, pool=.8, back=.6, warm=.35, boxes=.8, sc=1.16, rr=.185, rx=3.25, rturn=-1.2, ry=3.27, wx=3.33, wy=3.0, kel=24, kaz=-112, dens=.62, kd=1.9, bk=.15)
if j.kind == "tall": vars(j.p).update(dict(h=2.65, ax=.60, ay=.62, wx=3.46) | j.given)
p = j.p; W, H = 4.6, 3.5; A = Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation((-p.tx, -p.ty, 0))      # sheet coordinates (from its lower left corner) to the table: the target is the origin
st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, p.kd, p.kd * .8, p.kd * .5, T.LAVENDER, 2.0 * p.key)
def tex(h, f): t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(T.TEX + "architect-cyanotype/" + f); t.image.colorspace_settings.name = "Non-Color"; t.interpolation = "Cubic"; t.extension = "EXTEND"; return t.outputs[0]
def print_():
    """Prussian blue in the paper's fibers: mottled where the wash was brushed on, white lines that let a little blue through, two old folds."""
    h = T.Hand("cyanotype", rough=.88, spec=.20, sheen=.05); uv = h.at((W, H, 1), space="UV"); u = h.node("SeparateXYZ", Vector=uv); v = h.node("SeparateXYZ", out=1, Vector=uv)
    wash = h.noise(1.0, 7, .62, .5, h.at((W * .9, H * 3.2, 1), 0, "UV")); mott = h.noise(26, 5, .65, 0, uv); fib = h.math("MAXIMUM", h.range(h.noise(1.0, 2, .5, 1.2, h.at((W * 13, H * 210, 1), 21, "UV")), .60, .72, 0, 1), h.range(h.noise(1.0, 2, .5, 1.2, h.at((W * 210, H * 13, 1), 33, "UV", (3, 1, 0))), .60, .72, 0, 1))
    folds = None
    for c, at in ((u, 2.735), (v, 1.735)):
        q = h.range(h.math("ABSOLUTE", h.math("SUBTRACT", h.math("ADD", c, h.math("MULTIPLY", h.noise(7, 3, .5, 0, uv), .012)), at + .006)), .0, .012, 1, 0); folds = q if folds is None else h.math("MAXIMUM", folds, q)
    d = p.dens; blue = h.mix(h.range(wash, .30, .72, 0, 1), tuple(x * d for x in (.0165, .0150, .135)), tuple(x * d for x in (.034, .031, .235))); blue = h.mix(h.math("MULTIPLY", h.range(mott, .45, .75, 0, 1), .22), blue, (.055, .052, .30)); blue = h.mix(h.math("MULTIPLY", fib, .10), blue, (.12, .12, .42))
    wear = h.math("MULTIPLY", folds, h.range(h.noise(60, 4, .7, 0, uv), .42, .66, .05, .75)); blue = h.mix(wear, blue, (.34, .34, .58))
    line = h.math("MULTIPLY", h.node("RGBToBW", Color=tex(h, "plan.png")), h.math("SUBTRACT", .97, h.math("MULTIPLY", h.range(h.noise(90, 3, .7, 0, uv), .42, .70, 0, 1), .28))); c = h.mix(line, blue, (.84, .84, .90))
    q = np.array(S.rgb(T.PEACH)) / np.array(S.rgb(T.LAVENDER)); q = tuple((q / q.max()) ** .82 * .80); grain = h.range(h.math("ADD", h.math("MULTIPLY", h.noise(150, 3, .7, 0, uv), .75), h.math("MULTIPLY", h.noise(34, 2, .5, 0, uv), .25)), .36, .52, .34, 1); pen = h.math("MULTIPLY", h.node("RGBToBW", Color=tex(h, "pencil.png")), grain); c = h.mix(pen, c, q)
    hgt = h.math("ADD", h.math("MULTIPLY", h.noise(130, 4, .7, 0, uv), .5), h.math("MULTIPLY", fib, .4)); hgt = h.math("SUBTRACT", hgt, h.math("MULTIPLY", folds, 2.2))
    return h.set(color=c, normal=h.bump(hgt, .0024, .6), rough=h.math("SUBTRACT", .90, h.math("MULTIPLY", pen, .25))).m
def reverse():
    """The back of the sheet: raw paper that the blue has soaked into, the drawing just showing through."""
    h = T.Hand("back", rough=.92, spec=.16, sheen=.05); uv = h.at((W, H, 1), space="UV"); b = p.bk; cloud = h.range(h.noise(2.2, 7, .62, .6, uv), .32, .72, 0, 1); fine = h.noise(38, 4, .7, 0, uv)
    fib = h.math("MAXIMUM", h.range(h.noise(1.0, 2, .5, 1.2, h.at((W * 13, H * 190, 1), 21, "UV")), .58, .72, 0, 1), h.range(h.noise(1.0, 2, .5, 1.2, h.at((W * 190, H * 13, 1), 33, "UV", (3, 1, 0))), .58, .72, 0, 1))
    c = h.mix(cloud, (b * .62, b * .62, b * 1.15), (b, b, b * 1.35)); c = h.mix(h.math("MULTIPLY", h.range(fine, .42, .7, 0, 1), .30), c, (b * .45, b * .45, b * 1.1)); c = h.mix(h.math("MULTIPLY", fib, .16), c, (b * 1.7, b * 1.7, b * 1.9)); c = h.mix(h.math("MULTIPLY", h.node("RGBToBW", Color=tex(h, "plan.png")), .30), c, (b * 2.0, b * 2.0, b * 2.2))
    buckle = h.noise(1.0, 3, .5, .3, h.at((W * 1.1, H * 2.6, 1), 8, "UV")); return h.set(color=c, normal=h.bump(h.math("ADD", h.math("MULTIPLY", fine, .5), h.math("MULTIPLY", fib, .5)), .0022, .6, h.bump(buckle, .05, .55))).m
back = reverse()
def blueprint(nx=420, ny=170, thick=.007):
    s = np.linspace(0, W, nx); y = np.linspace(0, H, ny); g = np.random.default_rng(3); V = np.zeros((ny, nx, 3))
    for i, yy in enumerate(y):
        f = yy / H; sc = p.sc + .05 * math.sin(f * 2.3 + .4); r = p.rr * (1 + .16 * f + .03 * math.sin(f * 7)); ds = s[1] - s[0]; th = np.where(s < sc, np.clip((sc - s) / .10, 0, 1) * 0 + (sc - s) / (r * (1.25 - .30 * np.clip((sc - s) / sc, 0, 1))), 0)
        ease = np.clip((sc + .22 - s) / .22, 0, 1) ** 2 * .10 * (s >= sc); th = th + ease * (s >= sc) + .10 * (s < sc); c, z = np.cos(th) * ds, np.sin(th) * ds
        x = W - np.concatenate([np.cumsum(c[::-1])[::-1][1:], [0]]); zz = np.concatenate([np.cumsum(z[::-1])[::-1][1:], [0]]); V[i, :, 0] = x; V[i, :, 1] = yy; V[i, :, 2] = zz
    X, Y = V[..., 0], V[..., 1]; flat = np.clip((X - 1.35) / .8, 0, 1) * (V[..., 2] < .1); wave = .5 + .5 * np.sin(X * 1.9 + Y * 1.1 + 1.0) * np.sin(Y * 1.7 - X * .6 + .5); V[..., 2] += flat * wave * .030 + .10 * np.clip((.55 - Y) / .55, 0, 1) ** 2 * np.clip((X - 2.6) / 2, 0, 1)
    V[..., 2] += .016 * np.exp(-((X - 2.735 - (.0)) / .10) ** 2) * flat + .010
    F = [(i * nx + k, i * nx + k + 1, (i + 1) * nx + k + 1, (i + 1) * nx + k) for i in range(ny - 1) for k in range(nx - 1)]; o = T.mesh(V.reshape(-1, 3), F, print_(), "sheet", sharp=0); q = np.array(F).ravel(); uv = np.stack([np.tile(s / W, ny), np.repeat(y / H, nx)], 1)[q]
    o.data.uv_layers.new(name="UV").data.foreach_set("uv", uv.astype(np.float32).ravel()); o.data.materials.append(back); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = thick; m.offset = -1; m.material_offset = 1; m.material_offset_rim = 1; o.matrix_world = A; return o
blueprint()
# ---- the ruler: 30 centimeters of steel, etched
dark = T.Hand("fill", color=(.0035, .0035, .0045), rough=.85, spec=.06).m; steel = T.brushed_steel("rule", grain="along", rough=.22, lines=.6, bevel=.004); L, RW, RT, cm = 3.75, .30, .030, .175
rule = S.rounded_slab(L, RW, RT, r=.03, bevel=.006, seg=6, mat=steel, name="rule"); items = []
for k in range(int((L - .3) / cm) * 10 + 1):
    x = -L / 2 + .15 + k * cm / 10; l_ = .105 if k % 10 == 0 else .078 if k % 5 == 0 else .052; items.append((Matrix.Translation((x, RW / 2 - .010, RT / 2)) @ Matrix.Rotation(math.pi, 4, "Z"), .0042, l_))
nums = [T.shift(T.words(str(k), "inter-500", cap=.058, depth=.004, chamfer=.0015, align="center", mat=dark), -L / 2 + .15 + k * cm, RW / 2 - .19, RT / 2) for k in range(1, int((L - .3) / cm) + 1)]
T.cut(rule, [T.bars(items, .004, slope=.25, mat=dark)] + nums)
rule.matrix_world = A @ Matrix.Translation((p.rx, p.ry, .034 + RT / 2)) @ Matrix.Rotation(math.radians(p.rturn), 4, "Z")
# ---- the weight: turned brass with a knob
brass = T.brass("weight", age=.30, rough=.15, bevel=.004)
wt = T.lathe([(0, 0), (.335, 0), (.345, .012), (.345, .045), (.325, .062), (.325, .40), (.300, .425), (.11, .440), (.088, .470), (.082, .505, .03), (.15, .575, .06), (.155, .625, .05), (.09, .672, .05), (0, .682)], brass, bevel=.008, seg=300, name="weight")
T.cut(wt, T.on_ring(T.words("1 KG", "inter-600", cap=.07, depth=.007, chamfer=.003, track=.10, align="center", mat=dark), .17, -115, .4335)) if False else None
wt.matrix_world = A @ Matrix.Translation((p.wx, p.wy, .045))
foc = A @ Vector((2.30, 2.34, .03)); T.cam(j.kind, (0, 0, .03), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
print("circle", T.where(foc), "center", T.where(A @ Vector((2.9, 1.6, 0))), "weight", T.where(A @ Vector((p.wx, p.wy, .3))))
T.finish(j.path, st)
