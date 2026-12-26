"""The shelf of Wrenfield Instruments: cloth bound manuals and binders; the service manual pulled out by a third, a peach marker at p. 41.
run.sh scenes/still_custom-ai-binders.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("custom-ai-binders", el=12, az=-30, h=2.7, ax=.63, ay=.54, tz=1.95, lens=85, blur=9, key=1, pool=1, back=1, warm=.25, boxes=.6, kaz=-58, kel=30, kd=2.0, kw=1.3, pull=.85, fall=.5, bk=2.5, baz=40, bel=12, gob=1, gx=-1.7, gy=-1.9)
if j.kind == "tall": vars(j.p).update(dict(h=4.0, ax=.42, ay=.62, az=-32) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.4, at=(.4, .2, 1.4), key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
st.floor.location.z = 0
T.lamp(st, "key", p.kaz, p.kel, p.kd, p.kw, p.kw * .8, T.LAVENDER, 2.0 * p.key, fall=p.fall)
ART = T.TEX + "custom-ai-binders/"; rng = np.random.default_rng(7)
silver = T.brushed_steel("foil", "blasted", color=(.80, .80, .86), rough=.30); steel = T.polished("steel", rough=.12); frame = T.brushed_steel("frame", "blasted", rough=.24)
def cloth(n, c, t=.0125): return T.weave(n, color=c, thread=t, twill=False, uv=True, sheen=.22)
indigo, night, grey, white, wine = cloth("indigo", (.024, .023, .098)), cloth("night", (.012, .012, .019)), cloth("grey", (.12, .115, .17)), cloth("white", (.62, .60, .63)), cloth("deep", (.022, .022, .062))
def grain(name, c):
    h = T.Hand(name, color=c, spec=.45); co = h.at(); v = h.node("TexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=co, Scale=42); sm = h.smudge(1.2)
    return h.set(rough=h.range(sm, 0, 1, .38, .50), normal=h.bump(h.math("ADD", h.range(v, 0, .2, 0, 1), h.math("MULTIPLY", h.noise(160, 3), .3)), .0035, .5)).m
black = grain("binder black", (.012, .012, .016)); blue = grain("binder indigo", (.030, .029, .085))
def leaves(name="leaves"):
    """The cut edge of a few hundred sheets: fine lines along the book, uneven tone."""
    h = T.Hand(name, rough=.9, spec=.2); f = h.noise(1.0, 3, .6, 0, h.at((150, .7, .7))); g = h.noise(1.0, 4, .6, 0, h.at((16, .5, .5)))
    return h.set(color=h.mix(h.range(h.math("ADD", h.math("MULTIPLY", f, .6), h.math("MULTIPLY", g, .5)), .35, .75, 0, 1), (.30, .28, .27), (.74, .71, .67)), normal=h.bump(f, .006, .7)).m
pages = leaves()
def boxuv(o):
    me = o.data; lay = me.uv_layers.get("UV") or me.uv_layers.new(name="UV"); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3); uv = np.empty((len(me.loops), 2), np.float32)
    for f in me.polygons:
        n = [abs(q) for q in f.normal]; a = (0, 2) if n[1] >= max(n[0], n[2]) else (1, 2) if n[0] >= n[2] else (0, 1)
        for l in f.loop_indices: v = co[me.loops[l].vertex_index]; uv[l] = (v[a[0]], v[a[1]])
    lay.data.foreach_set("uv", uv.ravel())
def case(w, h, d, mat, r=.05, bow=.0, t=.055, groove=.018, bev=.012):
    """Two boards and a spine in one skin: a C seen from above, drawn up. The spine's middle lies on y = -bow."""
    arc = lambda cx, cy, r, a0, a1, n=7: [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    sp = [(x, -bow * (1 - (2 * x / w) ** 2)) for x in np.linspace(-w / 2 + r, w / 2 - r, 15)][1:-1]
    side = lambda s: [(s * (w / 2 - groove * math.exp(-((y - .17) / .045) ** 2)), y) for y in np.linspace(r + .02, .34, 15)]
    right = arc(w / 2 - r, r, r, -90, 0) + side(1) + [(w / 2, d), (w / 2 - t, d), (w / 2 - t, t + .02), (-w / 2 + t, t + .02), (-w / 2 + t, d), (-w / 2, d)] + side(-1)[::-1] + arc(-w / 2 + r, r, r, 180, 270)
    P = right + sp; n = len(P); bm = bmesh.new(); lo = [bm.verts.new((x, y, 0)) for x, y in P]; hi = [bm.verts.new((x, y, h)) for x, y in P]
    bm.faces.new(lo[::-1]); bm.faces.new(hi); [bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=bev, segments=3, profile=.5, affect="EDGES"); me = bpy.data.meshes.new("case"); bm.to_mesh(me); bm.free(); o = S._link(me, "case", mat); return T.dress(o, sharp=40)
VERT = Matrix(((0, 1, 0, 0), (0, 0, -1, 0), (-1, 0, 0, 0), (0, 0, 0, 1))); HORI = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
def stamp(o, w, bow, s, font, cap, z, x=0, vert=True, track=0, align="left", deep=.011):
    """Foil pressed into the cloth of the spine. z: where the line starts (vertical, reading down) or its baseline."""
    q = T.words(s, font, cap=cap, depth=.03, track=track, align=align, mat=silver); q.data.transform((Matrix.Translation((x - cap / 2, 0, z)) @ VERT) if vert else (Matrix.Translation((x, 0, z)) @ HORI))
    T.bend(q, lambda a: a + np.stack([a[:, 0] * 0, .019 + deep - .0 - bow * (1 - (2 * a[:, 0] / w) ** 2) - .03 + .0, a[:, 0] * 0], 1)); return q
def rule(z, w, bow, hgt=.012):   # a foil line across the spine
    n = 14; X = np.linspace(-w / 2 + .055, w / 2 - .055, n + 1); V = []; F = []
    for x in X:
        y = -bow * (1 - (2 * x / w) ** 2); V += [(x, y - .02, z), (x, y - .02, z + hgt), (x, y + .009, z + hgt), (x, y + .009, z)]
    for i in range(n): F += [(4 * i + k, 4 * i + (k + 1) % 4, 4 * i + 4 + (k + 1) % 4, 4 * i + 4 + k) for k in range(4)]
    F += [(3, 2, 1, 0), tuple(4 * n + k for k in range(4))]; o = T.mesh(V, F, silver, "rule", smooth=False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def block(w, h, d, name="block"):
    o = T.mesh([(sx * w / 2, y, z) for z in (.05, h) for sx, y in ((-1, .07), (1, .07), (1, d), (-1, d))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], pages, name, smooth=False); return o
items = []
def place(objs, x, y=0, turn=0, lean=0):
    e = bpy.data.objects.new("e", None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.matrix_world = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(lean), 4, "Y"); return e
def book(w, h, d, mat, lines, rules=(), bow=.022):
    o = case(w, h, d, mat, bow=bow, r=.045); tools = [stamp(o, w, bow, **l) for l in lines] + [rule(z, w, bow) for z in rules]; T.cut(o, tools, solver="EXACT") if tools else None; T.dress(o, sharp=40); boxuv(o); return [o, block(w - .125, h - .085, d - .07)]
def binder(w, h, d, mat, art, lw=.52, lz=1.62):
    o = case(w, h, d, mat, r=.022, bow=0, groove=.010, t=.045); hole = T.lathe([(0, -.3), (.135, -.3), (.135, .3), (0, .3)], black, seg=96); hole.data.transform(Matrix.Translation((0, 0, .72)) @ Matrix.Rotation(math.pi / 2, 4, "X")); T.cut(o, hole, solver="EXACT"); T.dress(o, sharp=40)
    ring = T.lathe([(.108, -.05), (.140, -.05), (.140, .0), (.172, .0), (.172, .012), (.160, .022), (.128, .022), (.108, .010)], steel, bevel=.006, seg=120, closed=True, name="ring"); ring.matrix_world = Matrix.Translation((0, 0, .72)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    lh = lw * 1240 / 560; lab = T.sheet(lw, lh, T.paper(ART + art + ".png", art, scale=2), thick=.004, wave=.0015, name="label"); lab.matrix_world = Matrix.Translation((0, -.002, lz + lh / 2 - .3)) @ HORI
    fr = S.rounded_slab(lw + .07, lh + .07, .022, r=.03, bevel=.006, mat=frame); bpy.context.view_layer.update(); fr.data.transform(fr.matrix_world); fr.matrix_world = Matrix(); ho = T.mesh([(sx * (lw / 2 - .012), sy * (lh / 2 - .012), z) for z in (-.1, .1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); T.cut(fr, ho, solver="EXACT"); T.dress(fr, sharp=30); fr.matrix_world = Matrix.Translation((0, -.006, lz + lh / 2 - .3)) @ HORI
    foot = S.rounded_slab(w + .012, .10, .03, r=.02, bevel=.008, mat=steel); foot.rotation_euler = (math.pi / 2, 0, 0); foot.location = (0, .0, .05); return [o, ring, lab, fr, foot, block(w - .16, h - .32, d - .25)]
V = lambda s, cap, z, font="inter-600", x=0, tr=0: dict(s=s, cap=cap, z=z, font=font, x=x, track=tr)
C = lambda s, cap, z, font="inter-600": dict(s=s, cap=cap, z=z, font=font, vert=False, align="center")
shelf = [
    (.40, lambda w: book(w, 2.74, 2.1, night, [V("User guide", .150, 2.46), V("WR-400", .075, .62, "inter-500")], (2.58,)), dict(lean=0, y=.05, turn=-.8)),
    (.60, lambda w: book(w, 2.90, 2.2, indigo, [V("Service manual", .172, 2.52), C("WR-400", .072, 2.652)], (2.795, 2.585)), dict(y=-p.pull, turn=-3.2)),
    (.36, lambda w: book(w, 2.62, 2.0, white, [V("Warranty terms", .145, 2.38)], (2.48,)), dict(y=.07, turn=.5)),
    (.74, lambda w: binder(w, 3.02, 2.5, black, "parts"), dict(y=.0, turn=.3)),
    (.52, lambda w: book(w, 2.84, 2.2, grey, [V("Employee handbook", .140, 2.58)], (2.69,)), dict(y=-.04, turn=.6)),
    (.74, lambda w: binder(w, 3.02, 2.5, blue, "field"), dict(y=.02, turn=-.4)),
    (.30, lambda w: book(w, 2.70, 2.1, wine, [V("Safety sheet", .125, 2.42)], (2.54,)), dict(y=.05, turn=-.6)),
    (.74, lambda w: binder(w, 3.02, 2.5, black, "disc"), dict(y=-.02, turn=.4)),
    (.44, lambda w: book(w, 2.80, 2.2, indigo, [V("Booking visits", .15, 2.5)], (2.66,)), dict(y=.05, turn=-.4)),
    (.40, lambda w: book(w, 2.62, 2.2, night, [V("Team notes", .15, 2.4)], (2.5,)), dict(y=.0, turn=.5)),
    (.74, lambda w: binder(w, 3.02, 2.5, blue, "leave"), dict(y=.04, turn=-.3)),
    (.50, lambda w: book(w, 2.84, 2.2, white, [], ()), dict(y=.0, turn=.2)), (.6, lambda w: book(w, 2.7, 2.2, night, [], ()), dict(y=.0))]
x = -.88; pos = []
for w, make, k in shelf: e = place(make(w), x + w / 2, **k); pos.append(e); x += w + .022 + abs(k.get("turn", 0)) * .016
# ---- the page marker, between the leaves of the service manual, near its spine
mk = T.sheet(.50, .50 * 2200 / 900, T.paper(ART + "mark.png", "mark", tooth=.6, scale=2), thick=.007, wave=.006, bow=.012, r=.03, name="marker"); mk.parent = pos[1]
mk.matrix_local = Matrix.Translation((-.07, .50, 2.90 - .085 + .47 - .50 * 2200 / 900 / 2)) @ Matrix.Rotation(math.radians(3), 4, "X") @ Matrix.Rotation(math.radians(-3), 4, "Y") @ Matrix(((0, 0, -1, 0), (-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
bpy.context.view_layer.update(); sp = pos[1].matrix_world @ Vector((0, 0, 1.9))
if p.gob:   # a black flag between the lamp and the first books: the light falls on the one that is pulled out
    kp = st.key.location; tg = Vector((-1.45, .3, 1.5)); c = tg + (kp - tg).normalized() * 2.0; f = T.mesh([(-1.0, -2.6, 0), (1.0, -2.6, 0), (1.0, 2.6, 0), (-1.0, 2.6, 0)], [(0, 1, 2, 3)], S.principled("flag", (0, 0, 0), 1, spec=0), "flag"); f.rotation_euler = (kp - tg).to_track_quat("Z", "Y").to_euler(); f.location = c + f.rotation_euler.to_matrix() @ Vector((p.gx + 1.2, 0, 0)); f.visible_camera = False; f.visible_glossy = False
T.box(st, "strip", p.baz, p.bel, 2.6, .8, 2.6, T.LAVENDER, p.bk, hard="left", falloff=.8)
T.cam(j.kind, (sp.x, sp.y, p.tz), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=sp, blur=p.blur)
print("marker", T.where(pos[1].matrix_world @ Vector((-.07, .5, 3.1))), "spine", T.where(sp), "first", T.where(pos[0].matrix_world @ Vector((0, 0, 1.9))))
T.finish(j.path, st)
