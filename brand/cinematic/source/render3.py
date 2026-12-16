import bpy, json, sys, math, time, os
from mathutils import Vector, Matrix
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
POLY = json.load(open('/home/claude/ascervon/build/r3_polys.json'))
YAW = math.radians(-18)
def reset(res, spp, wide=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = spp; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 10; s.cycles.transmission_bounces = 10; s.cycles.glossy_bounces = 6; s.cycles.diffuse_bounces = 3
    s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.render.resolution_x = int(res*16/9) if wide else res; s.render.resolution_y = res; s.render.use_persistent_data = True
    try: s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        try: s.view_settings.view_transform = 'Filmic'; s.view_settings.look = 'Medium High Contrast'
        except Exception: pass
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.003, 0.004, 0.007, 1)
    return s
def principled(name, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = [n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    for k, v in kw.items():
        if k in b.inputs: b.inputs[k].default_value = v
    return m
def emit(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    e.inputs[0].default_value = (*color, 1); e.inputs[1].default_value = strength; nt.links.new(e.outputs[0], o.inputs[0]); return m
def emit_grad(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
    cr.color_ramp.interpolation = 'B_SPLINE'
    cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[0].color = (0, 0, 0, 1)
    cr.color_ramp.elements[1].position = 1.0; cr.color_ramp.elements[1].color = (0, 0, 0, 1)
    el = cr.color_ramp.elements.new(0.05); el.color = (1, 1, 1, 1)
    el2 = cr.color_ramp.elements.new(0.26); el2.color = (0.03, 0.03, 0.03, 1)
    nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Y'], cr.inputs[0]); nt.links.new(cr.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = strength
    e.inputs[0].default_value = (*color, 1); nt.links.new(mu.outputs[0], e.inputs[1]); nt.links.new(e.outputs[0], o.inputs[0]); return m
def bump(m, scale, strength, noise=9.0, detail=6.0, rough_var=0.0):
    nt = m.node_tree; b = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); nz = nt.nodes.new('ShaderNodeTexNoise'); bp = nt.nodes.new('ShaderNodeBump')
    mp.inputs['Scale'].default_value = scale; nz.inputs['Scale'].default_value = noise; nz.inputs['Detail'].default_value = detail
    bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = 0.01
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    if rough_var:
        ma = nt.nodes.new('ShaderNodeMapRange'); ma.inputs[3].default_value = b.inputs['Roughness'].default_value - rough_var; ma.inputs[4].default_value = b.inputs['Roughness'].default_value + rough_var
        nt.links.new(nz.outputs['Fac'], ma.inputs[0]); nt.links.new(ma.outputs[0], b.inputs['Roughness'])
    return m
def softbox(name, loc, rot, size, color, strength, cam=False):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = (size[0], size[1], 1)
    o.data.materials.append(emit(name, color, strength)); o.visible_camera = cam; return o
def curve_obj(name, rings_list, extrude, bevel, res=3):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for ext, holes in rings_list:
        for ring in [ext] + holes:
            pts = ring[:-1]; sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1)
            for p, (x, y) in zip(sp.points, pts): p.co = ((x-120)/100.0, (120-y)/100.0, 0, 1)
            sp.use_cyclic_u = True
    cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = res
    ob = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.ops.object.convert(target='MESH'); ob.rotation_euler = (math.radians(90), 0, 0)
    try: bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
    except Exception: pass
    return ob
MAT = {
 'titanium': lambda: bump(principled('ti', **{'Base Color': (0.55, 0.54, 0.525, 1), 'Metallic': 1.0, 'Roughness': 0.27}), (2.0, 520.0, 2.0), 0.05, rough_var=0.05),
 'platinum': lambda: principled('pt', **{'Base Color': (0.88, 0.87, 0.85, 1), 'Metallic': 1.0, 'Roughness': 0.045}),
 'crystal': lambda: principled('gl', **{'Base Color': (0.95, 0.975, 1.0, 1), 'Roughness': 0.0, 'IOR': 1.56, 'Transmission Weight': 1.0}),
 'liquid': lambda: principled('lq', **{'Base Color': (0.90, 0.95, 1.0, 1), 'Roughness': 0.015, 'IOR': 1.38, 'Transmission Weight': 1.0, 'Coat Weight': 1.0, 'Coat Roughness': 0.02}),
 'blackchrome': lambda: principled('bc', **{'Base Color': (0.03, 0.031, 0.037, 1), 'Metallic': 1.0, 'Roughness': 0.06}),
 'cobalt': lambda: bump(principled('ck', **{'Base Color': (0.045, 0.046, 0.05, 1), 'Metallic': 1.0, 'Roughness': 0.3}), (2.0, 520.0, 2.0), 0.04),
 'spectral': lambda: principled('sp', **{'Base Color': (0.97, 0.98, 1.0, 1), 'Roughness': 0.0, 'IOR': 1.62, 'Transmission Weight': 1.0, 'Thin Film Thickness': 430.0, 'Thin Film IOR': 1.4}),
}
def build_symbol(sym, mat):
    liquid = mat == 'liquid'; glassy = mat in ('crystal', 'spectral')
    ex = 0.17 if liquid else (0.15 if glassy else 0.12)
    thin = sym in ('f3',)
    bv = (0.03 if thin else 0.065) if liquid else (0.018 if glassy else 0.011)
    root = bpy.data.objects.new('root', None); bpy.context.collection.objects.link(root)
    objs = []
    parts = POLY[sym]['parts']
    for i, pr in enumerate(parts):
        ob = curve_obj(f'{sym}{i}', [pr], ex, bv, res=7 if liquid else 4)
        if sym == 'filament' and i == 0 and mat in ('cobalt', 'titanium', 'blackchrome', 'platinum'):
            ob.data.materials.append(emit('rod', (0.035, 0.13, 1.0), 5.0))
        else: ob.data.materials.append(MAT[mat]())
        ob.parent = root; objs.append(ob)
    glow = []
    if mat == 'cobalt':
        for j, gp in enumerate(POLY[sym]['glow']):
            g = curve_obj(f'glow{j}', [gp], 0.004, 0.0)
            g.data.materials.append(emit('cob', (0.03, 0.11, 1.0), 13.0)); g.parent = root; glow.append(g)
    root.rotation_euler = (0, 0, YAW)
    bpy.context.view_layer.update()
    zmin = min((o.matrix_world @ v.co).z for o in objs for v in o.data.vertices)
    return root, objs, glow, zmin
def env_gallery(zmin, mat, key=1.0):
    # plinth, polished concrete floor, back wall with a tall slot of light
    ph = 0.42
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.1, zmin - ph/2 - 0.001)); pl = bpy.context.object; pl.scale = (3.3, 1.5, ph)
    bm = bpy.ops.object.modifier_add(type='BEVEL'); pl.modifiers[-1].width = 0.012; pl.modifiers[-1].segments = 3
    pl.data.materials.append(bump(principled('plinth', **{'Base Color': (0.018, 0.018, 0.02, 1), 'Roughness': 0.16}), (6, 6, 6), 0.015, noise=40))
    zf = zmin - ph
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, zf)); fl = bpy.context.object
    fl.data.materials.append(bump(principled('floor', **{'Base Color': (0.03, 0.03, 0.033, 1), 'Roughness': 0.34}), (3, 3, 3), 0.05, noise=5, rough_var=0.12))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 6.5, zf + 6), rotation=(math.radians(90), 0, 0)); wl = bpy.context.object; wl.scale = (40, 14, 1)
    wl.data.materials.append(bump(principled('wall', **{'Base Color': (0.016, 0.016, 0.018, 1), 'Roughness': 0.62}), (1.2, 1.2, 14), 0.25, noise=3))
    cool = (0.72, 0.82, 1.0)
    softbox('slot', (0.95, 6.44, zf + 3.6), (math.radians(90), 0, 0), (0.16, 7.2), cool, 55.0*max(key, 0.55), cam=True)
    softbox('key', (-2.8, -3.4, zmin + 3.6), (math.radians(52), 0, math.radians(-38)), (3.0, 1.8), (1.0, 0.97, 0.93), 13*key)
    softbox('stripL', (-3.3, 0.2, zmin + 1.0), (math.radians(90), 0, math.radians(-78)), (0.3, 3.4), (0.85, 0.9, 1.0), 22*key)
    softbox('stripR', (3.3, -0.8, zmin + 1.2), (math.radians(90), 0, math.radians(68)), (0.25, 3.0), (0.9, 0.93, 1.0), 12*key)
    softbox('top', (0.2, 0.4, zmin + 4.4), (0, 0, 0), (4.2, 2.0), (1, 1, 1), 4*key)
    big = 2.4 if mat in ('platinum', 'blackchrome') else 0.8
    softbox('front', (-0.6, -7.5, zmin + 4.8), (math.radians(60), 0, math.radians(-6)), (9, 4.5), (1, 1, 1), big*key)
    softbox('frontL', (-4.6, -4.2, zmin + 1.6), (math.radians(84), 0, math.radians(-50)), (2.4, 3.4), (0.92, 0.95, 1.0), (4.2 if mat in ('platinum', 'blackchrome') else 1.1)*key)
    return zf
