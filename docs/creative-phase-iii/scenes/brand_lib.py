"""Shared by the three brand photographs: noise, painted maps, the dusk, and a group render that keeps alpha."""
import bpy, math, os, glob, json
import numpy as np
from PIL import Image
from lib import sky as S
T = "/work/ascervon/render/tex/brand/"

def args(argv):
    """out w h spp then key=value"""
    pos = [a for a in argv if "=" not in a]; kv = {}
    for a in argv:
        if "=" in a:
            k, v = a.split("=", 1)
            try: kv[k] = float(v)
            except ValueError: kv[k] = v
    return pos, kv

# ---- noise -----------------------------------------------------------------
def octave(h, w, gy, gx, seed):
    r = np.random.default_rng(seed); a = r.standard_normal((max(2, int(gy)) + 3, max(2, int(gx)) + 3)).astype(np.float32)
    return np.asarray(Image.fromarray(a, "F").resize((w, h), Image.BICUBIC, box=(1, 1, a.shape[1] - 1, a.shape[0] - 1)))
def fbm(h, w, gy, gx, octaves=4, seed=1, gain=.5):
    out = np.zeros((h, w), np.float32); k = 1.0; n = 0
    for o in range(octaves):
        if gy * 2 ** o > h * 1.2 or gx * 2 ** o > w * 1.2: break
        out += octave(h, w, gy * 2 ** o, gx * 2 ** o, seed + o * 17) * k; n += k * k; k *= gain
    return out / math.sqrt(n)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def blur(a, r):
    from PIL import ImageFilter
    # large radii on a small copy: a gaussian does not need the pixels
    h, w = a.shape; k = max(1, int(r // 6)); im = Image.fromarray(a.astype(np.float32), "F").resize((max(1, w // k), max(1, h // k)), Image.BILINEAR if k == 1 else Image.BOX)
    b = np.asarray(im); s = r / k; n = int(s * 3) + 1; x = np.arange(-n, n + 1); g = np.exp(-x * x / (2 * s * s)); g /= g.sum()
    p = np.pad(b, n, mode="edge"); p = np.apply_along_axis(lambda m: np.convolve(m, g, "valid"), 1, p); p = np.apply_along_axis(lambda m: np.convolve(m, g, "valid"), 0, p)
    return np.asarray(Image.fromarray(p.astype(np.float32), "F").resize((w, h), Image.BICUBIC))

# ---- images ----------------------------------------------------------------
def load_mask(name, size=None):
    im = Image.open(T + name).convert("L")
    if size: im = im.resize((size, size), Image.LANCZOS)
    return np.asarray(im, np.float32) / 255
def to_image(name, a, data=True):
    """rows run from the top"""
    if a.ndim == 2: a = np.repeat(a[..., None], 3, 2)
    h, w = a.shape[:2]; img = bpy.data.images.new(name, w, h, float_buffer=True, is_data=data, alpha=False)
    px = np.ones((h, w, 4), np.float32); px[..., :3] = a[::-1]; img.pixels.foreach_set(px.ravel()); img.update(); return img
def to_file(name, a):
    """The same picture as an 8-bit file: a quarter of the memory, twice over. Returns a loaded image."""
    os.makedirs(T + "maps", exist_ok=True); f = T + "maps/" + name + ".png"; Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f, compress_level=1)
    img = bpy.data.images.load(f, check_existing=False); img.colorspace_settings.name = "Non-Color"; return img
def file_image(path): img = bpy.data.images.load(path); img.colorspace_settings.name = "Non-Color"; return img
def lin3(h, k=1.0): return np.array(S.rgb(S.hexrgb(h), k), np.float32)

# ---- the dusk: one function for what is seen and for what is reflected -------
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .4072456750, -.4341507650]]) if False else np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
def oklab(c): return np.cbrt(np.maximum(c, 0) @ M1.T) @ M2.T
def unlab(l): return np.maximum((l @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T, 0)
STOPS = [0.0, 1.6, 4.4, 8.5, 15, 27, 48, 90]
WARM = [(255, 216, 176), (249, 184, 146), (214, 150, 170), (140, 118, 194), (72, 76, 162), (34, 38, 98), (17, 19, 50), (9, 10, 26)]
COOL = [(150, 118, 160), (138, 112, 166), (112, 100, 168), (80, 80, 156), (50, 54, 124), (27, 30, 78), (14, 16, 42), (8, 9, 23)]
def _lut(cols, sig=.13, n=1400):
    w = np.log1p(np.array(STOPS) / 3); g = np.linspace(0, w[-1], n); lab = oklab(np.array([S.rgb(c) for c in cols])); a = np.stack([np.interp(g, w, lab[:, i]) for i in range(3)], -1)
    k = int(sig / (g[1] - g[0]) * 3); x = np.arange(-k, k + 1) * (g[1] - g[0]); ker = np.exp(-x * x / (2 * sig * sig)); ker /= ker.sum()
    a = np.stack([np.convolve(np.pad(a[:, i], k, mode="reflect", reflect_type="odd"), ker, "valid") for i in range(3)], -1); return g, unlab(a).astype(np.float32)
_W, _C = _lut(WARM), _lut(COOL)
def dusk(az, el, sun=60.0, gain=1.0, low=1.0, width=58.0):
    """az, el in degrees. Indigo overhead, lavender through the middle, peach where the sun has just been."""
    q = np.log1p(np.clip(np.abs(el), 0, 90) / 3); d = np.abs((az - sun + 180) % 360 - 180); f = (np.exp(-(d / width) ** 2) * low)[..., None]
    a = np.stack([np.interp(q, _W[0], _W[1][:, i]) for i in range(3)], -1); b = np.stack([np.interp(q, _C[0], _C[1][:, i]) for i in range(3)], -1); return (b + (a - b) * f) * gain
def world_dusk(w=1024, h=512, sun=60.0, gain=1.0, ground=(.006, .006, .012), low=1.0, extra=None):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); az = (0.5 - (x + .5) / w) * 360; el = 90 - (y + .5) / h * 180
    a = dusk(az, el, sun, gain, low)
    g = np.array(ground, np.float32); under = smooth(0, 14, -el)[..., None]; a = np.where((el < 0)[..., None], a * (.55 * (1 - under)) + g * under, a)
    if extra is not None: a = a + extra(az, el)
    return a.astype(np.float32)
