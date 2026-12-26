"""Letterpress in heavy cotton paper, and after the last letter the text cursor: a bar of warm light lying on the sheet. It is the light of the picture.
run.sh scenes/still_web-design-caret.py [wide|tall] [sketch|proof|final] [key=value …]   units: 1 = one em of the type
The small picture in the menu has its own frame, because the panel cuts more off the sides: tall final h=4.2 ay=.60 ax=.80 tag=menu, then 923 x 1200 from the left edge 50."""
import math, json, bpy, numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from lib import sky as S, still as T
j = T.job("web-design-caret", text="Good/tools,/kept", font="news-400", lead=.88, el=45, az=-12, h=2.5, ax=.895, ay=.665, roll=0, lens=85, blur=9, depth=.034, ink=1, lamp=.85, up=.20, reach=1, key=.03, back=.05, near=.05, right=.9, warm=0, tooth=1, fx=-.35, cw=.034, core=1.3, fine=0, x0=.32, x1=.50)
if j.kind == "tall": vars(j.p).update(dict(h=3.15, ax=.915, ay=.73, x0=0, x1=0) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=1.6, key=p.key, pool=0.001, back=p.back, warm=max(p.warm, .001), boxes=.001, crop=j.crop)
bpy.data.objects.remove(st.floor); st.floor = None
# ---- type, drawn once at 700 px per em, then a height map: a die pressed into a soft sheet
M = json.load(open(T.FONTS + "metrics.json"))[p.font]; ppe = 700; lines = p.text.split("/"); F = ImageFont.truetype(T.FONTS + p.font + ".ttf", ppe)
def width(s): return sum(M["adv"][c] for c in s) + sum(M["kern"].get(a + b, 0) for a, b in zip(s, s[1:]))
u = 1.0 if M["adv"]["H"] < 5 else 1 / M.get("upm", 1000); wid = [width(s) * u for s in lines]; W0 = max(wid); mx, my = .45, .75; H0 = (len(lines) - 1) * p.lead
iw, ih = int((W0 + 2 * mx) * ppe), int((H0 + 2 * my + .5) * ppe); im = Image.new("L", (iw, ih), 0); d = ImageDraw.Draw(im); by = (my + .35) * ppe
for i, s in enumerate(lines):   # the last line's baseline is y = 0, the block starts at x = 0
    x = mx
    for a, c in enumerate(s):
        if a: x += M["kern"].get(s[a - 1] + c, 0) * u
        d.text((x * ppe, by + (i) * p.lead * ppe), c, font=F, fill=255, anchor="ls"); x += M["adv"][c] * u
