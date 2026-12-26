"""One sort of metal type, an ampersand, standing on the black sheet it has just printed on; its print beside it in peach.
run.sh scenes/still_about-ampersand.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("about-ampersand", font="news-400", el=43, az=-24, h=2.6, ax=.785, ay=.57, lens=85, blur=3, turn=-5, px=-1.42, py=1.35, pt=0, key=1, pool=1, back=.9, warm=1, boxes=1, kick=.35, B=1.80, W=1.56, H=2.1, top=.5, roll=0, tz=1.0, fz=1.95, bel=43, baz=156, em=1.0, pk=2.1, bw=.9, glow=.45, wk=.3, fk=.25)
if j.kind == "tall": vars(j.p).update(dict(h=3.6, ax=.71, ay=.72, px=-1.20, py=1.90) | j.given)
p = j.p; j.spp = min(j.spp, 22); st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "warm", 74, 14, 1.9, .5, 1.1, T.PEACH, p.wk * p.warm)
T.lamp(st, "kick", -62, 10, 2.2, .9, 1.0, T.LAVENDER, p.kick); T.lamp(st, "front", 8, 6, 2.4, 1.6, .6, T.LAVENDER, p.fk)
T.box(st, "panel", p.baz, p.bel, 2.6, p.bw, 1.6, T.LAVENDER, p.pk * p.boxes, hard="left", falloff=.95)
H, B, W = p.H, p.B, p.W; SH = H - .20      # height to paper; height of the shoulder

# the black sheet: heavy cotton paper, the whole surface
h = T.Hand("black sheet", rough=.86, spec=.22, sheen=.10, sheen_rough=.5, sheen_tint=(.5, .5, 1)); f = None
for t, off in ((23, 0), (-41, 3), (78, 7)):
    v = h.range(h.noise(1.0, 2, .5, 1.2, h.at((9, 150, 9), t, shift=(off, off, off))), .60, .72, 0, 1); f = v if f is None else h.math("MAXIMUM", f, v)
hg = h.math("ADD", h.math("MULTIPLY", h.noise(85, 4, .7), .8), h.math("MULTIPLY", f, .5))
h.set(color=h.mix(h.math("MULTIPLY", f, .25), (.0125, .0125, .0175), (.030, .030, .042)), normal=h.bump(hg, .0055, .6))
T._rim(h, st.ground, None if st.tall else (.02, .34), None if st.tall else (.0, .13), (.02, .24) if st.tall else None)
st.floor.data.materials.clear(); st.floor.data.materials.append(h.m)

# type metal: cast, planed, handled for eighty years
def lead(name, ink=False, bevel=.016):
    h = T.Hand(name, metal=1.0); sm = h.smudge(1.5, .36, .66); flat = h.range(h.node("SeparateXYZ", out=2, Vector=h.n.new("ShaderNodeNewGeometry").outputs["True Normal"]), .6, .9, 0, 1); sc = h.math("MULTIPLY", h.scratches(1.5), flat);   # hairlines on the top only: on the sides they look like fur
    cast = h.noise(2.4, 6, .6, .6); fine = h.noise(1.0, 3, .6, 0, h.at((2.2, .30, 120)))
    pits = h.range(h.noise(34, 2, .4), .735, .80, 0, 1); n = h.soft_edge(bevel, 4)
    dirt = h.range(h.occlusion(.12), .45, .95, .75, 0)
    c = h.mix(h.range(cast, .35, .68, 0, 1), (.40, .405, .44), (.58, .585, .62)); c = h.mix(h.math("MULTIPLY", pits, .55), c, (.10, .10, .12)); c = h.mix(dirt, h.mix(h.math("MULTIPLY", flat, .62), c, (.13, .13, .17)), (.03, .03, .045))
    ro = h.math("ADD", h.range(fine, .3, .7, .27, .35), h.math("ADD", h.math("MULTIPLY", sm, .10), h.math("MULTIPLY", sc, .10)))
    rel = h.math("SUBTRACT", h.math("ADD", h.math("MULTIPLY", fine, h.range(h.math("ABSOLUTE", h.node("SeparateXYZ", Vector=h.n.new("ShaderNodeNewGeometry").outputs["True Normal"])), .4, .8, .06, .012)), h.math("MULTIPLY", cast, .5)), h.math("ADD", h.math("MULTIPLY", pits, .22), h.math("MULTIPLY", sc, .2)))
    return h.set(color=c, rough=ro, normal=h.bump(rel, .0045, .5, n)).m
body_m = lead("type metal")
def face_metal():
    """Polished by use on top; indigo ink holds to the edge and runs down the beard."""
    h = T.Hand("face", metal=1.0); n = h.soft_edge(.018, 4); geo = h.node("NewGeometry", out=1) if False else h.n.new("ShaderNodeNewGeometry").outputs["True Normal"]
    d = h.n.new("ShaderNodeVectorMath"); d.operation = "DOT_PRODUCT"; h.l.new(n, d.inputs[0]); h.l.new(geo, d.inputs[1]); dot = d.outputs["Value"]
    e2 = h.soft_edge(.05, 4); d2 = h.n.new("ShaderNodeVectorMath"); d2.operation = "DOT_PRODUCT"; h.l.new(e2, d2.inputs[0]); h.l.new(geo, d2.inputs[1]); near = h.range(d2.outputs["Value"], .90, .995, 1, 0)
    z = h.node("SeparateXYZ", out=2, Vector=h.at()); up = h.node("SeparateXYZ", out=2, Vector=geo)
    side = h.math("MULTIPLY", h.range(up, .5, .9, 1, 0), h.range(h.math("ADD", z, h.math("MULTIPLY", h.noise(6, 4), .16)), H - .11, H - .02, .1, 1))
    ink = h.math("MAXIMUM", side, h.math("MULTIPLY", near, h.range(h.noise(5, 5, .65), .38, .60, .15, .95)))
    sm = h.smudge(2.2); sc = h.scratches(2.2)
    h.set(metal=h.math("SUBTRACT", 1.0, h.math("MULTIPLY", ink, .92)), color=h.mix(ink, h.mix(sm, (.74, .745, .79), (.64, .645, .70)), (.013, .011, .095)), rough=h.math("ADD", h.math("ADD", h.math("MULTIPLY", ink, .16), h.range(sm, 0, 1, .10, .19)), h.math("MULTIPLY", sc, .10)), spec=.6, normal=n); return h.m
face_m = face_metal()

def block(w, d, z0, z1, mat, bev=.02, seg=3, name="block"):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, z1 - z0), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, (z0 + z1) / 2), verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect="EDGES")
    for ax, L in ((0, w), (1, d), (2, z1 - z0)):
        for k in range(1, 6):
            no = [0, 0, 0]; no[ax] = 1; co = [0, 0, 0]; co[ax] = (-L / 2 if ax < 2 else z0) + L * k / 6; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return T.dress(S._link(me, name, mat))
def rod(r, L, mat, axis="X", n=48):
    o = T.mesh([(s * L / 2, r * math.cos(k / n * math.tau), r * math.sin(k / n * math.tau)) for s in (-1, 1) for k in range(n)], [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], mat, "rod")
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o

body = block(W, B, 0, SH, body_m, bev=.016, name="body")
nicks = [T.shift(rod(.085, W + .4, body_m), 0, -B / 2 - .018, z) for z in (.50, .72)]      # two nicks on the belly side
foot = T.shift(rod(.20, W + .4, body_m), 0, 0, -.035)                                       # the groove the jet left
pin = T.lathe([(0, 0), (.17, 0), (.185, .10), (0, .10)], body_m, bevel=.004, seg=96, name="pin"); T.PROFILES.pop(pin.name, None)
pin.data.transform(Matrix.Translation((-W / 2 + .010, -.22, SH - .60)) @ Matrix.Rotation(math.radians(-90), 4, "Y") @ Matrix.Rotation(math.radians(90), 4, "Z") @ Matrix.Translation((0, 0, -.022)))
T.cut(body, nicks + [foot, pin], solver="EXACT")
num = T.words("60", "inter-600", cap=.135, depth=.03, chamfer=.004, align="center", mat=body_m, name="36")   # the founder's size mark, raised in the pin mark
num.data.transform(Matrix.Translation((-W / 2 + .034, -.22, SH - .60)) @ Matrix.Rotation(math.radians(-90), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X") @ Matrix.Translation((0, -.0675, .012)))

M = T._METRICS[p.font]; cap = B * .60 * p.em
G = T.words("&", p.font, cap=cap, depth=.01, chamfer=.045, align="center", mat=face_m, name="face")
mid = lambda o: (lambda a: ((a[:, 0].min() + a[:, 0].max()) / 2, (a[:, 1].min() + a[:, 1].max()) / 2, np.ptp(a[:, 0]), np.ptp(a[:, 1])))(np.array([v.co[:] for v in o.data.vertices]))
cx, cy, gw, gh = mid(G); print("glyph", gw, gh)
def lift(a): a = a.copy(); a[:, 0] = -(a[:, 0] - cx); a[:, 1] -= cy; a[:, 2] = H + a[:, 2] * 2.6; return a
T.bend(G, lift); bm = bmesh.new(); bm.from_mesh(G.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(G.data); bm.free(); T.dress(G, sharp=25)
R = Matrix.Rotation(math.radians(p.turn), 4, "Z")
for o in (body, num, G): o.matrix_world = R

c = np.array(S.rgb((250, 188, 160))) / np.array(S.rgb(T.LAVENDER)); c = tuple(c / c.max() * .72)      # peach under the lavender key; ink on paper: thin in places, with the tooth of the sheet
q = T.Hand("print", rough=.62, spec=.25); mo = q.noise(38, 4, .7); salt = q.range(q.noise(150, 3, .6), .68, .78, 0, .35)
col = q.mix(salt, q.mix(q.range(mo, .35, .65, 0, 1), tuple(x * .93 for x in c), c), tuple(x * .25 for x in c)); q.set(color=col, emit=S.rgb((247, 184, 158)), emit_k=p.glow, normal=q.bump(q.noise(110, 4, .7), .0016, .4)); peach = q.m
P = T.words("&", p.font, cap=cap, depth=.0035, chamfer=.0022, align="center", mat=peach, name="print")
P.data.transform(Matrix.Translation((p.px, p.py, 0)) @ Matrix.Rotation(math.radians(p.pt), 4, "Z") @ Matrix.Translation((-cx, -cy, 0)))
T.cut(st.floor, P); st.floor.modifiers.clear() if False else None
T.cam(j.kind, (0, 0, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(0, -.3, p.fz), blur=p.blur, roll=p.roll)
print("print", T.where((p.px, p.py, 0)), "face", T.where((0, 0, H)), "foot", T.where((-W / 2, -B / 2, 0)), "center", T.where((0, 0, 1.3)))
T.finish(j.path, st)