def env_water(zmin, mat, key=1.0):
    # still black water to the horizon, a low band of cobalt light behind
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, zmin - 0.004)); fl = bpy.context.object
    fl.data.materials.append(bump(principled('water', **{'Base Color': (0.004, 0.005, 0.008, 1), 'Roughness': 0.015, 'Metallic': 0.0, 'IOR': 1.33}), (1.4, 4.0, 1.4), 0.035, noise=2.2, detail=2.0))
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 38, zmin + 5.0), rotation=(math.radians(90), 0, 0)); hz = bpy.context.object; hz.scale = (140, 10.4, 1)
    hz.data.materials.append(emit_grad('horizon', (0.02, 0.08, 0.8), 2.6))
    softbox('key', (-2.8, -3.4, zmin + 3.6), (math.radians(52), 0, math.radians(-38)), (3.0, 1.8), (1.0, 0.97, 0.93), 10*key)
    softbox('stripL', (-3.3, 0.6, zmin + 1.0), (math.radians(90), 0, math.radians(-78)), (0.3, 3.4), (0.8, 0.88, 1.0), 26*key)
    softbox('stripR', (3.3, -0.4, zmin + 1.2), (math.radians(90), 0, math.radians(68)), (0.25, 3.0), (0.9, 0.93, 1.0), 14*key)
    softbox('top', (0.2, 0.8, zmin + 4.4), (0, 0, 0), (4.2, 2.0), (1, 1, 1), 5*key)
    softbox('back', (0.4, 4.6, zmin + 1.0), (math.radians(90), 0, 0), (5, 1.6), (0.3, 0.45, 1.0), 3.5*key)
    if mat == 'spectral':
        softbox('c1', (-4.6, 2.2, zmin + 1.2), (math.radians(90), 0, math.radians(-125)), (0.7, 2.8), (0.12, 0.25, 1.0), 60)
        softbox('c2', (0.2, 3.0, zmin + 5.2), (math.radians(125), 0, math.radians(180)), (2.4, 0.7), (0.2, 0.85, 1.0), 45)
        softbox('c3', (5.4, 2.2, zmin + 1.2), (math.radians(90), 0, math.radians(125)), (0.7, 2.8), (0.55, 0.3, 1.0), 60)
    return zmin
