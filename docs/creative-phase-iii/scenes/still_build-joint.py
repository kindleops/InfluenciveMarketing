"""Three machined parts a moment before they close: Data and Interface in steel, API in pale oak. A gooseneck lap joint; peach light in the last gap.
run.sh scenes/still_build-joint.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("build-joint", el=38, az=16, h=2.3, ax=.795, ay=.455, tx=0, ty=.35, lens=85, blur=5, key=.8, pool=.35, back=.6, warm=.12, boxes=1, roll=0, up=.10, gap=.017, glow=12.0, see=5.0, kaz=-118, kel=28, fy=.35, dark=.42, dbg=0, bev=.013, pel=34, paz=180, pk=1.0)
if j.kind == "tall": vars(j.p).update(dict(h=3.35, ax=.55, ay=.62, ty=.2, az=14) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
if p.kaz != -118 or p.kel != 28: T.lamp(st, "key", p.kaz, p.kel, 2.4, 2.3, 1.5, T.LAVENDER, 2.0 * p.key)
if p.pel != 34 or p.paz != 180: T.box(st, "panel", p.paz, p.pel, 2.6, 3.0, 2.2, T.LAVENDER, 1.25 * p.boxes, hard="left", falloff=.95)
bright = T.brushed_steel("bright", grain="along", rough=.24, bevel=.003); dim = T.brushed_steel("dim", grain="along", color=tuple(c * p.dark for c in (.60, .61, .66)), rough=.27, bevel=.003)
oak = T.oak("oak", dark=-.30, scale=.9, varnish=.18); ink = T.lacquer("fill", (.004, .004, .005), .35); burnt = S.principled("burnt", (.020, .010, .006), .8)

Y0, Y1, H, Z = -.74, .74, .56, .27          # the bar: front, back, height, height of the lap
XA, XB = -.62, .70; LAP = .24; g = p.gap; CY = 0
def prism(poly, z0, z1, mat):
    a = sum(p0[0] * p1[1] - p1[0] * p0[1] for p0, p1 in zip(poly, poly[1:] + poly[:1])); q = poly if a > 0 else poly[::-1]; n = len(q)
    return T.mesh([(*c, z0) for c in q] + [(*c, z1) for c in q], [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, "tool", smooth=False)
def goose(s):     # the line of the joint, front to back; the neck and the head reach to the left
    return [(s, Y0), (s, CY - .125), (s - .25, CY - .125), (s - .215, CY - .265), (s - .62, CY - .185), (s - .62, CY + .185), (s - .215, CY + .265), (s - .25, CY + .125), (s, CY + .125), (s, Y1)]
def tail(s):      # a wide dovetail
    return [(s, Y0), (s, CY - .17), (s - .36, CY - .27), (s - .36, CY + .27), (s, CY + .17), (s, Y1)]
def grow(line, d):
    """The line moved by d to its right (towards +x), corners mitred."""
    P = [np.array(q, float) for q in line]; o = []
    for i, q in enumerate(P):
        ns = []
        for a, b in ((i - 1, i), (i, i + 1)):
            if a >= 0 and b < len(P): v = P[b] - P[a]; v /= np.hypot(*v); ns.append(np.array((v[1], -v[0])))
        m = sum(ns); m /= np.hypot(*m); o.append(tuple(q + m * d / (m @ ns[0])))
    return o
def right(line): a, b = line[0], line[-1]; return [(a[0], Y0 - .4)] + line[1:-1] + [(b[0], Y1 + .4), (9, Y1 + .4), (9, Y0 - .4)]
def left(line): a, b = line[0], line[-1]; return [(a[0], Y0 - .4)] + line[1:-1] + [(b[0], Y1 + .4), (-9, Y1 + .4), (-9, Y0 - .4)]
straight = lambda x: [(x, Y0), (x, Y1)]
def opened(me, tag):
    bm = bmesh.new(); bm.from_mesh(me); e = [e for e in bm.edges if not e.is_manifold]; print("  ", tag, "open", len(e), [tuple(round(c, 4) for c in v.co) for x in e[:4] for v in x.verts]); bm.free(); return len(e)
def part(x0, x1, tools, mat, name):
    for how in ("MANIFOLD", "EXACT"):       # each solver leaves one of the three parts open: take the one that closes
        o = prism([(x0, Y0), (x1, Y0), (x1, Y1), (x0, Y1)], 0, H, mat); o.name = name; T.cut(o, tools, keep=True, solver=how)
        if not opened(o.data, name + " " + how): break
        bpy.data.objects.remove(o)
    for t in tools: bpy.data.objects.remove(t)

    w = o.modifiers.get("weighted"); o.modifiers.remove(w); b = o.modifiers.new("b", "BEVEL"); b.width = p.bev; b.segments = 4; b.limit_method = "ANGLE"; b.angle_limit = math.radians(20); b.use_clamp_overlap = True; b.harden_normals = False
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.remove(b); o.data = me; opened(me, name + ' bevelled')
    for t in range(24):                                    # divisions, or the letters tessellate badly; a grid that meets no other edge, or the solid opens
        bm = bmesh.new(); bm.from_mesh(me)
        for ax, k0, k1 in ((0, x0 + .05, x1), (1, Y0 + .04, Y1)):
            for k in np.arange(k0 + t * .00317, k1, .0903): no = (1, 0, 0) if ax == 0 else (0, 1, 0); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=tuple(k * v for v in no), plane_no=no, dist=1e-6)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6)
        if all(e.is_manifold for e in bm.edges): break
        if t < 23: bm.free()
    print(name, "closed at try", t)
    bm.to_mesh(me); bm.free(); return o
c = .0035                                       # Data and API are home: a line you can only feel
if p.dbg: import sys
data = part(-2.5, XA + LAP - c, [prism(right(grow(tail(XA), -c)), Z - c, 2, dim), ], dim, "data")
if p.dbg: part(-2.5, XA + LAP - c, [prism(right(grow(tail(XA), -c)), Z - c, 2, dim), ], dim, 'data2'); sys.stdout.flush(); sys.exit()
api = part(XA - .5, XB + LAP - g / 2, [prism(left(grow(tail(XA), c)), Z, 2, oak), prism(left(straight(XA + LAP + c)), -1, Z, oak), prism(right(grow(goose(XB), -g / 2)), Z - g / 2, 2, oak)], oak, "api")
face = part(XB - .8, 3.6 if j.kind == "wide" else 2.5, [prism(left(grow(goose(XB), g / 2)), Z, 2, bright), prism(left(straight(XB + LAP + g / 2)), -1, Z, bright)], bright, "interface")
def label(o, x, word, sub, mat):
    for t in [T.shift(T.words(word, "inter-500", cap=.205, depth=.016, chamfer=.005, mat=mat), x, Y1 - .13, H, turn=-90), T.shift(T.words(sub, "inter-text-500", cap=.064, depth=.011, chamfer=.0010, track=.01, mat=mat), x - .132, Y1 - .138, H, turn=-90)]:
        n = len(o.data.polygons); T.cut(o, t, keep=True)
        if len(o.data.polygons) == n: raise SystemExit("no words on " + o.name)
        bpy.data.objects.remove(t)
label(data, XA - .75, "Data", "One record everything reads", ink); label(api, XA + .27, "API", "What can be asked", burnt); label(face, XB + .28, "Interface", "What people see and use", ink)
face.location.z = p.up
# the light in the gap: a ribbon along the joint, just under the faces
h = T.Hand("light in the gap", color=(0, 0, 0), spec=0); pc = S.rgb((250, 190, 155)); lp = h.node("LightPath"); h.set(emit=pc, emit_k=h.math("ADD", h.math("MULTIPLY", lp, p.see - p.glow), p.glow)); L = goose(XB); L = [(L[0][0], Y0 + .035)] + L[1:-1] + [(L[-1][0], Y1 - .035)]
n = len(L); T.mesh([(*q, Z + .01) for q in L] + [(*q, H - .003) for q in L], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], h.m, "ribbon", smooth=False)
T.mesh([(XB + .01, Y0 + .035, Z + p.up / 2), (XB + LAP, Y0 + .035, Z + p.up / 2), (XB + LAP, Y1 - .035, Z + p.up / 2), (XB + .01, Y1 - .035, Z + p.up / 2)], [(0, 1, 2, 3)], h.m, "under", smooth=False)
turn = Matrix.Rotation(math.pi / 2, 4, "Z")
for o in bpy.data.objects:
    if o.type == "MESH" and o is not st.floor and o.name not in ("panel",) and o.name in ("data", "api", "interface", "ribbon", "under"): bpy.context.view_layer.update(); o.matrix_world = turn @ o.matrix_world
W = lambda x, y, z: tuple(turn @ Vector((x, y, z)))
T.cam(j.kind, (p.tx, p.ty, .3), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(0, p.fy, H), blur=p.blur, roll=p.roll)
print("center", T.where(W(XB - .3, CY, H)), "near", T.where(W(-2.5, Y0, H)), T.where(W(-2.5, Y1, H)))
T.finish(j.path, st)
