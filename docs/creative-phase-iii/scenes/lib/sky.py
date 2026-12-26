"""The signature light as a physical environment, and the material set, for Cycles.
One sky (deep indigo, lavender, soft peach) in four lights; one direction: from the upper left, warm from the lower right.
Usage: from lib import sky as S
"""
import bpy, math, os
import numpy as np

SKIES = {  # sRGB triplets, the approved environments (environments.module.css)
    "dusk": [(26, 28, 60), (62, 76, 176), (150, 158, 236), (244, 176, 148), (252, 218, 182), (222, 212, 252)],
    "nightfall": [(18, 20, 48), (50, 60, 156), (112, 120, 218), (226, 158, 142), (178, 170, 236), (208, 202, 252)],
    "daybreak": [(38, 36, 80), (88, 90, 194), (176, 168, 240), (248, 184, 156), (254, 222, 192), (236, 206, 232)],
    "porcelain": [(214, 212, 232), (164, 168, 222), (198, 194, 238), (246, 212, 198), (252, 246, 242), (216, 200, 238)],
}
def lin(c):
    v = c / 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
def rgb(t, k=1.0): return (lin(t[0]) * k, lin(t[1]) * k, lin(t[2]) * k)
def hexrgb(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def reset(engine="CYCLES", w=1600, h=1000, samples=96, threads=3, transparent=False, exposure=0.0, look="AgX - Medium High Contrast"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = engine
    s.cycles.device = "CPU"; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 14; s.cycles.transmission_bounces = 14; s.cycles.glossy_bounces = 6; s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_refractive = True; s.cycles.caustics_reflective = False; s.cycles.blur_glossy = 0.4
    s.render.threads_mode = "FIXED"; s.render.threads = threads
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.render.film_transparent = transparent
    s.view_settings.view_transform = "AgX"
    try: s.view_settings.look = look
    except Exception: pass
    s.view_settings.exposure = exposure
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    return s

def sky_image(name="dusk", w=1024, h=512, gain=1.0, spots=None, floor=0.02):
    """Equirectangular image of the signature sky: broad soft lights on near-black, so glass has something dark to be clear against.
    spots: list of (color index 1..5, u 0..1, v 0..1 from the top, size, strength)"""
    pal = [np.array(rgb(c)) for c in SKIES[name]]
    spots = spots or [(1, .30, .30, .20, 1.6), (2, .42, .22, .11, 3.2), (5, .36, .16, .05, 7.0), (3, .74, .62, .13, 3.0), (4, .78, .58, .05, 6.0)]
    y, x = np.mgrid[0:h, 0:w]; u = x / w; v = y / h
    out = np.ones((h, w, 3)) * pal[0] * floor * 2
    for i, su, sv, size, k in spots:
        du = np.minimum(np.abs(u - su), 1 - np.abs(u - su)) * 2.0; dv = (v - sv)
        g = np.exp(-(du ** 2 + dv ** 2) / (2 * size ** 2))
        out += g[..., None] * pal[i] * k
    out *= gain
    img = bpy.data.images.new("sky-" + name, w, h, float_buffer=True)
    px = np.ones((h, w, 4), dtype=np.float32); px[..., :3] = out[::-1]
    img.pixels.foreach_set(px.ravel()); img.pack() if False else None
    return img

def world(name="dusk", gain=1.0, spots=None, visible=False, rot=0.0, floor=0.02, camera_color=(0.0035, 0.0035, 0.0055)):
    """Lights the scene with the sky; the camera sees a near-black ground unless visible."""
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True
    n = w.node_tree.nodes; l = w.node_tree.links; n.clear()
    out = n.new("ShaderNodeOutputWorld"); bg = n.new("ShaderNodeBackground"); env = n.new("ShaderNodeTexEnvironment"); env.image = sky_image(name, gain=gain, spots=spots, floor=floor)
    tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value[2] = rot
    l.new(tc.outputs["Generated"], mp.inputs["Vector"]); l.new(mp.outputs["Vector"], env.inputs["Vector"]); l.new(env.outputs["Color"], bg.inputs["Color"])
    if visible: l.new(bg.outputs[0], out.inputs[0])
    else:
        mix = n.new("ShaderNodeMixShader"); lp = n.new("ShaderNodeLightPath"); dark = n.new("ShaderNodeBackground"); dark.inputs[0].default_value = (*camera_color, 1)
        l.new(lp.outputs["Is Camera Ray"], mix.inputs[0]); l.new(bg.outputs[0], mix.inputs[1]); l.new(dark.outputs[0], mix.inputs[2]); l.new(mix.outputs[0], out.inputs[0])
    return w

def area(loc, target, size, color, power, size_y=None, name="a", spread=math.pi, camera=False):
    d = bpy.data.lights.new(name, "AREA"); d.energy = power; d.color = rgb(color); d.shape = "RECTANGLE"; d.size = size; d.size_y = size_y or size; d.spread = spread
    o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o); o.location = loc; look_at(o, target); o.visible_camera = camera
    return o

def look_at(o, target):
    from mathutils import Vector
    v = Vector(target) - Vector(o.location); o.rotation_euler = v.to_track_quat("-Z", "Y").to_euler()

def camera(loc, target, lens=60, fstop=None, focus=None, ortho=None):
    c = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", c); bpy.context.collection.objects.link(o); o.location = loc; look_at(o, target); c.lens = lens
    if ortho: c.type = "ORTHO"; c.ortho_scale = ortho
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop
        from mathutils import Vector
        c.dof.focus_distance = focus if focus else (Vector(target) - Vector(loc)).length
    bpy.context.scene.camera = o; return o

# ---- Materials -------------------------------------------------------------
def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); return m, n, m.node_tree.links
def principled(name, color=(1, 1, 1), rough=.5, metallic=0, transmission=0, ior=1.5, coat=0, coat_rough=.03, spec=.5, sheen=0, sss=0, emission=None, emission_k=0, bump=None, alpha=1):
    m, n, l = _mat(name); out = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); l.new(p.outputs[0], out.inputs[0])
    i = p.inputs; i["Base Color"].default_value = (*color[:3], 1); i["Roughness"].default_value = rough; i["Metallic"].default_value = metallic; i["Transmission Weight"].default_value = transmission; i["IOR"].default_value = ior; i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = coat_rough; i["Specular IOR Level"].default_value = spec; i["Sheen Weight"].default_value = sheen; i["Subsurface Weight"].default_value = sss; i["Alpha"].default_value = alpha
    if emission: i["Emission Color"].default_value = (*emission, 1); i["Emission Strength"].default_value = emission_k
    if bump:
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = bump[0]; t.inputs["Detail"].default_value = 8; b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump[1]; b.inputs["Distance"].default_value = bump[2] if len(bump) > 2 else .01
        l.new(t.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"])
    return m
def optical_glass(name="glass", tint=(0.93, 0.94, 1.0), density=.35, rough=0.0, ior=1.52, dispersion=0.0):
    """Clear optical glass with a faint indigo body: absorption grows with thickness, as in a real slab."""
    m, n, l = _mat(name); out = n.new("ShaderNodeOutputMaterial"); g = n.new("ShaderNodeBsdfPrincipled"); i = g.inputs
    i["Base Color"].default_value = (1, 1, 1, 1); i["Transmission Weight"].default_value = 1; i["Roughness"].default_value = rough; i["IOR"].default_value = ior
    a = n.new("ShaderNodeVolumeAbsorption"); a.inputs["Color"].default_value = (*tint, 1); a.inputs["Density"].default_value = density
    l.new(g.outputs[0], out.inputs["Surface"]); l.new(a.outputs[0], out.inputs["Volume"]); return m
def image_mat(name, path, rough=.6, coat=0, metallic=0, bump=0, emission=0, uv=None, spec=.5, paper=False):
    m, n, l = _mat(name); out = n.new("ShaderNodeOutputMaterial"); p = n.new("ShaderNodeBsdfPrincipled"); t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path); t.interpolation = "Cubic"; t.extension = "EXTEND"
    l.new(t.outputs["Color"], p.inputs["Base Color"]); p.inputs["Roughness"].default_value = rough; p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = .04; p.inputs["Metallic"].default_value = metallic; p.inputs["Specular IOR Level"].default_value = spec
    if emission: l.new(t.outputs["Color"], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = emission
    if paper:
        nz = n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 420; nz.inputs["Detail"].default_value = 10; b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .10; b.inputs["Distance"].default_value = .002; l.new(nz.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"])
    l.new(p.outputs[0], out.inputs[0]); return m

# ---- Geometry --------------------------------------------------------------
def _link(me, name, mat=None):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mat: o.data.materials.append(mat)
    return o
def rounded_slab(w, h, d, r=.12, bevel=.03, seg=10, mat=None, name="slab", loc=(0, 0, 0), rot=(0, 0, 0)):
    """A plate with rounded corners in the XY plane, thickness d along Z, softly bevelled."""
    import bmesh
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    bm = bmesh.new(); vs = [bm.verts.new((x, y, -d / 2)) for x, y in pts]; f = bm.faces.new(vs)
    ex = bmesh.ops.extrude_face_region(bm, geom=[f]); top = [v for v in ex["geom"] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.translate(bm, verts=top, vec=(0, 0, d)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = _link(me, name, mat); o.location = loc; o.rotation_euler = rot
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 6; b.limit_method = "ANGLE"; b.angle_limit = math.radians(50); b.harden_normals = False
    for p in me.polygons: p.use_smooth = True
    try:
        o.modifiers.new("wn", "WEIGHTED_NORMAL").keep_sharp = False
    except Exception: pass
    return o
def plane(w, h, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), name="plane", sub=0):
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name="UV"); 
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv.data[i].uv = c
    o = _link(me, name, mat); o.location = loc; o.rotation_euler = rot
    if sub: s = o.modifiers.new("s", "SUBSURF"); s.subdivision_type = "SIMPLE"; s.levels = sub; s.render_levels = sub
    return o
def render(path, still=True):
    s = bpy.context.scene; s.render.filepath = path; bpy.ops.render.render(write_still=still); return path

# ---- Relightable renders ---------------------------------------------------
# One render, many lights. Every object given a light group comes out as its own pass, so the
# page can bring each light up and down by opacity alone: light adds, so the sum stays true.
def group(o, name):
    vl = bpy.context.scene.view_layers[0]
    if name not in [g.name for g in vl.lightgroups]: vl.lightgroups.add(name=name)
    o.lightgroup = name; return o
def world_group(name):
    vl = bpy.context.scene.view_layers[0]
    if name not in [g.name for g in vl.lightgroups]: vl.lightgroups.add(name=name)
    bpy.context.scene.world.lightgroup = name

def render_groups(out, denoise=True):
    """Renders once and writes out.<group>.npy (linear, H×W×3), each pass denoised with the scene's albedo and normal."""
    import OpenEXR, glob
    s = bpy.context.scene; vl = s.view_layers[0]; names = [g.name for g in vl.lightgroups]
    s.cycles.use_denoising = False; vl.cycles.denoising_store_passes = True
    tree = bpy.data.node_groups.new("comp", "CompositorNodeTree"); s.compositing_node_group = tree; s.render.use_compositing = True; s.render.compositor_device = "CPU"
    n, l = tree.nodes, tree.links
    rl = n.new("CompositorNodeRLayers"); rl.scene = s
    d = os.path.dirname(out) or "."; base = os.path.basename(out)
    fo = n.new("CompositorNodeOutputFile"); fo.directory = d; fo.file_name = base + "."
    fo.format.media_type = "MULTI_LAYER_IMAGE"; fo.format.file_format = "OPEN_EXR_MULTILAYER"; fo.format.color_depth = "16"; fo.format.exr_codec = "ZIP"
    sockets = {o.name: o for o in rl.outputs}
    for g in names:
        src = sockets.get("Combined_" + g)
        if src is None: raise RuntimeError(f"no pass for {g}: {list(sockets)}")
        fo.file_output_items.new("RGBA", g)
        if denoise:
            dn = n.new("CompositorNodeDenoise"); l.new(src, dn.inputs["Image"]); l.new(sockets["Denoising Normal"], dn.inputs["Normal"]); l.new(sockets["Denoising Albedo"], dn.inputs["Albedo"]); src = dn.outputs[0]
        l.new(src, fo.inputs[g])
    # The group needs an output of its own or the render has nothing to finish on.
    try:
        tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor"); go = n.new("NodeGroupOutput"); l.new(sockets["Image"], go.inputs[0])
    except Exception as e: print("group output:", e)
    s.render.filepath = os.path.join(d, base + ".beauty.png"); bpy.ops.render.render(write_still=True)
    files = sorted(glob.glob(os.path.join(d, base + ".*exr")), key=os.path.getmtime); print("exr", files)
    f = OpenEXR.File(files[-1]); W, H = s.render.resolution_x, s.render.resolution_y; res = {}
    chans = {}
    for p in f.parts: chans.update(p.channels)
    print("channels", list(chans)[:12])
    for g in names:
        key = next(k for k in chans if k == g or k.startswith(g + ".") or k.startswith(g))
        c = chans[key].pixels
        a = c[..., :3] if c.ndim == 3 else np.stack([next(chans[k].pixels for k in chans if k.startswith(g) and k.endswith(x)) for x in ("R", "G", "B")], -1)
        res[g] = np.asarray(a, dtype=np.float32); np.save(f"{out}.{g}.npy", res[g])
    return res

def develop(linear, path, exposure=None):
    """Linear light to a finished PNG, through the scene's own film response."""
    s = bpy.context.scene
    if exposure is not None: s.view_settings.exposure = exposure
    H, W = linear.shape[:2]; img = bpy.data.images.new("dev", W, H, float_buffer=True, alpha=False)
    px = np.ones((H, W, 4), dtype=np.float32); px[..., :3] = linear[::-1]; img.pixels.foreach_set(px.ravel()); img.update()
    s.render.image_settings.media_type = "IMAGE"; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGB"; s.render.image_settings.color_depth = "8"
    img.save_render(path, scene=s); bpy.data.images.remove(img); return path

def light_passes(res, base, groups, out, exposure=None):
    """out.base.png, and out.<g>.png holding exactly what that light adds on screen: base + pass = both, by plain addition."""
    from PIL import Image
    develop(sum(res[g] for g in base), out + ".base.png", exposure); b = np.asarray(Image.open(out + ".base.png").convert("RGB")).astype(np.int16)
    for g in groups:
        develop(sum(res[k] for k in base) + res[g], out + ".tmp.png", exposure); a = np.asarray(Image.open(out + ".tmp.png").convert("RGB")).astype(np.int16)
        Image.fromarray(np.clip(a - b, 0, 255).astype(np.uint8)).save(f"{out}.{g}.png")
    os.remove(out + ".tmp.png")

def glow_mat(name, path, color, k):
    """Marks that only add light: the surface under them stays exactly as it was."""
    m, n, l = _mat(name); o = n.new("ShaderNodeOutputMaterial"); add = n.new("ShaderNodeAddShader"); tr = n.new("ShaderNodeBsdfTransparent"); em = n.new("ShaderNodeEmission"); t = n.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path) if isinstance(path, str) else path
    if isinstance(path, str): t.image.colorspace_settings.name = "Non-Color"  # a drawn image would lose its pixels
    t.extension = "CLIP"; t.interpolation = "Cubic"
    mu = n.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; mu.inputs[1].default_value = k; em.inputs[0].default_value = (*color, 1)
    l.new(t.outputs[0], mu.inputs[0]); l.new(mu.outputs[0], em.inputs[1]); l.new(tr.outputs[0], add.inputs[0]); l.new(em.outputs[0], add.inputs[1]); l.new(add.outputs[0], o.inputs[0]); return m
def softbox(loc, target, w, h, color, k, hard="left", falloff=.85, name="softbox"):
    """A studio softbox seen only in reflections: one crisp edge, the other side falling away."""
    H, W = 128, 256; x = np.linspace(0, 1, W); y = np.linspace(0, 1, H)
    ex = np.clip(x / .03, 0, 1) * np.clip((1 - x) / falloff, 0, 1) ** 1.5; ex = ex if hard == "left" else ex[::-1]
    ey = np.clip(y / .10, 0, 1) * np.clip((1 - y) / .10, 0, 1); g = np.outer(ey, ex); px = np.ones((H, W, 4), dtype=np.float32); px[..., :3] = g[..., None]
    img = bpy.data.images.new(name, W, H, float_buffer=True, is_data=True); img.pixels.foreach_set(px.ravel()); img.update()
    o = plane(w, h, glow_mat(name, img, rgb(color), k), name=name); o.location = loc; from mathutils import Vector
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("Z", "Y").to_euler()
    o.visible_camera = False; o.visible_diffuse = False; o.visible_transmission = True; o.visible_shadow = False; return o