def camera(s, zmin, dist=7.4, h=0.5, look=0.98, lens=85, x=0.9, fstop=4.0, focus=None):
    cam = bpy.data.cameras.new('c'); cam.lens = lens; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co)
    co.location = (x, -dist, zmin + h); s.camera = co
    tgt = Vector((0.0, 0, zmin + look)); d = tgt - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if fstop: cam.dof.use_dof = True; cam.dof.focus_distance = d.length - 0.05; cam.dof.aperture_fstop = fstop
    return co
def still(sym, mat, env, res, spp, out, wide=False):
    t0 = time.time(); s = reset(res, spp, wide)
    root, objs, glow, zmin = build_symbol(sym, mat)
    dim = 0.3 if mat == 'cobalt' else 1.0
    if env == 'gallery': env_gallery(zmin, mat, key=dim)
    else: env_water(zmin, mat, key=dim)
    camera(s, zmin, dist=8.6 if wide else 7.2, lens=85)
    s.render.filepath = out; s.render.image_settings.file_format = 'PNG'
    bpy.ops.render.render(write_still=True); print('DONE', sym, mat, env, res, round(time.time()-t0, 1), flush=True)
def anim(sym, res, spp, frames, outdir):
    t0 = time.time(); s = reset(res, spp, wide=True); s.cycles.use_adaptive_sampling = False
    root, objs, glow, zmin = build_symbol(sym, 'cobalt')
    # titanium body for the reveal: light first, then form
    for o in objs:
        if not (sym == 'filament' and o.name.endswith('0')): o.data.materials.clear(); o.data.materials.append(MAT['titanium']())
    env_gallery(zmin, 'titanium', key=1.0)
    lights = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].name.split('.')[0] in ('key', 'stripL', 'stripR', 'top', 'front', 'frontL', 'slot')]
    cam = camera(s, zmin, dist=11.8, lens=85, x=0.0, h=0.7, look=1.04, fstop=None)
    s.frame_start = 1; s.frame_end = frames
    def ease(t): return t*t*(3-2*t)
    os.makedirs(outdir, exist_ok=True)
    base = {o.name: o.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value for o in lights}
    gb = [g.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value for g in glow]
    rod = [o for o in objs if o.data.materials and o.data.materials[0].name.startswith('rod')]
    for f in range(1, frames+1):
        t = (f-1)/(frames-1)
        gl = ease(min(1, t/0.3)); kl = ease(max(0, min(1, (t-0.22)/0.5)))
        yaw = math.radians(-34 + 34*ease(min(1, t/0.86)))
        root.rotation_euler = (0, 0, yaw)
        for g, b0 in zip(glow, gb): g.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value = b0*gl
        for r in rod: r.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value = 5*gl
        for o in lights: o.data.materials[0].node_tree.nodes['Emission'].inputs[1].default_value = base[o.name]*(0.02 + 0.98*kl)*(0.6 if o.name.startswith('slot') else 1)
        s.frame_set(f); s.render.filepath = f'{outdir}/{f:03d}.png'; bpy.ops.render.render(write_still=True)
    print('DONE anim', sym, frames, round(time.time()-t0, 1), flush=True)

