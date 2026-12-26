"""A light table at night with the strips of one day's shoot; one frame is circled, a dome loupe stands on another.
run.sh scenes/still_social-contacts.py [wide|tall] [sketch|proof|final] [key=value …]   Units: the width of a 35 mm film is 1."""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("social-contacts", h=2.35, el=44, az=0, th=5, ax=.655, ay=.61, glow=.85, tt=3.35, u1=-.80, blur=9, lens=85, boxes=.5, key=1, gloss=1.0, lx=.80, ly=1.15, lr=.74, tl=-.82, roll=10, film=2.1, spill=1, panel=0)
if j.kind == "tall": vars(j.p).update(dict(h=3.2, ax=.42, ay=.68, th=22, tt=1.72, lx=1.30, ly=1.04, roll=0, u1=-.72) | j.given)
p = j.p; X = T.TEX + "social-contacts/"; ZT = .46
st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, warm=.0, boxes=p.boxes, back=.6, pool=.35, crop=j.crop); st.s.cycles.transparent_max_bounces = 24
rot = Matrix.Rotation(math.radians(p.th), 4, "Z")

# ---- the table: an opal pane in a black steel tray ----
TL, TR, TB, TT = p.tl, 6.2, -2.55, p.tt         # its lit pane, along and across the strips
h = T.Hand("opal", color=(.75, .75, .78), rough=.35, spec=.35); co = h.at(); x = h.node("SeparateXYZ", Vector=co); y = h.node("SeparateXYZ", out=1, Vector=co)
edge = lambda v, a, b, w: h.math("MULTIPLY", h.range(v, a, a + w, .15, 1), h.range(v, b - w, b, 1, .30))
tubes = h.math("ADD", .94, h.math("MULTIPLY", .06, h.math("SINE", h.math("MULTIPLY", y, 4.2))))
h.set(emit=(.72, .74, 1.0), emit_k=h.math("MULTIPLY", h.math("MULTIPLY", h.math("MULTIPLY", edge(x, TL, TR, 2.1), edge(y, TB, TT, 1.3)), tubes), p.glow))
cx, cy, w, d = (TL + TR) / 2, (TB + TT) / 2, TR - TL, TT - TB
pane = T.sheet(w, d, h.m, thick=.02, wave=0, n=8, name="pane"); pane.data.transform(Matrix.Translation((cx, cy, ZT - .02))); pane.data.transform(rot)
steel = T.brushed_steel("tray", grain="along", color=(.050, .050, .060), rough=.30, lines=.5)
F, H = .16, .022                                # the frame's width; how far it stands above the pane
def bar(x0, x1, y0, y1):
    o = S.rounded_slab(x1 - x0, y1 - y0, ZT + H + .0, r=.012, bevel=.014, seg=3, mat=steel); lo = min(v.co.z for v in o.data.vertices); o.data.transform(rot @ Matrix.Translation(((x0 + x1) / 2, (y0 + y1) / 2, -lo + .02)) @ (o.matrix_world)); o.matrix_world = Matrix(); return o
bar(TL - F, TR + F, TB - F, TB); bar(TL - F, TR + F, TT, TT + F); bar(TL - F, TL, TB + .002, TT - .002); bar(TR, TR + F, TB + .002, TT - .002)

# ---- the film: light comes through it, a softbox lies on it ----
def filmstock(i):
    h = T.Hand("film%d" % i); t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(X + "strip%d.png" % i); t.interpolation = "Cubic"; t.extension = "EXTEND"
    c = h.node("Mix", {"data_type": "RGBA", "blend_type": "MULTIPLY"}, out=2, i_0=1.0, i_6=t.outputs[0], i_7=(p.film,) * 3); tr = h.node("BsdfTransparent", Color=c)
    sm = h.smudge(1.2); gl = h.node("BsdfGlossy", Color=(.9, .9, 1), Roughness=h.range(sm, 0, 1, .10, .19), Normal=h.bump(h.noise(2.3, 2, .4), .006, 1)); fr = h.node("LayerWeight", Blend=.22, out=0); m = h.n.new("ShaderNodeMixShader")
    lum = h.node("RGBToBW", Color=t.outputs[0]); hole = h.range(lum, .97, 1.0, 1, 0)          # nothing shines where a hole is punched
    h.l.new(h.math("MULTIPLY", h.math("MULTIPLY", fr, p.gloss), hole), m.inputs[0]); h.l.new(tr, m.inputs[1]); h.l.new(gl, m.inputs[2]); h.l.new(m.outputs[0], h.out.inputs[0]); return h.m
