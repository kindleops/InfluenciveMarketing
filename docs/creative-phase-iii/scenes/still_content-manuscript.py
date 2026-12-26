"""A heavy manuscript: the first page under an editor's pencil, one sentence underlined in peach, the black pencil that did it lying across the page.
run.sh scenes/still_content-manuscript.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("content-manuscript", el=42, az=-8, h=2.25, ax=.85, ay=.522, lens=85, blur=4.2, roll=0, sun=1, shade=.115, sel=21, saz=-136, soft=1.8, warm=.5, blush=1, cool=1.35, boxes=1, turn=-8, n=62, pang=-104, px=.12, py=-.01, seed=3, tx=0, ty=0, curl=1, r=.082, tone=.76)
if j.kind == "tall": vars(j.p).update(dict(h=2.85, ax=.81, ay=.645, turn=-6) | j.given)
p = j.p; j.spp = min(j.spp, 26); st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool)
PW, PH = 2.6, 3.36; rng = np.random.default_rng(int(p.seed)); art = T.paper(T.TEX + "content-manuscript/page.png", "page", tooth=.8); plain = T.paper(color=(.80, .795, .785), name="plain", tooth=.8)
for m in (art, plain):      # ink stays black: no sheen over it; the stock is a warm ivory, a step below the table
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .06; b.inputs["Sheen Weight"].default_value = 0
    for n in list(m.node_tree.nodes):      # pale fibers over black ink make it grey: they stay in the relief only
        if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0
    g = next(n for n in m.node_tree.nodes if n.type == "MIX" and n.blend_type == "MULTIPLY"); q = m.node_tree.nodes.new("ShaderNodeMix"); q.data_type = "RGBA"; q.blend_type = "MULTIPLY"; q.inputs[0].default_value = 1; q.inputs[7].default_value = (p.tone, p.tone * .955, p.tone * .90, 1)
    to = [l.to_socket for l in g.outputs[2].links]; m.node_tree.links.new(g.outputs[2], q.inputs[6]); [m.node_tree.links.new(q.outputs[2], t) for t in to]
UX, UY = 1611 / 1000 - PW / 2, PH / 2 - 2165 / 1000      # where the peach line ends, on the page
M = Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation((-UX, -UY, 0)); z = 0.0; drift = np.zeros(2)
for k in range(int(p.n)):
    last = k == p.n - 1; t = .0085; o = T.sheet(PW, PH, art if last else plain, thick=t, wave=.004 if not last else .010, seed=k + 5, n=150 if last else 40, lift=None, name="page"); z += t + float(rng.uniform(.0005, .0035)); drift = drift * .8 + rng.normal(0, .009, 2); a = float(rng.normal(0, .35)); d = drift + rng.normal(0, .007, 2)
    if k in (int(p.n * .3), int(p.n * .62)): a += 1.5; d = d + (-.035, .01)
    if k == p.n - 2: a, d = -1.1, d + (-.02, -.03)
    if last:
        a, d = 0, np.zeros(2)
        def curl(q):   # the corner that a thumb has turned over for a week: lower left, and a slow swell along the left edge
            x, y = q[:, 0] + PW / 2, q[:, 1] + PH / 2; s = np.clip((1.15 - (x * .85 + y * .62)) / 1.15, 0, 1); q = q.copy(); q[:, 2] += p.curl * (.30 * s ** 2.2 + .030 * np.clip(1 - x / .7, 0, 1) ** 2 * (1 + np.sin(y * 1.7))); q[:, 0] += .10 * s ** 2.4 * p.curl; q[:, 1] += .07 * s ** 2.4 * p.curl; return q
        T.bend(o, curl)
    elif k > p.n - 6:
        f = (k - (p.n - 6)) / 5 * .55
        def soft(q, f=f): x, y = q[:, 0] + PW / 2, q[:, 1] + PH / 2; s = np.clip((1.15 - (x * .85 + y * .62)) / 1.15, 0, 1); q = q.copy(); q[:, 2] += f * .22 * s ** 2.2; return q
        T.bend(o, soft)
    o.matrix_world = M @ Matrix.Translation((d[0], d[1], z)) @ Matrix.Rotation(math.radians(a), 4, "Z")
ZT = z + .010
# ---- the pencil: a hexagon in black lacquer, sharpened with a knife-clean cone, a peach lead
R = p.r; L = 7 * R / .28 * 1.0; NA = 144
lac = T.Hand("black lacquer", color=(.0012, .0012, .0018), rough=.5, spec=.05, coat=.35, coat_rough=.07).m; h = T.Hand("cedar", rough=.62, spec=.25); g = h.noise(1.0, 4, .6, .3, h.at((6, 70, 70))); h.set(color=h.mix(h.range(g, .35, .7, 0, 1), (.62, .40, .24), (.44, .25, .13)), normal=h.bump(h.noise(1.0, 3, .6, 0, h.at((20, 260, 260))), .002, .4)); wood = h.m
lit = T.STUDIO["lit"]; pc = tuple(float(v) for v in np.clip(np.array(T.unfilm((246, 166, 132))) / lit, 0, .92)); h = T.Hand("lead", color=pc, rough=.55, spec=.3); lead = h.m; gold = T.brass("foil", rough=.2)
LEAD = .30 * R; CONE = 4.0 * R; ss = np.unique(np.concatenate([np.linspace(0, .10 * R, 5), np.linspace(.1 * R, CONE * 1.02, 170), np.linspace(CONE * 1.02, CONE * 1.02 + 34 * R, 40)])); th = np.linspace(0, 2 * math.pi, NA, endpoint=False)
hexr = R * math.cos(math.pi / 6) / np.cos((th + math.pi / 6) % (math.pi / 3) - math.pi / 6); hexr = np.minimum(hexr, R * .968); V, F = [], []
for s in ss:
    c = .055 * R + s * (R * 1.0 - .055 * R) / CONE if s > .10 * R else .055 * R * math.sqrt(max(1 - (1 - s / (.10 * R)) ** 2, 0)) + s * .02; r = np.minimum(hexr, c); V.append(np.stack([np.full(NA, s), r * np.cos(th), r * np.sin(th)], 1))
for a in range(len(ss) - 1):
    for i in range(NA): k = (i + 1) % NA; F.append((a * NA + i, a * NA + k, (a + 1) * NA + k, (a + 1) * NA + i))
V = np.concatenate(V); pen = T.mesh(V, [f[::-1] for f in F], lac, "pencil", sharp=26)
cone = lambda c: .055 * R + c[:, 0] * (R - .055 * R) / CONE
T.paint(pen, wood, lambda c, n: (np.hypot(c[:, 1], c[:, 2]) >= cone(c) * .985) & (c[:, 0] < CONE * 1.01)); T.paint(pen, lead, lambda c, n: (np.hypot(c[:, 1], c[:, 2]) < LEAD) & (c[:, 0] < CONE * .5))
# it lies on two of its faces' edge: the tip hangs a little above the paper
flat = R * math.cos(math.pi / 6); PEN = M @ Matrix.Translation((UX + p.px, UY + p.py, ZT + flat)) @ Matrix.Rotation(math.radians(p.pang), 4, "Z") @ Matrix.Rotation(math.radians(30), 4, "X"); pen.matrix_world = PEN
foc = M @ Vector((UX - .5, UY + .15, ZT)); T.cam(j.kind, M @ Vector((UX + p.tx, UY + p.ty, ZT)), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=foc, blur=p.blur, roll=p.roll)
w = lambda x, y: T.where(M @ Vector((x, y, ZT))); print("corners bl br tl tr", w(-PW / 2, -PH / 2), w(PW / 2, -PH / 2), w(-PW / 2, PH / 2), w(PW / 2, PH / 2), "line end", w(UX, UY), "text left", w(.36 - PW / 2, UY), "pile", round(z, 2), "pencil tip/end", T.where(PEN @ Vector((0, 0, 0))), T.where(PEN @ Vector((CONE + 34 * R, 0, 0))))
T.finish(j.path, st)