def set_world(a, name="w", visible=False, strength=1.0):
    w = bpy.data.worlds.new(name); bpy.context.scene.world = w; w.use_nodes = True; n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
    out = n.new("ShaderNodeOutputWorld"); bg = n.new("ShaderNodeBackground"); env = n.new("ShaderNodeTexEnvironment"); env.image = to_image(name + "-env", a)
    bg.inputs[1].default_value = strength; l.new(env.outputs["Color"], bg.inputs["Color"]); l.new(bg.outputs[0], out.inputs[0])
    w.cycles_visibility.camera = visible; return w

# ---- render ----------------------------------------------------------------
def render_groups(out, denoise=True):
    """Like S.render_groups, and also out.alpha.npy."""
    import OpenEXR
    s = bpy.context.scene; vl = s.view_layers[0]; names = [g.name for g in vl.lightgroups]
    s.cycles.use_denoising = False; vl.cycles.denoising_store_passes = True
    tree = bpy.data.node_groups.new("comp", "CompositorNodeTree"); s.compositing_node_group = tree; s.render.use_compositing = True; s.render.compositor_device = "CPU"
    n, l = tree.nodes, tree.links; rl = n.new("CompositorNodeRLayers"); rl.scene = s
    d = os.path.dirname(out) or "."; base = os.path.basename(out)
    fo = n.new("CompositorNodeOutputFile"); fo.directory = d; fo.file_name = base + "."
    fo.format.media_type = "MULTI_LAYER_IMAGE"; fo.format.file_format = "OPEN_EXR_MULTILAYER"; fo.format.color_depth = "16"; fo.format.exr_codec = "ZIP"
    sk = {o.name: o for o in rl.outputs}
    for g in names:
        src = sk["Combined_" + g]; fo.file_output_items.new("RGBA", g)
        if denoise:
            dn = n.new("CompositorNodeDenoise"); l.new(src, dn.inputs["Image"]); l.new(sk["Denoising Normal"], dn.inputs["Normal"]); l.new(sk["Denoising Albedo"], dn.inputs["Albedo"]); src = dn.outputs[0]
        l.new(src, fo.inputs[g])
    fo.file_output_items.new("FLOAT", "alpha"); l.new(sk["Alpha"], fo.inputs["alpha"])
    try: tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor"); go = n.new("NodeGroupOutput"); l.new(sk["Image"], go.inputs[0])
    except Exception as e: print("group output:", e)
    s.render.filepath = os.path.join(d, base + ".beauty.png"); bpy.ops.render.render(write_still=True)
    f = OpenEXR.File(sorted(glob.glob(os.path.join(d, base + ".*exr")), key=os.path.getmtime)[-1]); ch = {}
    for p in f.parts: ch.update(p.channels)
    res = {}
    for g in names:
        k = next(k for k in ch if k == g or k.startswith(g + ".") or k.startswith(g)); c = ch[k].pixels; res[g] = np.asarray(c[..., :3], np.float32); np.save(f"{out}.{g}.npy", res[g])
    k = next((k for k in ch if k.startswith("alpha")), None); a = np.asarray(ch[k].pixels, np.float32) if k else np.ones(res[names[0]].shape[:2], np.float32)
    if a.ndim == 3: a = a[..., 0]
    np.save(f"{out}.alpha.npy", a); os.remove(os.path.join(d, base + ".beauty.png")); [os.remove(x) for x in glob.glob(os.path.join(d, base + ".*exr"))]
    return res, a
