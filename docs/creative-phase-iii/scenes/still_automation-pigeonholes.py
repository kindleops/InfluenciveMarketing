"""A porcelain-white sorting cabinet: pigeonholes with engraved brass name plates, inquiry cards in the holes, one card in peach sticks out of the Dayton rep's.
run.sh scenes/still_automation-pigeonholes.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("automation-pigeonholes", el=18, az=0, turn=-28, h=2.2, ax=.775, ay=.50, lens=75, blur=4, roll=0, sun=1, shade=.10, sel=30, saz=-100, soft=1.6, warm=.5, blush=1, cool=1.45, boxes=1, tx=1.9, tz=2.35, seed=4, out=.75, nr=4, br=.74, ph=.40, gl=2.5, dep=1.35, bk=0)
if j.kind == "tall": vars(j.p).update(dict(h=2.9, ax=.60, ay=.245, tx=1.75, tz=3.48, nr=3, el=17, turn=-24) | j.given)
p = j.p; j.spp = min(j.spp, 26); st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool)
ART = T.TEX + "automation-pigeonholes/"; rng = np.random.default_rng(int(p.seed))
white = T.porcelain("lacquer", color=(.74, .735, .775), rough=.40, glaze=.7, glaze_rough=.09, wobble=.004); inner = T.porcelain("inside", color=(.17, .165, .23), rough=.6, glaze=.15, glaze_rough=.3); back = T.satin_black("back", color=(.02, .02, .03), rough=.7)
brass = T.brushed_steel("plate brass", "along", color=(p.br, p.br * .66, p.br * .27), rough=.20, lines=.45, bevel=.005); screwm = T.brass("screw", age=.2, rough=.16); ink = T.ink()
lit = T.STUDIO["lit"]; pc = tuple(float(v) for v in np.clip(np.array(T.unfilm((252, 217, 201))) / lit, 0, .92))
def block(x0, x1, y0, y1, z0, z1, mat, bev=.012, seg=4, name="block"):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts); bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, profile=.5, affect="EDGES")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = T.dress(S._link(me, name, mat)); m = o.modifiers.new("weighted", "WEIGHTED_NORMAL"); m.keep_sharp = True; m.weight = 100; return o
TURN = Matrix.Rotation(math.radians(p.turn), 4, "Z"); O = []
print("ALBEDO", [(c, [round(float(v), 3) for v in np.array(T.unfilm(c)) / lit]) for c in ((244, 166, 132), (248, 182, 152), (250, 196, 172), (242, 241, 246))])
HW, HH, ST, RA = 1.13, .60, .10, .34; PX, PZ = HW + ST, HH + RA; NC, NR = 5, int(p.nr); D = p.dep; EDGE = .13; Z0 = .22
X = lambda c: EDGE + c * PX; Z = lambda r: Z0 + RA + r * PZ       # the lower left corner of hole c, r (r counts from below)
WW = X(NC) - ST + EDGE; TOP = Z(NR)
O += [block(0, EDGE, 0, D, 0, TOP, white, .016), block(X(NC) - ST, WW, 0, D, 0, TOP, white, .016), block(-.05, WW + .05, -.055, D + .03, TOP, TOP + .10, white, .022, 5), block(.02, WW - .02, D - .05, D - .02, .05, TOP, back, 0)]
for c in range(1, NC): O.append(block(X(c) - ST, X(c), .004, D - .06, Z0, TOP, white, .012))
for r in range(NR + 1):   # the rail that carries the plates, and the shelf behind it
    if r == NR:
        for c in range(NC): O.append(block(X(c) + .001, X(c) + HW - .001, .010, .10, Z(r) - RA, Z(r), white, .012))
        continue
    for c in range(NC): O += [block(X(c) + .001, X(c) + HW - .001, .010, .10, Z(r) - RA, Z(r), white, .012), block(X(c), X(c) + HW, .06, D - .06, Z(r) - .06, Z(r) - .003, inner, 0), block(X(c), X(c) + .004, .10, D - .06, Z(r), Z(r) + HH, inner, 0), block(X(c) + HW - .004, X(c) + HW, .10, D - .06, Z(r), Z(r) + HH, inner, 0), block(X(c), X(c) + HW, .012, D - .06, Z(r) + HH, Z(r) + HH + .03, white if r < NR else inner, .006)]
O.append(block(EDGE, WW - EDGE, .03, .1, 0, Z0, white, .01))
# ---- the plates
NAMES = {(0, 3): "Sales manager", (1, 3): "Columbus rep", (2, 3): "Service desk", (3, 3): "Billing", (0, 2): "Toledo rep", (1, 2): "Dayton rep", (2, 2): "Louisville rep", (3, 2): "Parts", (0, 1): "Duty phone", (1, 1): "", (2, 1): "Service desk" if p.nr == 3 else "Delivery", (3, 1): "Yard", (0, 0): "Columbus rep" if p.nr == 3 else "Parts", (1, 0): "Sales manager" if p.nr == 3 else "Billing", (2, 0): "Yard"}
PW, PH, PT = .86, .185, .022
for (c, r), s in NAMES.items():      # each plate stands above its hole; the one under the peach card stays away, the card would only hide half of it
    if (c, r) == (1, 1) or r >= NR: continue
    q = S.rounded_slab(PW, PH, PT, r=.022, bevel=.005, seg=6, mat=brass, name="plate"); bpy.context.view_layer.update()
    w = T.words(s, "inter-600", cap=.079, depth=.006, chamfer=.0015, track=.004, align="center", mat=ink); T.shift(w, 0, -.0385, PT / 2); T.cut(q, w)
    tilt = math.radians(float(rng.normal(0, .22))); N = Matrix.Translation((X(c) + HW / 2, .010 - PT / 2, Z(r) + HH + RA / 2 - .004)) @ Matrix.Rotation(tilt, 4, "Y") @ Matrix.Rotation(math.pi / 2, 4, "X"); q.matrix_world = N; O.append(q)
    for e in (-1, 1): k = T.screw(.016, screwm, turn=float(rng.uniform(0, 180)), dome=.4); k.matrix_world = N @ Matrix.Translation((e * (PW / 2 - .034), 0, PT / 2)); O.append(k)
# what the brass sees: flat plates mirror the white table and turn to cream, so a striped flag stands before the cabinet, seen in reflections only; one stripe per plate
mt, nn, ll = S._mat("flag"); tc = nn.new("ShaderNodeTexCoord"); sx = nn.new("ShaderNodeSeparateXYZ"); ll.new(tc.outputs["Object"], sx.inputs[0])
def mth(op, a, b=0.0):
    q = nn.new("ShaderNodeMath"); q.operation = op
    for i, v in enumerate((a, b)): ll.new(v, q.inputs[i]) if hasattr(v, "node") else setattr(q.inputs[i], "default_value", v)
    return q.outputs[0]
phase = mth("MULTIPLY", mth("ADD", mth("ADD", sx.outputs[0], mth("MULTIPLY", sx.outputs[2], .22)), -(X(0) + HW / 2 - .80 + p.ph + .22 * 2.2)), 2 * math.pi / PX); wavef = mth("POWER", mth("ADD", .5, mth("MULTIPLY", mth("COSINE", phase), .5)), 1.6)
em = nn.new("ShaderNodeEmission"); ll.new(mth("ADD", .16, mth("MULTIPLY", wavef, p.gl)), em.inputs[1]); em.inputs[0].default_value = (1, .97, .95, 1); om = nn.new("ShaderNodeOutputMaterial"); ll.new(em.outputs[0], om.inputs[0])
flag = T.mesh([(-6, -1.5, -3), (9, -1.5, -3), (9, -1.5, 6), (-6, -1.5, 6)], [(0, 1, 2, 3)], mt, "flag", smooth=False); O.append(flag)
for a in ("camera", "diffuse", "shadow", "transmission", "volume_scatter"): setattr(flag, "visible_" + a, False)
# ---- the cards. A card lies on the shelf or on the one below it; the last one sticks out so far that it tips until its rear end meets the ceiling.
CW, CL, CT = 1.0, 1.0 * 1560 / 1040, .010; stock = [T.paper(ART + f"c{k}.png", f"card{k}", tooth=.6) for k in range(1, 6)]; plain = T.paper(color=(.79, .78, .775), name="plain", tooth=.6)
FILL = {(0, 3): 3, (1, 3): 7, (2, 3): 2, (3, 3): 7, (0, 2): 4, (2, 2): 9, (3, 2): 4, (0, 1): 2, (1, 1): 3, (2, 1): 4, (3, 1): 5, (0, 0): 6, (1, 0): 2, (2, 0): 3}
for (c, r), n in FILL.items():
    if r >= NR: continue
    z = Z(r)
    for k in range(n):
        o = T.sheet(CW, CL, stock[int(rng.integers(5))] if k == n - 1 else plain, thick=CT, r=.03, bow=float(rng.uniform(-.004, .016)), wave=.004, seed=int(rng.integers(999)), n=26, name="card"); y = float(rng.uniform(.03, .16)) if k < n - 1 else float(rng.uniform(.02, .06)); a = float(rng.normal(0, 1.3)); z += CT + float(rng.uniform(.001, .009)) + (.022 if k == n - 1 else 0)
        if (c, r, k) == (2, 2, 8): y, a = -.10, 3.0
        if (c, r, k) == (0, 2, 3): y, a = -.05, -2.4
        o.matrix_world = Matrix.Translation((X(c) + HW / 2 + float(rng.uniform(-.035, .035)), y + CL / 2, z)) @ Matrix.Rotation(math.radians(a), 4, "Z"); O.append(o)
h = T.paper(ART + "peach.png", "peach card", tooth=.6); mix = [n for n in h.node_tree.nodes if n.type == "MIX" and n.blend_type == "MULTIPLY"][0]; tint = h.node_tree.nodes.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.blend_type = "MULTIPLY"; tint.inputs[0].default_value = 1; img = mix.inputs[6].links[0].from_socket; h.node_tree.links.new(img, tint.inputs[6]); tint.inputs[7].default_value = (*pc, 1); h.node_tree.links.new(tint.outputs[2], mix.inputs[6])
o = T.sheet(CW, CL, h, thick=.013, r=.03, wave=.006, bow=.012, seed=3, n=60, name="peach"); IN = CL - p.out; ang = math.asin(min(.9, (HH - .03) / IN))
o.matrix_world = Matrix.Translation((X(1) + HW / 2 + .02, .012, Z(2) + .012)) @ Matrix.Rotation(ang, 4, "X") @ Matrix.Rotation(math.radians(-2.2), 4, "Z") @ Matrix.Translation((0, CL / 2 - p.out, 0)); O.append(o); PEACHCARD = o.matrix_world.copy()
for m in stock + [plain, h]:
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .06; b.inputs["Sheen Weight"].default_value = 0
    for n in list(m.node_tree.nodes):      # pale fibers over black ink make it grey: they stay in the relief only
        if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0
for o in O: o.matrix_world = TURN @ o.matrix_world
if p.bk: T.box(st, "window", 196, 44, 2.6, 1.0, 1.8, (240, 238, 255), p.bk, hard="left", falloff=.6)
tgt = TURN @ Vector((p.tx, 0, p.tz)); foc = TURN @ PEACHCARD @ Vector((0, -CL / 2 + .45, 0)); T.cam(j.kind, tgt, p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
print("left edge", T.where(TURN @ Vector((0, 0, TOP))), T.where(TURN @ Vector((0, 0, 0))), "card", T.where(foc), "holes", [T.where(TURN @ Vector((X(c) + HW / 2, 0, Z(2) + HH / 2))) for c in range(3)])
T.finish(j.path, st)