stock = [filmstock(i) for i in range(4)]; PITCH = 38 / 35; LONG = 228 / 35
RISE = {}
def strip(i, first, last, u0, v0, turn, curl=.035, seed=1, ends=.05, z=0.0):
    """Frames first to last (0 to 5) of a roll; u0, v0: where the first frame's left end and the middle of the film lie; curl: how high its edges stand."""
    L = (last - first + 1) * PITCH; nx, ny = int(L * 26), 15; g = np.random.default_rng(seed); u = np.linspace(0, L, nx); v = np.linspace(-.5, .5, ny); U, V = np.meshgrid(u, v)
    a, b, c = g.uniform(0, 6, 3); rise = lambda U, V: z + .006 + curl * (2 * V) ** 2 * (.75 + .25 * np.sin(U * .9 + a)) + ends * (np.clip(1 - U / 1.1, 0, 1) ** 2 + np.clip(1 - (L - U) / 1.1, 0, 1) ** 2) + .012 * np.sin(U * 1.3 + b) * V + .006 * (1 + np.sin(U * 2.1 + c)); RISE[seed] = rise; Z = rise(U, V)
    P = np.stack([U, V, Z], -1).reshape(-1, 3); k = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([k, k + 1, k + nx + 1, k + nx], 1); me = bpy.data.meshes.new("film"); me.from_pydata(P.tolist(), [], q.tolist())
    uv = np.stack([(first * PITCH + U) / LONG, V + .5], -1).reshape(-1, 2); me.uv_layers.new(name="UV").data.foreach_set("uv", uv[q.ravel()].astype(np.float32).ravel()); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); o = S._link(me, "film", stock[i])
    o.matrix_world = rot @ Matrix.Translation((u0, v0, ZT)) @ Matrix.Rotation(math.radians(turn), 4, "Z"); return o
main = strip(0, 2, 5, -.545, 0, 0, .030, 3)                          # frame 3, all five lamps lit
strip(3, 1, 5, p.u1, 1.075, .8, .034, 5); (strip(1, 0, 5, -.42, 2.14, -1.1, .03, 7) if p.tt > 3 else None); strip(2, 1, 5, -.66, -1.07, -.7, .036, 9); strip(3, 2, 5, -.3, -2.14, .9, .03, 11)

# ---- the grease pencil around frame 3 ----
wx = T.Hand("wax", rough=.55, spec=.35); t = wx.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(X + "wax.png"); t.interpolation = "Cubic"; t.extension = "CLIP"; pc = T.PEACH
c = tuple(np.array(S.rgb((250, 158, 122)))); em = wx.node("Emission", Color=c, Strength=1.25); m = wx.n.new("ShaderNodeMixShader"); tr = wx.node("BsdfTransparent", Color=(1, 1, 1)); wx.l.new(t.outputs[1], m.inputs[0]); wx.l.new(tr, m.inputs[1]); wx.l.new(em, m.inputs[2]); wx.l.new(m.outputs[0], wx.out.inputs[0])
k = 1 / (35 * 26); wax = T.sheet(1300 * k, 1000 * k, wx.m, thick=.0005, wave=0, n=40, name="wax"); wax.modifiers.clear(); T.bend(wax, lambda a: np.stack([a[:, 0], a[:, 1], RISE[3](np.clip(a[:, 0] + .545, 0, 9), np.clip(a[:, 1], -.5, .5)) + .004], 1)); wax.matrix_world = rot @ Matrix.Translation((0, 0, ZT)); wax.visible_shadow = False

# ---- the loupe: a dome of glass in a knurled ring ----
R = p.lr; cz = R * .30; rb = math.sqrt(R * R - cz * cz); a0 = -math.asin(cz / R); prof = [(0, .0), (rb - .012, .0)] + [(R * math.cos(a), cz + R * math.sin(a)) for a in np.linspace(a0 + .03, math.pi / 2 - 1e-4, 260)][:-1] + [(0, cz + R)]
at = rot @ Vector((p.lx, p.ly, 0)); base = ZT - .004
glass = T.lathe(prof, T.clear_glass("lens", tint=(.93, .94, 1), density=.10, ior=1.56), bevel=.004, seg=840, name="lens"); glass.matrix_world = Matrix.Translation((at.x, at.y, base))
rm = T.brushed_steel("loupe ring", color=(.10, .10, .115), rough=.26, lines=.6, bevel=.004); ri, ro, hr = R + .006, R + .115, .30
ring = T.lathe([(ri - .05, 0), (ro - .02, 0), (ro, .02), (ro, .19), (ro - .02, .21), (ro - .045, .225), (ro - .045, hr - .02), (ro - .065, hr), (ri + .012, hr), (ri, hr - .012), (ri, .05), (ri - .05, .03)], rm, bevel=.006, seg=360, closed=True, name="ring")
n = 150; T.cut(ring, T.bars([(Matrix.Rotation(math.tau * i / n, 4, "Z") @ Matrix.Translation((ro, 0, .035)) @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))), .018, .145) for i in range(n)], .012, slope=.5, mat=rm)); ring.matrix_world = Matrix.Translation((at.x, at.y, ZT + .02))

if p.panel: T.box(st, "panel", 180, p.panel, 2.6, 3.0, .9, T.LAVENDER, 1.25 * p.boxes, hard="left", falloff=.95)
T.cam(j.kind, (0, 0, ZT), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(0, 0, ZT), blur=p.blur, roll=p.roll)
print("circle", T.where((0, 0, ZT)), "loupe", T.where((at.x, at.y, base + .5)), "corner", T.where(rot @ Vector((TL - F, TB - F, ZT))), T.where(rot @ Vector((TL - F, TT + F, ZT))))
T.finish(j.path, st)