WP = None
def flat_obj(name, rings_list, sx, ox, oz, extrude, bevel, depth_axis='wall'):
    """polygons in y-down units -> object. wall: stands on XZ plane facing -Y. table: lies on XY facing +Z."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    for ext, holes in rings_list:
        for ring in [ext] + holes:
            pts = ring[:-1]; sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1)
            for p, (x, y) in zip(sp.points, pts): p.co = (ox + x*sx, oz - y*sx, 0, 1)
            sp.use_cyclic_u = True
    cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = 2
    ob = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    if depth_axis == 'wall': ob.rotation_euler = (math.radians(90), 0, 0)
    return ob
def lockup_parts(sym, wk, sym_h, gap, wm_h):
    """returns list of (rings, scale, ox, oz) with total width, laid out left to right, vertically centred on 0"""
    global WP
    WP = WP or json.load(open('/home/claude/ascervon/build/wordmarks3_polys.json'))
    sp = POLY[sym]['parts']; xs = [x for e, h in sp for x, y in e]; ys = [y for e, h in sp for x, y in e]
    s1 = sym_h/(max(ys)-min(ys)); w1 = (max(xs)-min(xs))*s1
    wp = WP[wk]; xw = [x for e, h in wp for x, y in e]; yw = [y for e, h in wp for x, y in e]
    s2 = wm_h/(max(yw)-min(yw)); w2 = (max(xw)-min(xw))*s2
    tot = w1 + gap + w2; x0 = -tot/2
    return [(sp, s1, x0 - min(xs)*s1, sym_h/2 + min(ys)*s1), (wp, s2, x0 + w1 + gap - min(xw)*s2, wm_h/2 + min(yw)*s2)], tot
def sign(sym, wk, res, spp, out):
    t0 = time.time(); s = reset(res, spp, wide=True)
    parts, tot = lockup_parts(sym, wk, 1.0, 0.34, 0.36)
    for i, (rings, sc, ox, oz) in enumerate(parts):
        ob = flat_obj(f'p{i}', rings, sc, ox, oz, 0.03, 0.004); ob.location = (0, -0.075, 1.75)
        ob.data.materials.append(MAT['titanium']())
        g = flat_obj(f'g{i}', rings, sc, ox, oz, 0.002, 0.0); g.location = (0, -0.036, 1.75); g.data.materials.append(emit('halo', (0.05, 0.16, 1.0), 4.5)); g.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 3), rotation=(math.radians(90), 0, 0)); wl = bpy.context.object; wl.scale = (40, 12, 1)
    wl.data.materials.append(bump(principled('wall', **{'Base Color': (0.035, 0.035, 0.038, 1), 'Roughness': 0.55}), (1.5, 1.5, 9), 0.3, noise=3.5, rough_var=0.1))
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0)); fl = bpy.context.object
    fl.data.materials.append(bump(principled('floor', **{'Base Color': (0.02, 0.02, 0.022, 1), 'Roughness': 0.12}), (3, 3, 3), 0.03, noise=5, rough_var=0.06))
    softbox('wash', (0, -0.5, 3.75), (math.radians(-30), 0, 0), (6.5, 0.2), (1.0, 0.96, 0.9), 70)
    softbox('fill', (-3, -6, 3.0), (math.radians(70), 0, math.radians(-25)), (5, 3), (0.9, 0.93, 1.0), 3.2)
    softbox('fr', (2.0, -7, 2.2), (math.radians(86), 0, math.radians(16)), (7, 3.5), (1, 1, 1), 1.6)
    softbox('slot', (-5.2, -0.02, 2.0), (math.radians(90), 0, 0), (0.1, 4.0), (0.72, 0.82, 1.0), 40, cam=True)
    cam = bpy.data.cameras.new('c'); cam.lens = 40; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co)
    co.location = (2.6, -6.2, 1.35); s.camera = co; d = Vector((-0.15, 0, 1.72)) - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.dof.use_dof = True; cam.dof.focus_distance = d.length; cam.dof.aperture_fstop = 5.6
    s.render.filepath = out; bpy.ops.render.render(write_still=True); print('DONE sign', sym, round(time.time()-t0, 1), flush=True)
def card(sym, wk, res, spp, out):
    t0 = time.time(); s = reset(res, spp, wide=True)
    WPl = json.load(open('/home/claude/ascervon/build/wordmarks3_polys.json'))
    def mk(loc, rot, face):
        root = bpy.data.objects.new('card', None); bpy.context.collection.objects.link(root)
        bpy.ops.mesh.primitive_cube_add(size=1); c = bpy.context.object; c.scale = (0.85, 0.55, 0.008); c.location = (0, 0, 0.004)
        bpy.ops.object.modifier_add(type='BEVEL'); c.modifiers[-1].width = 0.0015; c.modifiers[-1].segments = 2
        c.data.materials.append(bump(principled('anod', **{'Base Color': (0.012, 0.012, 0.014, 1), 'Metallic': 1.0, 'Roughness': 0.36}), (300, 2, 2), 0.035, rough_var=0.05)); c.parent = root
        if face == 'sym':
            sp = POLY[sym]['parts']; xs = [x for e, h in sp for x, y in e]; ys = [y for e, h in sp for x, y in e]; sc = 0.2/(max(ys)-min(ys))
            ob = flat_obj('m', sp, sc, -(min(xs)+max(xs))/2*sc, (min(ys)+max(ys))/2*sc, 0.0006, 0.0, 'table')
        else:
            wp = WPl[wk]; xs = [x for e, h in wp for x, y in e]; ys = [y for e, h in wp for x, y in e]; sc = 0.042/(max(ys)-min(ys))
            ob = flat_obj('m', wp, sc, -0.36 - min(xs)*sc, -0.16 + max(ys)*sc, 0.0006, 0.0, 'table')
        ob.location = (0, 0, 0.0086); ob.data.materials.append(principled('foil', **{'Base Color': (0.86, 0.87, 0.9, 1), 'Metallic': 1.0, 'Roughness': 0.09})); ob.parent = root
        root.location = loc; root.rotation_euler = rot
    mk((-0.22, 0.12, 0.0), (0, 0, math.radians(-9)), 'sym')
    mk((0.36, -0.2, 0.0165), (math.radians(0), math.radians(-1.2), math.radians(12)), 'wm')
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0)); fl = bpy.context.object
    fl.data.materials.append(bump(principled('stone', **{'Base Color': (0.02, 0.02, 0.023, 1), 'Roughness': 0.42}), (5, 5, 5), 0.12, noise=7, rough_var=0.14))
    softbox('key', (-1.4, 1.6, 1.6), (math.radians(-42), math.radians(-30), 0), (2.2, 0.5), (1.0, 0.97, 0.93), 30)
    softbox('rim', (1.8, 0.9, 0.7), (math.radians(-60), math.radians(50), 0), (0.2, 2.0), (0.5, 0.65, 1.0), 26)
    softbox('top', (0, -0.3, 2.4), (0, 0, 0), (3, 2), (1, 1, 1), 1.2)
    softbox('refl', (-0.2, 2.7, 2.05), (math.radians(-52), 0, 0), (3.2, 1.3), (0.95, 0.97, 1.0), 4.6)
    cam = bpy.data.cameras.new('c'); cam.lens = 70; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co)
    co.location = (0.25, -2.5, 2.0); s.camera = co; d = Vector((0.06, -0.04, 0)) - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.dof.use_dof = True; cam.dof.focus_distance = d.length; cam.dof.aperture_fstop = 5.6
    s.render.filepath = out; bpy.ops.render.render(write_still=True); print('DONE card', sym, round(time.time()-t0, 1), flush=True)
mode = args[0]
if mode == 'sign': sign(args[1], args[2], int(args[3]), int(args[4]), args[5])
elif mode == 'card': card(args[1], args[2], int(args[3]), int(args[4]), args[5])
if mode == 'still': still(args[1], args[2], args[3], int(args[4]), int(args[5]), args[6], wide=len(args) > 7)
elif mode == 'anim': anim(args[1], int(args[2]), int(args[3]), int(args[4]), args[5])
elif mode == 'queue':
    for line in open(args[1]).read().strip().split('\n'):
        a = line.split()
        if not a or a[0].startswith('#'): continue
        tgt = a[6] if a[0] == 'still' else a[5]
        if os.path.exists(tgt) or os.path.exists(tgt + '/044.png'): print('SKIP', tgt, flush=True); continue
        try:
            if a[0] == 'sign': sign(a[1], a[2], int(a[3]), int(a[4]), a[5])
            elif a[0] == 'card': card(a[1], a[2], int(a[3]), int(a[4]), a[5])
            elif a[0] == 'still': still(a[1], a[2], a[3], int(a[4]), int(a[5]), a[6], wide=len(a) > 7)
            else: anim(a[1], int(a[2]), int(a[3]), int(a[4]), a[5])
        except Exception as e: print('FAIL', line, e, flush=True)
