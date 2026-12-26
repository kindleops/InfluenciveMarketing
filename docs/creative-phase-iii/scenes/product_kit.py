"""Small product pictures for the demonstrations: one sun, one paper sweep, the materials of still.py."""
import bpy, math, os, sys, numpy as np
from mathutils import Vector, Matrix
from lib import sky as S, still as T
TEX = T.TEX + "product/"; OUT = T.ROOT + "out/product/"
def stage(w, h, spp, size=2.6, sun=(255, 240, 222), k=3.2, az=-62, el=38, soft=3.5, sky=(222, 228, 246), fill=.55, exposure=.38, at=(0, 0, .7), look="AgX - Medium High Contrast"):
    st = T._stage("morning", w, h, spp, size, at, look, exposure, None); st.floor = None; W = bpy.data.worlds.new("w"); st.s.world = W; W.use_nodes = True; b = W.node_tree.nodes["Background"]; b.inputs[0].default_value = (*S.rgb(sky), 1); b.inputs[1].default_value = fill
    if k:
        d = bpy.data.lights.new("sun", "SUN"); d.color = S.rgb(sun); d.energy = k; d.angle = math.radians(soft); o = bpy.data.objects.new("sun", d); bpy.context.collection.objects.link(o); o.location = Vector(at) + T._dir(az, el) * 10; S.look_at(o, Vector(at)); st.sun = o
    return st
def card(loc, to, w, h, color=(255, 250, 244), k=60, floor=True, name="card"):
    o = S.area(loc, to, w, color, k, h, name); return o
def sweep(color, back=2.6, r=1.6, rough=.86, tooth=.0015, wide=16, name="sweep"):
    m = T.Hand(name, color=color, rough=rough, spec=.12); m.set(normal=m.bump(m.noise(70, 5), tooth, .4), color=m.mix(m.noise(1.1, 4), tuple(c * .95 for c in color), color))
    n = 40; prof = [(-12, 0)] + [(back + r * math.sin(a), r - r * math.cos(a)) for a in np.linspace(0, math.pi / 2, n)] + [(back + r, 14)]
    return T.mesh([(x, y, z) for x in (-wide, wide) for y, z in prof], [(i, i + 1, i + 1 + len(prof), i + len(prof)) for i in range(len(prof) - 1)], m.m, name)
def printed(tex, name="label", rough=.8, tint=(1, 1, 1)): return T.paper(TEX + tex + ".png", name, tooth=.5)
def grid(P, UV, mat, name="grid", smooth=True):
    """P, UV: (ny, nx, 3 or 2)"""
    ny, nx = P.shape[:2]; i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([i, i + 1, i + nx + 1, i + nx], 1); me = bpy.data.meshes.new(name); me.from_pydata(P.reshape(-1, 3).tolist(), [], q.tolist())
    me.uv_layers.new(name="UV").data.foreach_set("uv", UV.reshape(-1, 2)[q.ravel()].ravel().astype(np.float32)); me.update(); return T.dress(S._link(me, name, mat), smooth, 40)
def around(R, z0, z1, half, mat, turn=0, off=.004, n=80):
    """A label around a cylinder, its middle at the front (-y) turned by turn degrees."""
    u = np.linspace(0, 1, n); v = np.linspace(0, 1, 6); U, V = np.meshgrid(u, v); a = np.radians(-90 + turn + (U * 2 - 1) * half); r = R + off
    return grid(np.stack([r * np.cos(a), r * np.sin(a), z0 + (z1 - z0) * V], -1), np.stack([U, V], -1), mat, "wrap")
def ename(color, flecks=(.62, .62, .58), k=.8, name="enamel", rough=.045, scale=15):
    e = T.Hand(name, rough=.35, spec=.25, coat=.6, coat_rough=rough, coat_ior=1.52); v = e.node("TexVoronoi", Vector=e.at(), Scale=scale); big = e.node("TexVoronoi", Vector=e.at(shift=(3, 1, 2)), Scale=scale * .6)
    t = e.math("MAXIMUM", e.range(v, .05, .09, k, 0), e.range(big, .055, .075, k, 0)); return e.set(color=e.mix(t, color, flecks), coat_normal=e.bump(e.noise(2.1, 2, .4), .006)).m
