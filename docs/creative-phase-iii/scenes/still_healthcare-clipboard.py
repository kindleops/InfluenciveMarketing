"""A clinic's intake clipboard: black lacquered board, bent steel clip engraved "Location 3", the form of the page's booking request, one box ticked in peach, a pen on a ball chain.
run.sh scenes/still_healthcare-clipboard.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("healthcare-clipboard", el=40, az=-12, h=1.96, ax=.72, ay=.565, lens=85, blur=5, turn=-10, sun=1, shade=.12, sel=22, saz=-128, soft=1.8, warm=.5, blush=.8, cool=1.35, boxes=1, tx=0, ty=.35, tone=.80, px=.53, py=-.60, pang=81, nb=2.2, naz=104, nel=50, nw=1.0, nh=1.4)
if j.kind == "tall": vars(j.p).update(dict(h=2.75, ax=.62, ay=.64, turn=-5, az=-10, ty=.35) | j.given)
if j.near: vars(j.p).update(dict(az=-40, el=22, h=1.9, ax=.73, ay=.5, gy=1.5, gz=.15, oy=1.45, oz=.1, saz=-124, sel=16, turn=-10) | (dict(h=1.95, ax=.49, nel=42, nb=1.4) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; j.spp = min(j.spp, 28)
st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool)
rad = math.radians; M = Matrix.Rotation(rad(p.turn), 4, "Z")
def ivory(m, tone):      # as in still_content-manuscript.py: no fibers and no sheen over the ink; a stock one step below the table
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .06; b.inputs["Sheen Weight"].default_value = 0
    for n in list(m.node_tree.nodes):
        if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0
    g = next(n for n in m.node_tree.nodes if n.type == "MIX" and n.blend_type == "MULTIPLY"); q = m.node_tree.nodes.new("ShaderNodeMix"); q.data_type = "RGBA"; q.blend_type = "MULTIPLY"; q.inputs[0].default_value = 1; q.inputs[7].default_value = (tone, tone * .965, tone * .92, 1)
    to = [l.to_socket for l in g.outputs[2].links]; m.node_tree.links.new(g.outputs[2], q.inputs[6]); [m.node_tree.links.new(q.outputs[2], t) for t in to]; return m
art = ivory(T.paper(T.TEX + "healthcare-clipboard/form.png", "form", tooth=.8), p.tone); plain = ivory(T.paper(color=(.80, .795, .785), name="plain", tooth=.8), p.tone)
steel = T.brushed_steel("clip steel", grain="along", rough=.17, lines=.5); shine = T.polished("rod", rough=.09); fill = T.ink()
h = T.Hand("black board", color=(.0022, .0020, .0036), rough=.5, spec=.05, coat=.012, coat_ior=1.5); sm = h.smudge(1.0); h.set(coat_rough=h.math("ADD", h.range(sm, 0, 1, .09, .19), h.math("MULTIPLY", h.scratches(1.0), .10)), coat_normal=h.bump(h.noise(60, 3, .5), .0012, .5)); board = h.m
BW, BH, BT, ZB = 2.30, 3.30, .075, .012; b = S.rounded_slab(BW, BH, BT, r=.15, bevel=.022, seg=14, mat=board); bpy.context.view_layer.update()
T.paint(b, T.Hand('board edge', color=(.0035, .0032, .006), rough=.30, spec=.35, coat=.35, coat_rough=.2).m, lambda c, n: n[:, 2] < .985); z0 = min((b.matrix_world @ v.co).z for v in b.data.vertices); b.matrix_world = M @ Matrix.Translation((0, 0, ZB - z0)) @ b.matrix_world; ZT = ZB + BT
# ---- the sheets under the clip
PW, PH, PY = 2.04, 2.64, 1.36; rng = np.random.default_rng(5); z = ZT; N = 7
for k in range(N):
    last = k == N - 1; t = .006; o = T.sheet(PW, PH, art if last else plain, thick=t, wave=.004, seed=k + 3, n=150 if last else 60, name="page"); f = .45 + .55 * k / (N - 1)
    def curl(q, f=f, e=float(rng.uniform(.7, 1.1))):   # held at the top, free below: the lower left corner has been turned over
        x, y = q[:, 0] + PW / 2, q[:, 1] + PH / 2; s = np.clip((1.0 - (x * .8 + y * .62)) / 1.0, 0, 1); q = q.copy(); q[:, 2] += f * e * (.26 * s ** 2.2 + .022 * np.clip(1 - x / .6, 0, 1) ** 2 * (1 + np.sin(y * 1.9)) * np.clip(2.1 - y, 0, 1)); q[:, 0] += .08 * s ** 2.4 * f; q[:, 1] += .06 * s ** 2.4 * f; return q
    T.bend(o, curl); a = 0 if last else float(rng.normal(0, .45)); d = (0, 0) if last else rng.normal(0, .011, 2)
    if k == 2: a, d = -1.2, (.02, -.03)
    o.matrix_world = M @ Matrix.Translation((d[0], d[1] + PY - PH / 2, z)) @ Matrix.Rotation(rad(a), 4, "Z"); z += t + float(rng.uniform(.0008, .003))
ZP = z + .002; C = M @ Matrix.Translation((0, PY, ZP))      # the clip's own place: on the paper's upper edge
# ---- the clip: one bent plate, wide jaw, narrow lever with a hole, cut and engraved while it is flat
path = np.array([(-.345, .062), (-.318, .018), (-.27, .012), (-.13, .062), (0, .122), (.10, .163), (.20, .182), (.32, .200), (.46, .262), (.58, .345), (.66, .40)]); TH = .026
def spline(P, m=40):
    E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); u = np.linspace(0, 1, m, endpoint=False)[:, None]
    return np.concatenate([.5 * (2 * E[i] + (E[i + 1] - E[i - 1]) * u + (2 * E[i - 1] - 5 * E[i] + 4 * E[i + 1] - E[i + 2]) * u ** 2 + (3 * E[i] - E[i - 1] - 3 * E[i + 1] + E[i + 2]) * u ** 3) for i in range(1, len(P))] + [P[-1:]])
Q = spline(path); D = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]); L = D[-1]; tg = np.gradient(Q, D, axis=0); tg /= np.hypot(*tg.T)[:, None]
J, K = .74, .33
def half(s):
    e = np.clip((s - .37) / .20, 0, 1); w = J + (K - J) * (e * e * (3 - 2 * e)); r = .07
    if s < r: w = J - r + math.sqrt(max(r * r - (r - s) ** 2, 0))
    r = .24
    if s > L - r: w = K - r + math.sqrt(max(r * r - (r - (L - s)) ** 2, 0))
    return w
ss = np.unique(np.concatenate([.07 * (1 - np.cos(np.linspace(0, math.pi / 2, 9))), np.linspace(.07, L - .24, 70), L - .24 * (1 - np.cos(np.linspace(0, math.pi / 2, 13)))])); us = np.linspace(-1, 1, 61); R, U = len(ss), len(us)
V = [(u * half(s), s, zz) for zz in (TH / 2, -TH / 2) for s in ss for u in us]; F = []; n = R * U
for a in range(R - 1):
    for i in range(U - 1): q = a * U + i; F += [(q, q + 1, q + U + 1, q + U), (n + q, n + q + U, n + q + U + 1, n + q + 1)]
rim = [i for i in range(U)] + [a * U + U - 1 for a in range(1, R)] + [(R - 1) * U + i for i in range(U - 2, -1, -1)] + [a * U for a in range(R - 2, 0, -1)]
for a, c in zip(rim, rim[1:] + rim[:1]): F.append((a, n + a, n + c, c))
clip = T.mesh(V, F, steel, "clip")
T.cut(clip, T.lathe([(0, -.1), (.105, -.1), (.105, .1), (0, .1)], steel, bevel=.001, seg=72, name="hole") if False else T.shift(T.lathe([(0, -.1), (.105, -.1), (.105, .1), (0, .1)], steel, bevel=.001, seg=72, name="hole"), 0, L - .27, 0))
T.cut(clip, T.shift(T.words("Location 3", "inter-600", cap=.092, depth=.005, chamfer=.0012, align="center", mat=fill), 0, .165, TH / 2))
def fold(q):
    s = np.clip(q[:, 1], 0, L); c = np.stack([np.interp(s, D, Q[:, i]) for i in (0, 1)], 1); g = np.stack([np.interp(s, D, tg[:, i]) for i in (0, 1)], 1); g /= np.hypot(*g.T)[:, None]; return np.stack([q[:, 0], c[:, 0] - g[:, 1] * q[:, 2], c[:, 1] + g[:, 0] * q[:, 2]], 1)
import bmesh
bm = bmesh.new(); bm.from_mesh(clip.data)      # cut() fills the flat faces with large triangles: divide them again, or the bend becomes a few facets
for s_ in np.linspace(.012, L - .012, 110): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(0, s_, 0), plane_no=(0, 1, 0))
bm.to_mesh(clip.data); bm.free(); T.bend(clip, fold); T.dress(clip, True, 28); clip.matrix_world = C
def plate(P, t, mat, W): m = len(P); return T.mesh([(x, y, zz) for zz in (0, t) for x, y in P], [tuple(range(m - 1, -1, -1)), tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], mat, "plate").__setattr__("matrix_world", W)
ZR = .092; YR = .13; foot = ZT - ZP
q = S.rounded_slab(1.56, .40, .022, r=.05, bevel=.006, mat=steel, name="base"); q.matrix_world = C @ Matrix.Translation((0, .22, foot + .012))
ear = [(-.11, 0), (.11, 0)] + [(.075 * math.cos(a), ZR - foot + .075 * math.sin(a)) for a in np.linspace(0, math.pi, 20)]
for sx in (-1, 1):
    plate(ear, .022, steel, C @ Matrix.Translation((sx * .765 - .011, YR, foot + .012)) @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))))
    r = T.lathe([(0, 0), (.055, 0), (.053, .014), (.036, .034), (0, .042)], shine, bevel=.004, seg=64, name="rivet"); r.matrix_world = C @ Matrix.Translation((sx * .56, .33, foot + .022))
    k = T.spring((sx * .40, 0, 0), (sx * .72, 0, 0), r=.062, wire=.0135, turns=9, mat=shine); k.matrix_world = C @ Matrix.Translation((0, YR, ZR))
    e = T.lathe([(0, -.02), (.034, -.02), (.034, .01), (.022, .026), (0, .030)], shine, bevel=.003, seg=48, name="peen"); e.matrix_world = C @ Matrix.Translation((sx * .775, YR, ZR)) @ Matrix.Rotation(sx * math.pi / 2, 4, "Y")
rod = T.tube([(-.77, 0, 0), (0, 0, 0), (.77, 0, 0)], .026, shine); rod.matrix_world = C @ Matrix.Translation((0, YR, ZR))
# ---- the pen on its chain
PR, PL = .056, 1.30; ph = T.Hand("pen black", color=(.0016, .0016, .0024), rough=.45, spec=.05, coat=.22, coat_rough=.06).m; tip = T.polished("pen steel", rough=.10, bevel=.003)
pen = T.lathe([(0, 0), (.007, 0), (.010, .012), (.016, .015), (.020, .05), (.046, .20), (.050, .205), (.050, .222), (.053, .226), (PR, .25), (PR, PL - .19), (PR - .004, PL - .186), (PR - .004, PL - .176), (PR, PL - .172), (PR, PL - .05), (PR - .012, PL - .012), (.022, PL), (.022, PL + .03), (0, PL + .03)], ph, bevel=.003, seg=96, name="pen")
T.paint(pen, tip, lambda c, n: (c[:, 2] < .2225) | (c[:, 2] > PL - .192))
P = C.inverted() @ M @ Matrix.Translation((p.px, p.py, ZP + PR + .003)) @ Matrix.Rotation(rad(p.pang), 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "Y"); PEN = C @ P; pen.matrix_world = PEN
e = M.inverted() @ PEN @ Vector((0, 0, PL + .03)); cr = .021; zc = ZP + cr + .004; fx, fy = math.cos(rad(p.pang)), math.sin(rad(p.pang)); edge = BW / 2
C2 = [tuple(e), (e.x + fx * .05, e.y + fy * .05, ZP + .045)] + [(x, y, zc) for x, y in ((e.x + .06, e.y + .14), (e.x + .16, e.y + .17), (e.x + .25, e.y + .08), (e.x + .27, e.y - .08), (e.x + .25, e.y - .26), (e.x + .30, e.y - .42))] + [(edge - .10, e.y - .50, ZT + cr + .003), (edge + .01, e.y - .55, ZT + cr + .004), (edge + .10, e.y - .57, ZT * .55), (edge + .20, e.y - .56, cr + .002), (edge + .42, e.y - .50, cr), (edge + .8, e.y - .42, cr), (edge + 1.4, e.y - .44, cr)]
ch = T.chain([M @ Vector(v) for v in C2], cr, shine)
# ---- the camera
if j.near: T.box(st, "bench", p.naz, p.nel, 2.6, p.nw, p.nh, (246, 246, 255), p.nb, hard="left", falloff=.95, at=C @ Vector((0, .2, .1)))      # what the lever sees from here: a window, not the dark of the room
w = lambda x, y, zz=ZP: T.where(M @ Vector((x, y, zz))); T.cam(j.kind, M @ Vector((p.gx, p.gy, ZP + p.gz)) if j.near else M @ Vector((p.tx, p.ty, ZP)), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=M @ Vector((p.ox, p.oy, ZP + p.oz)) if j.near else M @ Vector((-.35, .15, ZP)), blur=p.blur)
print("board bl br tl tr", w(-BW / 2, -BH / 2), w(BW / 2, -BH / 2), w(-BW / 2, BH / 2), w(BW / 2, BH / 2), "tick", w(-.68, -.22), "clip", T.where(C @ Vector((0, -.1, .1))), "lever", T.where(C @ Vector((0, .66, .4))), "pen", T.where(PEN @ Vector((0, 0, 0))), T.where(PEN @ Vector((0, 0, PL))))
T.finish(j.path, st)
