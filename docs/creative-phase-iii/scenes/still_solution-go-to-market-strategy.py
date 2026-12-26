"""The launch as an orchestra score: four staves, two weeks written, the rest still empty; a white baton with a peach grip lies across it.
run.sh scenes/still_solution-go-to-market-strategy.py [wide|tall] [sketch|proof|final] [key=value …]   units: 1000 px of the artwork are 1"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("solution-go-to-market-strategy", el=35, az=-3, h=2.58, ax=.445, ay=.215, cx=.0, cy=.35, lens=60, blur=3.2, roll=0, sun=1, shade=.115, sel=20, saz=-128, soft=1.6, warm=.5, blush=1, cool=1.35, boxes=1, turn=9, n=9, tone=.68, gx=.20, gy=2.72, ga=22, gs=1.15, curl=.12, fx=.9, fy=1.5)
if j.kind == "tall": vars(j.p).update(dict(h=3.15, ax=.10, ay=.285, turn=8, az=1, el=41, gx=.26, gy=2.66, ga=26) | j.given)
p = j.p; st = T.morning(j.w, j.h, min(j.spp, 30), size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool)
PW, PH = 3.6, 2.9; rng = np.random.default_rng(3); art = T.paper(T.TEX + "solution-go-to-market-strategy/score.png", "page", tooth=.9); plain = T.paper(color=(.80, .795, .785), name="plain", tooth=.9)
for m in (art, plain):      # as on the manuscript: ink stays black, the stock is a warm ivory one step below the table
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .06; b.inputs["Sheen Weight"].default_value = 0
    for n in list(m.node_tree.nodes):
        if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0
    g = next(n for n in m.node_tree.nodes if n.type == "MIX" and n.blend_type == "MULTIPLY"); q = m.node_tree.nodes.new("ShaderNodeMix"); q.data_type = "RGBA"; q.blend_type = "MULTIPLY"; q.inputs[0].default_value = 1; k = p.tone / (1 if m is art else .80); q.inputs[7].default_value = (k, k * .965, k * .915, 1)
    to = [l.to_socket for l in g.outputs[2].links]; m.node_tree.links.new(g.outputs[2], q.inputs[6]); [m.node_tree.links.new(q.outputs[2], t) for t in to]
pg = lambda x, y, z=0.0: Vector((x - PW / 2, PH / 2 - y, z))      # a place on the page, in units from its upper left corner
M = Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation(-pg(0, 0))      # the page's upper left corner stands on the origin
cloth = T.weave("book cloth", color=(.002, .002, .004), thread=.0105, twill=False, sheen=0); next(n for n in cloth.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Specular IOR Level"].default_value = .03; bd = T.sheet(PW + .22, PH + .20, cloth, thick=.050, r=.03, wave=0, name="board", n=60); bd.matrix_world = M @ Matrix.Translation((.01, 0, 0)); z = .052
def curl(o, k):      # the lower left corner has been turned over often; the left edge swells a little
    def f(q): x, y = q[:, 0] + PW / 2, q[:, 1] + PH / 2; s = np.clip((1.05 - (x * .80 + y * .75)) / 1.05, 0, 1); q = q.copy(); q[:, 2] += k * (.27 * s ** 2.2 + .020 * np.clip(1 - x / .6, 0, 1) ** 2 * (1 + np.sin(y * 2.1))); q[:, 0] += k * .09 * s ** 2.4; q[:, 1] += k * .07 * s ** 2.4; return q
    return T.bend(o, f)
for k in range(int(p.n)):
    last = k == p.n - 1; t = .0095; o = T.sheet(PW, PH, art if last else plain, thick=t, wave=.030 if last else .004, seed=k + 5, n=170 if last else 50, name="page"); a = 0 if last else float(rng.normal(0, .32)); d = np.zeros(2) if last else rng.normal(0, .011, 2)
    if last: curl(o, p.curl)
    elif k >= p.n - 4: curl(o, p.curl * (.18, .36, .58)[k - int(p.n) + 4])
    o.matrix_world = M @ Matrix.Translation((d[0], d[1], z)) @ Matrix.Rotation(math.radians(a), 4, "Z"); z += t + float(rng.uniform(.001, .004))
ZT = z + .008
# ---- the baton: a turned grip in peach lacquer, a white shaft that thins to a point
pts = np.array([(0, .0), (.030, .004), (.052, .022), (.066, .058), (.071, .105), (.068, .165), (.058, .235), (.044, .310), (.032, .380), (.0245, .440), (.0215, .480)]); u = np.linspace(0, len(pts) - 1, 90)
def cr(u): i = np.clip(u.astype(int), 0, len(pts) - 2); f = (u - i)[:, None]; E = np.concatenate([[pts[0] * (-1, 1)], pts, [2 * pts[-1] - pts[-2]]]); a, b, c, d = E[i], E[i + 1], E[i + 2], E[i + 3]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)
pr = cr(u); pr[0] = (0, 0); prof = [(max(0, float(r)) * p.gs, float(y) * p.gs, 0) for r, y in pr]; e = .480 * p.gs
grip = T.lathe(prof + [(.0150 * p.gs, e + .003, 0), (0, e + .003, 0)], T.enamel("grip", color=(244, 176, 150), rough=.42, gloss=.25), bevel=0, seg=160, name="grip")
black = T.lacquer("ferrule", (.004, .004, .005), .3); fer = T.lathe([(0, e - .01), (.0200 * p.gs, e - .01), (.0195 * p.gs, e + .035), (0, e + .035)], black, bevel=.003, seg=96)
white = T.Hand("white lacquer", color=(.78, .765, .74), rough=.35, spec=.4, coat=.6, coat_rough=.08).m; LS = 2.55; shaft = T.lathe([(0, e), (.0150 * p.gs, e), (.0062, LS - .02), (.004, LS), (0, LS)], white, bevel=.002, seg=64, name="shaft")
dn = math.asin((.071 * p.gs - .006) / (LS - .1 * p.gs)); B = M @ Matrix.Translation(pg(p.gx, p.gy, ZT + .071 * p.gs + .105 * p.gs * math.sin(dn))) @ Matrix.Rotation(math.radians(p.ga), 4, "Z") @ Matrix.Rotation(math.pi / 2 + dn, 4, "Y")
for o in (grip, fer, shaft): o.matrix_world = B
w = lambda x, y: T.where(M @ pg(x, y, ZT)); T.cam(j.kind, M @ pg(p.cx, p.cy, ZT), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=M @ pg(p.fx, p.fy, ZT), blur=p.blur, roll=p.roll)
print("page tl tr bl", w(0, 0), w(PW, 0), w(0, PH), "board bl", T.where(M @ pg(-.10, PH + .10, .05)), "title", w(.19, .33), "names", w(.2, .82), w(.2, 2.3), "bars", w(1.10, .72), w(1.86, .72), w(2.62, .72), "grip", T.where(B @ Vector((0, 0, .1))), "tip", T.where(B @ Vector((0, 0, LS))))
T.finish(j.path, st)
