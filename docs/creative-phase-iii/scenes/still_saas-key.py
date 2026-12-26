"""The left end of a dark keyboard, macro: satin caps, and one wide key lit from within in peach, engraved "Release".
run.sh scenes/still_saas-key.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("saas-key", el=33, az=18, h=2.2, ax=.64, ay=.62, tx=1.1, ty=0, lens=85, blur=9, key=.8, pool=.35, back=.14, warm=.35, boxes=1, roll=-8.5, glow=1, rough=.34, pel=36, paz=184, pk=.55, ph=.62, pw=2.0, ek=.7, lk=1, lel=78, spill=2.4, leg=1, lx=0)
if j.kind == "tall": vars(j.p).update(dict(h=3.1, ax=.54, ay=.765, tx=1.25, az=14, el=36) | j.given)
if j.near: vars(j.p).update(dict(az=60, el=19, h=1.4, ax=.70, ay=.58, roll=0, gx=1.125, gz=.58, ox=1.3, oy=-.1, oz=.58, key=.04, pool=.04, leg=.5) | (dict(az=56, h=2.0, ax=.52, ay=.62) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=0, crop=j.crop)
T.lamp(st, "back", 165, 15, 2.6, 2.4, .5, (150, 152, 240), .7 * p.back)
T.box(st, "panel", p.paz, p.pel, 2.6, p.pw, p.ph, (214, 214, 252), 1.9 * p.pk, hard="left", falloff=.95); T.box(st, "line", 8, p.lel, 2.4, 3.6, .20, (214, 214, 252), 3.2 * p.lk, hard="left", falloff=.8); T.box(st, "edge", -70, 46, 2.4, .9, 2.2, (214, 214, 252), 2.2 * p.ek, hard="left", falloff=.7)
# ---- finishes
cap = T.Hand("cap", color=(.0095, .0095, .0120), spec=.46); cap.set(rough=cap.range(cap.noise(2.2, 3), .3, .7, p.rough - .02, p.rough + .03), normal=cap.bump(cap.noise(210, 3, .6), .0011, .45)); cap = cap.m; silver = T.Hand("legend", color=(.09, .09, .11) if j.near else (.50, .50, .60), rough=.7, spec=.2, emit=(.30, .31, .52), emit_k=.10 * p.leg).m; ink = T.ink("fill", (.006, .003, .0026)); wall = T.Hand("wall", color=(.05, .015, .01), rough=.6, spec=.1, emit=T.unfilm((52, 25, 21)), emit_k=1.0).m
case = T.brushed_steel("case", "blasted", (.040, .040, .050), .30); well = T.satin_black("well", (.004, .004, .005), .6)
def lit():
    """Frosted resin over a lamp: brightest above the lamp and low on the walls, a cool gloss on top."""
    h = T.Hand("lit", color=(.32, .13, .07), rough=.32, spec=.5); xyz = [h.node("SeparateXYZ", out=i, Vector=h.at()) for i in range(3)]
    r = h.math("SQRT", h.math("ADD", h.math("MULTIPLY", h.math("MULTIPLY", xyz[0], .62), h.math("MULTIPLY", xyz[0], .62)), h.math("MULTIPLY", xyz[1], xyz[1]))); core = h.range(r, 0, .72, 1, 0); foot = h.range(xyz[2], 0, .40, 1, .0); face = h.node("LayerWeight", Blend=.5, out=1)
    edge, mid, hot = (T.unfilm(c) for c in ((196, 108, 72), (244, 170, 130), (255, 226, 192))); glow = h.math("ADD", h.math("MULTIPLY", core, .86), h.math("MULTIPLY", h.noise(3, 3, .5), .16)); col = h.mix(h.range(glow, .55, 1.0, 0, 1), h.mix(h.range(glow, .02, .72, 0, 1), edge, mid), hot); col = h.mix(h.math("MULTIPLY", foot, .55), col, hot)
    seen = h.node("LightPath"); return h.set(color=(.20, .10, .07), emit=col, emit_k=h.math("MULTIPLY", h.range(seen, 0, 1, p.spill, 1, False), p.glow), coat=.45, coat_rough=.11, rough=.4, normal=h.bump(h.noise(300, 3), .0008, .3)).m
peach = lit()
# ---- one cap: walls that lean in, a round shoulder, a shallow trough on top; words are cut through the true surface
def keycap(w, words=None, size=.15, mat=cap, fill=silver, at=(0, 0), tilt=0, H=.40, font="inter-500", where="tl", dish=.034, seed=0):
    d, R = 1.0, .10; hw, hd = w / 2 - .028, d / 2 - .028; iw, idp = w / 2 - .125, d / 2 - .135; oy = .025      # foot and top; the top sits a little to the back
    f = lambda x, y: H - dish * (1 - (x / iw) ** 2 * np.where(abs(np.asarray(x)) <= iw, 1, 1)) - .010 * (1 - ((y - oy) / idp) ** 2)
    nc, sh = 10, 7; ang = np.concatenate([np.linspace(q * 90, q * 90 + 90, nc + 1)[:] for q in range(4)]); 
    def ring(a, b, r):      # a rounded rectangle, with points on the long sides too
        out = []; C = [(a - r, b - r), (r - a, b - r), (r - a, r - b), (a - r, r - b)]
        for q, (cx, cy) in enumerate(C):
            t = np.radians(np.linspace(q * 90, q * 90 + 90, nc + 1)); arc = np.stack([cx + r * np.cos(t), cy + r * np.sin(t)], 1); out.append(arc); nx = C[(q + 1) % 4]; e = np.array([nx[0] + r * math.cos(t[-1]), nx[1] + r * math.sin(t[-1])]); n = 24 if q in (0, 2) else 12; s = np.linspace(0, 1, n + 1)[1:-1, None]; out.append(arc[-1] * (1 - s) + e * s)
        return np.concatenate(out)
    V, n = [], None
    rows = [(0, 0, 0)] + [(k, None, None) for k in np.linspace(.12, .88, 6)]
    foot, top = ring(hw, hd, .07), ring(iw, idp, R) + (0, oy); zt = f(top[:, 0], top[:, 1]); n = len(foot); rs = .055      # shoulder
    out = top - (0, oy); lean = foot - top; ln = np.hypot(*lean.T); u = lean / ln[:, None]; slope = np.arctan2(ln - rs, zt)      # walls run from the foot to the shoulder
    for t in np.linspace(0, 1, 7): V.append(np.column_stack([foot * (1 - t) + (top + u * rs) * t, (zt - rs) * t]))
    for t in np.linspace(0, math.pi / 2, sh + 1)[1:-1]: V.append(np.column_stack([top + u * (rs * math.cos(t))[..., None] if False else top + u * rs * math.cos(t), zt - rs + rs * math.sin(t)]))
    N = 14
    for k in range(N + 1):      # the trough: rings that shrink to the middle line
        g = 1 - k / N; r2 = np.column_stack([top[:, 0] * (g if w < 1.2 else 1 - (1 - g) * idp / iw * .98), (top[:, 1] - oy) * g + oy]); V.append(np.column_stack([r2, f(r2[:, 0], r2[:, 1])]))
    F = []; m = len(V)
    for a in range(m - 1): F += [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for i in range(n)]
    F.append(tuple(range(n - 1, -1, -1))); o = T.mesh(np.concatenate(V), F, mat, "cap", sharp=0); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set("use_smooth", np.ones(len(o.data.polygons), bool)); o.data.update()
    vn = {tuple(np.round(v.co, 4)): tuple(v.normal) for v in o.data.vertices}
    crisp = lambda c: (-(f(c[0] + 1e-4, c[1]) - f(c[0] - 1e-4, c[1])) / 2e-4, -(f(c[0], c[1] + 1e-4) - f(c[0], c[1] - 1e-4)) / 2e-4, 1.0); inner = lambda c: abs(c[0]) < iw - .02 and abs(c[1] - oy) < idp - .02 and abs(c[2] - f(c[0], c[1])) < 2e-4
    for v in o.data.vertices:
        if inner(v.co): vn[tuple(np.round(v.co, 4))] = tuple(np.array(crisp(v.co)) / np.linalg.norm(crisp(v.co)))
    if words:
        t = T.words(words, font, cap=size, depth=.008 if size > .2 else .006, chamfer=.0035 if size > .2 else .002, track=-.004 if size > .2 else .004, align="center" if where == "c" else "left", mat=fill)
        T.shift(t, *((0, oy - size * .5) if where == "c" else (-iw + .075, oy + idp - .075 - size) if where == "tl" else (-iw + .085, oy - size * .5))); T.bend(t, lambda a: np.column_stack([a[:, 0], a[:, 1], a[:, 2] + f(a[:, 0], a[:, 1])])); T._clear(t); T._proud(t)
        if size > .2: T.paint(t, wall, lambda c, n: abs(n[:, 2]) < .93)
        b = o.modifiers.new("cut", "BOOLEAN"); b.operation = "DIFFERENCE"; b.solver = "MANIFOLD"; b.material_mode = "TRANSFER"; b.object = t; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(t)
        L = len(me.loops); vi = np.empty(L, np.int32); me.loops.foreach_get("vertex_index", vi); tot = np.array([q.loop_total for q in me.polygons]); mi = np.repeat([q.material_index for q in me.polygons], tot); fn = np.repeat([tuple(q.normal) for q in me.polygons], tot, 0); co = np.array([tuple(v.co) for v in me.vertices]); res = fn.copy(); own = {}
        e = 1e-4; from mathutils.kdtree import KDTree; keys = list(vn); kd = KDTree(len(keys)); [kd.insert(q, i) for i, q in enumerate(keys)]; kd.balance()
        def near(c): q = kd.find(Vector(c)); return vn[keys[q[1]]] if q[2] < 4e-4 else None      # rounding must not lose a corner of the shoulder
        for i, c in enumerate(co): own[i] = near(c) or tuple(np.array((-(f(c[0] + e, c[1]) - f(c[0] - e, c[1])) / (2 * e), -(f(c[0], c[1] + e) - f(c[0], c[1] - e)) / (2 * e), 1.0)))
        k = mi == 0; res[k] = [own[i] for i in vi[k]]; res /= np.linalg.norm(res, axis=1)[:, None]
        for a in ("custom_normal",):
            if me.attributes.get(a): me.attributes.remove(me.attributes[a])
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.normals_split_custom_set([tuple(x) for x in res]); me.update()
    g = np.random.default_rng(seed + 11); a = g.uniform(-1, 1, 4); o.matrix_world = Matrix.Translation((at[0] + a[0] * .004, at[1] + a[1] * .004, .20 + a[2] * .004)) @ Matrix.Rotation(math.radians(tilt), 4, "X") @ Matrix.Rotation(math.radians(a[3] * .5), 4, "Z"); return o
# ---- the board: rows as on a real one, the lit key where the left shift is
ROWS = [(3, -7, [(1, "`"), (1, "1"), (1, "2"), (1, "3"), (1, "4"), (1, "5"), (1, "6"), (1, "7")]), (2, -4, [(1.5, "Tab"), (1, "Q"), (1, "W"), (1, "E"), (1, "R"), (1, "T"), (1, "Y")]), (1, 0, [(1.75, "Caps"), (1, "A"), (1, "S"), (1, "D"), (1, "F"), (1, "G"), (1, "H")]), (0, 4, [(2.25, "Release"), (1, "Z"), (1, "X"), (1, "C"), (1, "V"), (1, "B")]), (-1, 6, [(1.25, "Ctrl"), (1.25, "Alt"), (1.25, "Cmd"), (6.25, None)])]
seed = 0
for y, tilt, keys in ROWS:
    x = 0
    for w, s in keys:
        seed += 1; lit_ = s == "Release"
        keycap(w, s, .235 if lit_ else .125 if s and len(s) > 1 else .165, peach if lit_ else cap, ink if lit_ else silver, (x + w / 2, y), tilt, font="inter-600" if lit_ else "inter-500", where="c" if lit_ else "tl", seed=seed); x += w
W, D = 9.0, 5.0; M = .17; x0, x1, y0, y1 = -M, W, -1.5 - M, 3.5 + M; box = S.rounded_slab(x1 - x0, y1 - y0, .40, r=.16, bevel=.022, mat=case, name="case", loc=((x0 + x1) / 2, (y0 + y1) / 2, .20)); hole = S.rounded_slab(W + .8, D + .03, .6, r=.05, bevel=0, mat=well, name="hole", loc=((W + .8) / 2 - .015, 1.0, .43)); T.cut(box, hole)
T.cam(j.kind, Vector((p.gx, p.gy, p.gz)) if j.near else (p.tx, p.ty, .5), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=Vector((p.ox, p.oy, p.oz)) if j.near else (.95, -.1, .58), blur=p.blur, roll=p.roll)
print("release", T.where((1.125, 0, .58)), "corner", T.where((x0, y0, .4)), T.where((x0, y1, .4)))
T.finish(j.path, st)
