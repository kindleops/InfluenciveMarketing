"""A solid glass prism on black stone. A thin white beam goes in, five colors come out, and each lights one line of a printed ledger.
run.sh scenes/still_analytics-prism.py [wide|tall] [sketch|proof|final] [key=value …]   units: the prism's side is 1"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("analytics-prism", el=36, az=10, h=2.15, ax=.475, ay=.62, lens=85, blur=5, H=1.05, key=.45, back=1, warm=.6, boxes=1, k=1, kb=1, spread=3.85, r0=.9, gap=.52, amb=.4, roll=0, frost=.45)
if j.kind == "tall": vars(j.p).update(dict(h=2.75, ax=.23, ay=.66, gap=.41, az=5) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=2.0, at=(.3, 0, .4), key=p.key, pool=.35 * p.amb, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop); A = T.TEX + "analytics-prism/"
# ---- where the light runs: a map of the table top (x, y), linear light
n = 1.52; ym = -.06; hx = .5 * (ym + .5774) / .866; out = math.asin(n * .5) - math.radians(30)      # the ray inside runs level, as at least deviation
E1, E2 = np.array((-hx, ym)), np.array((hx, ym)); din = np.array((math.cos(out), -math.sin(out))); dout = np.array((math.cos(out), math.sin(out))); per = np.array((-dout[1], dout[0])); O = E2 - dout * p.r0
X0, Y0, X1, Y1, PPU = -5.0, -3.0, 5.0, 4.0, 420; W, Hh = int((X1 - X0) * PPU), int((Y1 - Y0) * PPU); gx, gy = np.meshgrid(np.linspace(X0, X1, W, dtype=np.float32), np.linspace(Y0, Y1, Hh, dtype=np.float32))
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ray(P, d, w, soft):   # a straight beam from P along d
    u = (gx - P[0]) * d[0] + (gy - P[1]) * d[1]; v = np.abs(-(gx - P[0]) * d[1] + (gy - P[1]) * d[0]); return u, np.exp(-(v / w) ** 4) + soft * np.exp(-(v / (w * 5)) ** 2)
cols = [(255, 182, 150), (222, 206, 246), (178, 172, 255), (138, 134, 250), (100, 94, 226)]; gains = [1.15, .95, 1.0, 1.25, 1.6]   # near to far: the least bent first
L = np.zeros((Hh, W, 3), np.float32); white = np.array(S.rgb((236, 236, 255)), np.float32)
left = gx < -.5 * (gy + .5774) / .866; right = gx > .5 * (gy + .5774) / .866; inside = ~left & ~right
u, b = ray(E1, din, .019, .05); L += (b * (u < 0) * left * np.exp(np.clip(u, -9, 0) * .10))[..., None] * white * 4.2
refl = np.array((-.866, -.5)); rd = din - 2 * (din @ refl) * refl; u, b = ray(E1, rd, .020, .1); L += (b * (u > 0) * left * np.exp(-u * 1.1))[..., None] * white * .16
ang = np.degrees(np.arctan2((gx - O[0]) * per[0] + (gy - O[1]) * per[1], (gx - O[0]) * dout[0] + (gy - O[1]) * dout[1])); rr = np.hypot(gx - O[0], gy - O[1])
for i, (c, g) in enumerate(zip(cols, gains)):
    a0 = (i - 2) * p.spread; soft = .28 + .10 * np.clip(rr, 0, 4); band = sm(ang, a0 - p.spread * .47 - soft, a0 - p.spread * .47 + soft) * (1 - sm(ang, a0 + p.spread * .47 - soft, a0 + p.spread * .47 + soft))
    body = band * (.75 + .25 * np.cos((ang - a0) / p.spread * math.pi)) + .035 * np.exp(-((ang - a0) / p.spread / 1.1) ** 2)
    L += (body * right * (gx > 0) / np.clip(rr, .5, 9) ** .9 * np.exp(-np.clip(rr - 2.3, 0, 9) * .9))[..., None] * np.array(S.rgb(c), np.float32) * 3.1 * g
u = (gx + hx) / (2 * hx); v = gy - ym; w = .018 + .060 * np.clip(u, 0, 1)      # inside the glass the beam opens
for i, c in enumerate(cols): L += (np.exp(-((v - (i - 2) * w * .55) / (w * .5 + .008)) ** 2) * inside)[..., None] * (np.array(S.rgb(c), np.float32) * .6 + white * .25) * 2.0
img = bpy.data.images.new("light", W, Hh, float_buffer=True, is_data=True, alpha=False); px = np.ones((Hh, W, 4), np.float32); px[..., :3] = L * p.k; img.pixels.foreach_set(px.ravel()); img.update()
def lit(h, albedo, rough_k):
    """Adds the light on the table to a material: its color times the map, broken by the grain."""
    g = h.n.new("ShaderNodeNewGeometry"); m = h.node("Mapping", Vector=g.outputs["Position"], Location=(-X0 / (X1 - X0), -Y0 / (Y1 - Y0), 0), Scale=(1 / (X1 - X0), 1 / (Y1 - Y0), 1)); t = h.n.new("ShaderNodeTexImage"); t.image = img; t.interpolation = "Cubic"; t.extension = "EXTEND"; h.l.new(m, t.inputs[0])
    grain = h.range(h.noise(150, 4, .65, 0, g.outputs["Position"]), .25, .75, 1 - rough_k, 1 + rough_k); mul = lambda a, b: h.node("Mix", {"data_type": "RGBA", "blend_type": "MULTIPLY"}, out=2, i_0=1.0, i_6=a, i_7=b)
    h.set(emit=mul(mul(t.outputs[0], albedo), h.node("CombineXYZ", X=grain, Y=grain, Z=grain)), emit_k=1.0); h.m.cycles.emission_sampling = "NONE"
# ---- the table: honed black stone, a few pale crystals
s = T.Hand("stone", color=(.0085, .0085, .0115), spec=.34); sp = s.range(s.noise(95, 2, .5), .70, .80, 0, 1); s.set(color=s.mix(sp, (.0075, .0075, .010), (.030, .030, .040)), rough=.55, normal=s.bump(s.noise(160, 4, .65), .0016, .4)); lit(s, (.36, .36, .36), .45)
T._rim(s, st.ground, None if st.tall else (.08, .42), None if st.tall else (.0, .12), (.02, .26) if st.tall else None); st.floor.data.materials.clear(); st.floor.data.materials.append(s.m)
# ---- the ledger
SW, SL = 1.02, 4.0; a = T.Hand("ledger", rough=.93, spec=.15); t = a.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(A + "strip.png"); t.interpolation = "Cubic"; fib = a.noise(1.0, 2, .5, 1.2, a.at((18, 230, 18), 35))
a.set(color=a.node("Mix", {"data_type": "RGBA", "blend_type": "MULTIPLY"}, out=2, i_0=1.0, i_6=t.outputs[0], i_7=(.075, .075, .088)), normal=a.bump(a.math("ADD", a.noise(150, 4, .7), a.math("MULTIPLY", a.range(fib, .6, .7, 0, 1), .5)), .0015, .5)); lit(a, t.outputs[0], .10)
led = T.sheet(SW, SL, a.m, thick=.006, wave=.010, lift={"tr": .10}, seed=4, n=160); c = E2 + dout * (p.gap + SW / 2)
led.matrix_world = Matrix.Translation((c[0], c[1], .0)) @ Matrix.Rotation(out, 4, "Z")
# ---- the prism: three polished faces, two ground ends
glass = T.clear_glass("flint", tint=(.80, .84, 1.0), density=.16, ior=1.55); gh = T.Hand("ground end", color=(.80, .81, .88), rough=p.frost, glass=.72, ior=1.5, spec=.5); gh.set(normal=gh.bump(gh.noise(210, 4, .7), .0016, .5))
tri = [(0, -.5774), (.5, .2887), (-.5, .2887)]; pr = T.mesh([(x, y, .004) for x, y in tri] + [(x, y, p.H) for x, y in tri], [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], glass, "prism", smooth=False)
pr.data.materials.append(gh.m); pr.data.polygons[1].material_index = 1; b = pr.modifiers.new("b", "BEVEL"); b.width = .014; b.segments = 3; b.limit_method = "NONE"; b.material = 0; b.harden_normals = True
for f in pr.data.polygons: f.use_smooth = True
ek = T.words("60°", "inter-500", cap=.085, depth=.0012, align="center", mat=S.principled("etch", (.10, .10, .14), .5)); ek.matrix_world = Matrix.Translation((0, .09, p.H + .0016)) @ Matrix.Rotation(out * .0, 4, "Z")
T.box(st, "slit", -62, 20, 2.4, .16, 1.7, T.LAVENDER, 5.0 * p.kb, hard="right", falloff=.6); T.box(st, "wing", 70, 24, 2.6, .5, 1.4, T.INDIGO, 1.3 * p.kb)
foc = Vector((c[0] - dout[0] * .35, c[1] - dout[1] * .35 - .1, 0))
T.cam(j.kind, (0, -.1, .35), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
w3 = led.matrix_world; print("exit", T.where((*E2, 0)), "entry", T.where((*E1, 0)), "rows", [(T.where(w3 @ Vector((-.45, (i - 2) * .135, 0))), T.where(w3 @ Vector((.45, (i - 2) * .135, 0)))) for i in range(5)])
T.finish(j.path, st)