base = by + H0 * ppe
def g(a, s):   # three box blurs make a soft one
    a = np.asarray(a, np.float32)
    for w in (int(round(math.sqrt(4 * s * s + 1))) // 2,) * 3:
        w = max(1, w)
        for ax in (0, 1): c = np.cumsum(np.pad(a, [(w + 1, w) if k == ax else (0, 0) for k in (0, 1)], mode="edge"), axis=ax, dtype=np.float64); n = a.shape[ax]; a = ((np.take(c, range(2 * w + 1, n + 2 * w + 1), ax) - np.take(c, range(0, n), ax)) / (2 * w + 1)).astype(np.float32)
    return a
m = np.asarray(im, np.float32) / 255; tight = g(m, 3.2); shoulder = g(m, 12); wide = g(m, 34)
rng = np.random.default_rng(3); cloud = sum(np.asarray(Image.fromarray(rng.standard_normal((max(2, ih // q), max(2, iw // q))).astype(np.float32)).resize((iw, ih), Image.BICUBIC)) * k for q, k in ((5, .00010), (20, .00024), (150, .0016)))
z = -p.depth * (.74 * np.clip(tight * 1.15 - .075, 0, 1) + .16 * shoulder + .10 * wide) + cloud * (1 - .72 * tight) * p.tooth
# ---- one sheet, fine where the type is
step = p.fine or {"sketch": 1 / 260, "proof": 1 / 420, "final": 1 / 700}[j.q]
fx = np.arange(-mx + .02, W0 + mx - .02, step); fy = np.arange(-(ih - base) / ppe + .02, base / ppe - .02, step)
far = np.array([.05, .12, .25, .5, 1, 2, 4, 9, 20]); X = np.concatenate([fx[0] - far[::-1], fx, fx[-1] + far]); Y = np.concatenate([fy[0] - far[::-1], fy, fy[-1] + far])
ix = np.clip((X + mx) * ppe, 0, iw - 1); iy = np.clip(base - Y * ppe, 0, ih - 1); a, b = ix.astype(int), iy.astype(int); Z = z[np.ix_(b, a)].copy(); tone = m[np.ix_(b, a)]
edge = np.minimum.outer(np.minimum(np.arange(len(Y)), np.arange(len(Y))[::-1]), np.full(len(X), 1e9)); edge = np.minimum(edge, np.minimum(np.arange(len(X)), np.arange(len(X))[::-1])[None]); Z[edge < 9] = 0
ny, nx = Z.shape; co = np.stack([*np.meshgrid(X, Y), Z], -1).reshape(-1, 3).astype(np.float32); i = np.arange(ny * nx, dtype=np.int32).reshape(ny, nx); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
me = bpy.data.meshes.new("sheet"); me.vertices.add(len(co)); me.vertices.foreach_set("co", co.ravel()); me.loops.add(q.size); me.loops.foreach_set("vertex_index", q.ravel()); me.polygons.add(len(q)); me.polygons.foreach_set("loop_start", np.arange(0, q.size, 4, dtype=np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); me.update(calc_edges=True)
at = me.attributes.new("ink", "FLOAT", "POINT"); at.data.foreach_set("value", np.clip((g(m, 4.5) - .62) / .22, 0, 1)[np.ix_(b, a)].ravel().astype(np.float32))
h = T.Hand("cotton", rough=.96, spec=.12, sheen=.10, sheen_rough=.5); f = None
for turn, off in ((23, 0), (-41, 3), (78, 7), (8, 11)):
    v = h.range(h.noise(1.0, 2, .5, 1.6, h.at((16, 210, 16), turn, shift=(off, off, off))), .60, .72, 0, 1); f = v if f is None else h.math("MAXIMUM", f, v)
nz = h.noise(270, 5, .62); hgt = h.math("ADD", h.math("MULTIPLY", nz, .8), h.math("MULTIPLY", f, .6)); inkn = h.n.new("ShaderNodeAttribute"); inkn.attribute_name = "ink"; t = h.math("MULTIPLY", inkn.outputs[2], h.math("MULTIPLY", h.range(nz, .24, .40, .80, 1), p.ink))
h.set(color=h.mix(t, h.mix(h.math("MULTIPLY", f, .22), h.mix(h.range(h.noise(4, 5), .3, .7, 0, 1), (.80, .775, .74), (.85, .83, .80)), (.60, .54, .48)), (.016, .015, .030)), rough=h.range(t, 0, 1, .96, .62), normal=h.bump(hgt, .0020 * p.tooth, .6))
T._rim(h, st.ground, (p.x0 - .26, p.x1) if p.x1 else None, (.0, .15) if j.kind == "wide" else None, (.02, .30) if j.kind == "tall" else None); sheet = S._link(me, "sheet", h.m)
# ---- the cursor
cx = wid[-1] + .085; y0, y1 = -.20, .74; c = np.array(S.rgb((255, 194, 152))); e = T.Hand("light"); lp = e.node("LightPath"); em = e.node("Emission", Color=tuple(c), Strength=e.math("ADD", e.math("MULTIPLY", lp, 3.6 * p.core), e.math("MULTIPLY", e.math("SUBTRACT", 1.0, lp), 1.5 * p.lamp))); e.l.new(em, e.out.inputs[0])
bar = S.rounded_slab(p.cw, y1 - y0, p.cw * .8, r=p.cw * .45, bevel=p.cw * .2, mat=e.m, name="caret", loc=(cx, (y0 + y1) / 2, p.cw * .55))
def strip(name, x, z, w, k, tgt, col=(255, 207, 174)):
    o = S.area((cx + x, (y0 + y1) / 2, z), tgt, w, col, k, size_y=y1 - y0, name=name); o.visible_glossy = False; q = (Vector(tgt) - o.location); q.y = 0; q.normalize(); ex = Vector((0, 1, 0)).cross(-q); o.rotation_euler = Matrix((ex, Vector((0, 1, 0)), -q)).transposed().to_euler()   # the strip lies along the cursor
    d = o.data; d.use_nodes = True; n = d.node_tree.nodes; e = next(q for q in n if q.type == "EMISSION"); fo = n.new("ShaderNodeLightFalloff"); fo.inputs[0].default_value = 1.0; d.node_tree.links.new(fo.outputs["Linear" if name == "rake" else "Quadratic"], e.inputs[1]); return o
strip("rake", .02, p.up, .05, 6.2 * p.lamp * p.reach, (cx - 1.2, .28, 0)); strip("mid", .02, p.up * .9, .04, 1.5 * p.lamp, (cx - .6, .28, 0)); strip("right", -.02, p.up * .9, .04, p.right * p.lamp, (cx + .6, .28, 0)); strip("near", .0, p.up * .45, .03, p.near * p.lamp, (cx, .27, 0))
T.cam(j.kind, (cx, .27, 0), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(cx + p.fx, .25, 0), blur=p.blur, roll=p.roll)
print("caret", T.where((cx, .27, 0)), "word", [T.where((0, (len(lines) - 1 - i) * p.lead + .25, 0)) for i in range(len(lines))])
T.finish(j.path, st)