PINE, EMBER, CREAMY = (.010, .066, .058), (.46, .062, .016), (.72, .62, .44)
def place(objs, x=0, y=0, z=0, turn=0, tip=(0, 0), k=1):
    e = bpy.data.objects.new("e", None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.location = (x, y, z); e.scale = (k, k, k); e.rotation_euler = (math.radians(tip[0]), math.radians(tip[1]), math.radians(turn)); return e
def vessel(R, H, body, inner, steel, coffee=None, lid=False, handle=None, taper=0.0, knob=None):
    """An enamelware mug or pot. handle: None, 'cup' (one ear, to +x) or 'ears' (two)."""
    o = []; b = R * (1 - taper); wall = .022 * max(R, .5)
    o.append(T.lathe([(0, 0), (b - .10 * R, 0, .02), (b, .085 * R, .10 * R), (R, H, .01), (R - wall, H), (b - wall, .10 * R, .09 * R), (0, .05 * R)], body, bevel=.008, seg=200, name="body"))
    if inner: T.paint(o[0], inner, lambda c, n: (np.hypot(c[:, 0], c[:, 1]) < (b + (R - b) * np.clip(c[:, 2] / H, 0, 1)) - wall * .5) & (c[:, 2] > .04 * R))
    r = .020 * max(R, .55); o.append(T.lathe([(R - wall - r * .3, H - r), (R + r, H - r), (R + r, H + r), (R - wall - r * .3, H + r)], steel, bevel=r * .8, seg=200, closed=True, name="rim"))
    if coffee: o.append(T.lathe([(0, H * .80), (b + (R - b) * .8 - wall * .9, H * .80)], coffee, bevel=0, seg=128, name="coffee"))
    if handle == "cup":
        t = .062 * R / .5 * .5 + .016; x0 = R - .02; o.append(T.tube([(b + .0, 0, H * .22), (x0 + .14 * R, 0, H * .17), (x0 + .56 * R, 0, H * .24), (x0 + .66 * R, 0, H * .52), (x0 + .56 * R, 0, H * .80), (x0 + .16 * R, 0, H * .86), (R - .02, 0, H * .84)], t, body, "handle", res=10))
    if handle == "ears":
        z = H * .80
        for s in (-1, 1): o.append(T.tube([(s * (R - .03), -.27 * R, z), (s * (R + .06 * R), -.27 * R, z), (s * (R + .24 * R), -.22 * R, z + .02), (s * (R + .28 * R), 0, z + .03), (s * (R + .24 * R), .22 * R, z + .02), (s * (R + .06 * R), .27 * R, z), (s * (R - .03), .27 * R, z)], .048 * R, body, "ear", res=8))
    if lid:
        z = H + r; o.append(T.lathe([(0, z), (R + .02, z + .006), (R + .022, z + .03)] + [(q * R, z + .03 + .24 * R * (1 - q ** 2.5), .001) for q in np.linspace(.97, .12, 30)] + [(0, z + .03 + .24 * R)], body, bevel=.010, seg=200, name="lid"))
        z += .03 + .235 * R; o.append(T.lathe([(0, z), (.10 * R, z), (.085 * R, z + .07 * R), (.17 * R, z + .13 * R, .03), (.16 * R, z + .19 * R, .03), (0, z + .20 * R)], knob or steel, bevel=.012, seg=96, name="knob"))
    return o
def bits(n, make, where, mat, seed=3, name="bits"):
    """Many little solids in one mesh. make(rng) -> (verts (n,3), faces); where(rng) -> (x, y, z)"""
    g = np.random.default_rng(seed); V, F, b = [], [], 0
    for _ in range(n):
        v, f = make(g); q = g.normal(size=4); q /= np.linalg.norm(q); R = np.array(Matrix.Rotation(1, 3, "X")) if False else np.array(__import__("mathutils").Quaternion(q).to_matrix()); p = np.asarray(where(g)); V.append(v @ R.T + p); F += [tuple(i + b for i in t) for t in f]; b += len(v)
    return T.mesh(np.concatenate(V), F, mat, name)
def shred(L=.10, r=.010):
    """A twisted leaf of black tea."""
    def make(g):
        n = 7; l = L * g.uniform(.5, 1.2); t = np.linspace(-1, 1, n); c = g.uniform(-.5, .5); w = r * (1 - .7 * t * t) * g.uniform(.6, 1.5); a = t * g.uniform(1, 4); v = []
        for i in range(n):
            for k in range(4): b = a[i] + k * math.pi / 2; e = 1 if k % 2 else .45; v.append((t[i] * l / 2, c * l * t[i] ** 2 * .5 + math.cos(b) * w[i] * e, math.sin(b) * w[i] * e))
        return np.array(v), [(i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k) for i in range(n - 1) for k in range(4)]
    return make
def cam(target, height, az=0, el=8, lens=85, at=(.5, .5), blur=3, focus=None): return T.cam("wide", target, height, az=az, el=el, lens=lens, at=at, blur=blur, focus=focus)
def shot(id, q, tag=""):
    p = OUT + id + ("" if q == "final" else "." + q) + tag + ".png"; import time; t = time.time(); s = bpy.context.scene; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGB"; S.render(p); print("saved", p, round(time.time() - t), "s", flush=True)
