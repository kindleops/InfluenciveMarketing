"""Ten slim stapled booklets with the titles of the site's own guides, playbooks, research and insights: five lie fanned, the others stand open; one is peach.
run.sh scenes/still_reading-booklets.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
for _c in ("_FACES", "_GLYPHS", "PROFILES"):
    for _l in (S, T): getattr(_l, _c, {}).clear()
j = T.job("reading-booklets", el=30, az=-10, h=3.8, tx=.9, ty=.2, ax=.785, ay=.806, lens=85, blur=3.2, sun_el=19, sun_az=-112, soft=1.4, shade=.13, cool=1.15, warm=1, fz=.2, fy=-.1, fx=0, lay=0, crough=.5, dx=0, dy=0)
if j.kind == "tall": vars(j.p).update(dict(h=4.3, ax=.735, ay=.80, el=32) | j.given)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.2, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, cool=p.cool, warm=p.warm, crop=j.crop)
W, H = 1.48, 2.10; TEX = T.TEX + "reading-booklets/"; rng = np.random.default_rng(11)
inner = T.paper(None, "inner", (.80, .785, .76), tooth=.5); steel = T.polished("staple", rough=.16)
import json; INKS = json.load(open(TEX + "colors.json")); LIT = np.array(T.STUDIO["lit"])
SHOW = {"migration": "#ece8e6", "creative": "#eeeae7", "models": "#e3e1fa", "agency": "#dfddfb", "speed": "#f8cbb8", "paid": "#2f2d98", "saas": "#282683"}   # what the film should show in full sun
def paint(hexa): c = [int(hexa[i:i + 2], 16) for i in (1, 3, 5)]; return tuple(float(v) for v in np.clip(np.array(T.unfilm(tuple(min(c_, 250) for c_ in c))) / LIT, .002, .84))
def cover(id):
    """Uncoated stock printed in two colors; the art is a mask, the paints are mixed for the light of this studio."""
    g, i = INKS[id]; h = T.Hand(id, rough=p.crough, spec=.28); t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(TEX + id + ".png"); t.image.colorspace_settings.name = "Non-Color"; t.interpolation = "Cubic"; t.extension = "EXTEND"
    mott = h.range(h.noise(60, 4, .6), .3, .7, .94, 1.03); c = h.mix(t.outputs[0], paint(SHOW.get(id, g)), paint(i)); c = h.node("Mix", {"data_type": "RGBA", "blend_type": "MULTIPLY"}, out=2, i_0=1.0, i_6=c, i_7=h.node("CombineXYZ", X=mott, Y=mott, Z=mott))
    return h.set(color=c, normal=h.bump(h.math("ADD", h.noise(220, 3, .6), h.math("MULTIPLY", t.outputs[0], -.15)), .0011, .5)).m
def booklet(id, front=3.0, back=0.0, leaves=8, t=.0027, curl=.03, rest=.75, soft=.22, seed=0):
    """Folded sheets, one in another, stapled in the fold. front, back: how far (degrees) the two covers have sprung open; rest: how much the inner leaves stay behind. Fold on x = 0, y from 0 to H, front cover up."""
    g = np.random.default_rng(seed); objs = []; ns, ny = 84, 36; s = np.concatenate([[0], np.cumsum(np.linspace(.35, 1.6, ns))]); s = s / s[-1] * W; ys = np.linspace(0, H, ny + 1)
    for k in range(leaves + 1):        # 0 is the cover
        d = (leaves + 1 - k) * t * 1.12 + .002; f = 1 - rest * k / leaves; jit = -g.uniform(0, .07) if k else 0; phi = np.linspace(-90, 90, 27)[1:-1]
        def arm(a, sg):
            th = np.radians(a * f * (1 + jit)) * (1 - np.exp(-s / soft)); ds = np.diff(s, prepend=0); x = np.cumsum(np.cos(th) * ds); z = np.cumsum(np.sin(th) * ds); return x, sg * (d + z)
        xf, zf = arm(front, 1); xb, zb = arm(back, -1); arcx = -d * np.cos(np.radians(phi)); arcz = d * np.sin(np.radians(phi))
        x = np.concatenate([xb[::-1], arcx, xf]); z = np.concatenate([zb[::-1], arcz, zf]); U = np.concatenate([.5 - .5 * s[::-1] / W, np.full(len(phi), .5), .5 + .5 * s / W]); n = len(x); half = np.concatenate([-s[::-1], phi * 0, s])
        X, Y = np.meshgrid(x, ys); Z = np.repeat(z[None], ny + 1, 0).copy(); hs = np.repeat(half[None], ny + 1, 0)
        c = np.clip(1 - ((W - hs) / W + Y / H) / .55, 0, 1) ** 2 * (hs > 0); c2 = np.clip(1 - ((W - hs) / W + (H - Y) / H) / .4, 0, 1) ** 2 * (hs > 0); Z += (c * curl + c2 * curl * .35) * f
        i = np.arange(ny * n).reshape(ny, n)[:, :-1].ravel(); q = np.stack([i, i + 1, i + n + 1, i + n], 1)[:, ::-1]; me = bpy.data.meshes.new(id + str(k)); me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [], q.tolist()); uv = np.stack([np.repeat(U[None], ny + 1, 0), Y / H], -1).reshape(-1, 2); me.uv_layers.new(name="UV").data.foreach_set("uv", uv[q.ravel()].astype(np.float32).ravel())
        o = S._link(me, id + str(k), cover(id) if k == 0 else inner); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool)); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = t * (1.5 if k == 0 else .8); m.offset = 0
        o.modifiers.new('e', 'EDGE_SPLIT').split_angle = math.radians(40)
        if k == 0: me.materials.append(inner); m.material_offset_rim = 1
        objs.append(o)
    R = (leaves + 1) * t * 1.12 + .002
    for y in (H * .24, H * .76): objs.append(T.tube([(-R - .001, y - .055, 0), (-R - .0045, y - .052, 0), (-R - .0045, y + .052, 0), (-R - .001, y + .055, 0)], .0032, steel, "staple"))
    return objs, R
def place(b, m):
    e = bpy.data.objects.new("e", None); bpy.context.collection.objects.link(e)
    for o in b[0]: o.parent = e
    e.matrix_world = m; return e
Rz = lambda a: Matrix.Rotation(math.radians(a), 4, "Z"); Rx = lambda a: Matrix.Rotation(math.radians(a), 4, "X"); Mv = Matrix.Translation
def lie(id, x, y, turn, z, tilt=0, roll=0, **k): b = booklet(id, **k); return place(b, Mv((x, y, z + b[1])) @ Rz(turn) @ Matrix.Rotation(math.radians(roll), 4, "Y") @ Rx(tilt))
def stand(id, x, y, turn, open=40, lean=0, **k):
    """Upright on its lower edge, sprung open: the fold towards the camera's left, the front cover to the right."""
    b = booklet(id, front=open / 2, back=open / 2, rest=.72, soft=.10, **k); up = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); return place(b, Mv((x, y, .0015)) @ Rz(turn) @ Rx(lean) @ up)