def film(view="AgX", look="AgX - Medium High Contrast", exposure=0.0):
    s = bpy.context.scene; s.view_settings.view_transform = view
    try: s.view_settings.look = look
    except Exception as e: print("look", e)
    s.view_settings.exposure = exposure
def develop(a, path): return S.develop(a, path)
def passes(base, lights, out, grade=None):
    """base: linear picture. lights: {name: linear light added}. Writes out.base.png, out.<name>.png (screen difference) and out.all.png."""
    g = grade or (lambda im: im)
    def shot(x, p): develop(x, p); im = g(np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(p); return (np.clip(im, 0, 1) * 255 + .5).astype(np.int16)
    b = shot(base, out + ".base.png"); allx = base
    for k, v in lights.items():
        a = shot(base + v, out + ".tmp.png"); Image.fromarray(np.clip(a - b, 0, 255).astype(np.uint8)).save(f"{out}.{k}.png"); allx = allx + v
    if os.path.exists(out + ".tmp.png"): os.remove(out + ".tmp.png")
    shot(allx, out + ".all.png")

# ---- geometry --------------------------------------------------------------
def grid(P, UV, mat, name="grid", flip=False):
    """P: (nv, nu, 3) points; UV: (nv, nu, 2). A smooth mesh, fast."""
    nv, nu = P.shape[:2]; me = bpy.data.meshes.new(name); me.vertices.add(nv * nu); me.vertices.foreach_set("co", P.astype(np.float32).ravel())
    i = np.arange((nv - 1) * nu).reshape(nv - 1, nu)[:, :-1].ravel(); q = np.stack([i, i + 1, i + nu + 1, i + nu], 1)
    if flip: q = q[:, ::-1]
    m = len(q); me.loops.add(m * 4); me.loops.foreach_set("vertex_index", q.astype(np.int32).ravel()); me.polygons.add(m); me.polygons.foreach_set("loop_start", np.arange(0, m * 4, 4, dtype=np.int32))
    uv = me.uv_layers.new(name="UV"); uv.data.foreach_set("uv", UV.reshape(-1, 2)[q.ravel()].astype(np.float32).ravel())
    me.polygons.foreach_set("use_smooth", np.ones(m, bool)); me.update(); me.validate()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o
def dome(r, h, seg=18, rings=6, mat=None, name="dome"):
    v = [(0, 0, h)]; f = []
    for j in range(1, rings + 1):
        a = j / rings * math.pi / 2
        for i in range(seg): t = i / seg * 2 * math.pi; v.append((r * math.sin(a) * math.cos(t), r * math.sin(a) * math.sin(t), h * math.cos(a)))
    for i in range(seg): f.append((0, 1 + i, 1 + (i + 1) % seg))
    for j in range(rings - 1):
        for i in range(seg): a, b = 1 + j * seg + i, 1 + j * seg + (i + 1) % seg; f.append((a, a + seg, b + seg, b))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    if mat: me.materials.append(mat)
    return me
def put(me, M, name="i"):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.matrix_world = M; return o
def tube(pts, r, mat, name="tube", cyclic=False, res=6):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = res; s = c.splines.new("POLY"); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cyclic; s.use_smooth = True; o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); c.materials.append(mat); return o
def frame(p, n, up=(0, 0, 1)):
    """a matrix whose z looks along n at p"""
    from mathutils import Matrix, Vector
    n = Vector(n).normalized(); u = Vector(up); x = u.cross(n).normalized() if abs(u.dot(n)) < .99 else Vector((1, 0, 0)); y = n.cross(x)
    m = Matrix((x, y, n)).transposed().to_4x4(); m.translation = Vector(p); return m