# four laid out like shingles: each rests on the one behind it and leaves its title free
for i, (id, x, y, a, tilt, front, curl) in enumerate((("agency", -1.28, -.24, 3.0, 0, 2.2, .02), ("organic", -1.05, -.90, -2.2, 5.2, 1.0, .02), ("speed", -.86, -1.70, 1.6, 7.2, 1.1, .03), ("saas", -.62, -2.44, -3.6, 8.0, 4.4, .07))):
    lie(id, x, y, a, 0 if i == 0 else .004, tilt=tilt, front=front, curl=curl, seed=i + 1)
# a small pile at the right with its stapled folds to the front
z = 0
for i, (id, x, y, a, front) in enumerate((("models", 3.03, -.16, 91.5, .5), ("cluster", 2.95, -.10, 87.8, .5), ("migration", 2.99, -.19, 92.6, 3.0))): lie(id, x, y, a, z, front=front, curl=.03, seed=20 + i); z += .072
for id, x, y, a, o in (("infra", -.62, 2.02, 7, 46), ("creative", .86, 1.86, -3, 52), ("paid", 2.34, 1.80, -10, 44)): stand(id, x, y, a, o, seed=len(id) + int(o), curl=.0)
f = (p.fx, p.fy, p.fz); T.cam(j.kind, (p.tx, p.ty, .2), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=f, blur=p.blur)
print("center", T.where((p.tx, p.ty, .3)))
T.finish(j.path, st)
