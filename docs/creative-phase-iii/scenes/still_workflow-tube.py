"""Pneumatic mail: a glass tube on a white wall ends in a brass mouth; a capsule with a rolled bill stands in it.
run.sh scenes/still_workflow-tube.py [wide|tall] [sketch|proof|final] part=all|base [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("workflow-tube", part="all", el=50, az=-22, h=4.9, ax=.46, ay=.43, roll=0, lens=85, blur=5, z=1.34, sun=1, sun_el=42, sun_az=-150, soft=2.0, shade=.16, warm=1, blush=1, cx=2.65, face=14, dark=1, dens=5, px=1.05, py=-1.62, key=1)
if j.kind == "tall": vars(j.p).update(dict(h=6.9, ax=.25, ay=.55, roll=10, az=-28) | j.given)
if j.p.part != "all": j.path = j.path.replace("workflow-tube-", f"workflow-tube-{j.p.part}-")
p = j.p; st = T.morning(j.w, j.h, j.spp, size=4.0, at=(1.5, 0, 0), sun=p.sun, sun_el=p.sun_el, sun_az=p.sun_az, soft=p.soft, shade=p.shade, warm=p.warm, blush=p.blush, crop=j.crop)
st.s.cycles.transmission_bounces = 14; st.s.cycles.max_bounces = 16; st.s.cycles.transparent_max_bounces = 24; st.s.cycles.caustics_refractive = False; st.s.cycles.caustics_reflective = False
ART = T.TEX + "workflow-tube/"
def clear(name, tint, shade, rough=.0):
    h = T.Hand(name, color=(1, 1, 1), glass=1.0, rough=rough, ior=1.48)
    lp = h.n.new("ShaderNodeLightPath"); tr = h.n.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (*shade, 1); m = h.n.new("ShaderNodeMixShader"); h.l.new(lp.outputs["Is Shadow Ray"], m.inputs[0]); h.l.new(h.p.outputs[0], m.inputs[1]); h.l.new(tr.outputs[0], m.inputs[2]); h.l.new(m.outputs[0], h.out.inputs[0])
    a = h.n.new("ShaderNodeVolumeAbsorption"); a.inputs[0].default_value = (*tint, 1); a.inputs[1].default_value = p.dens; h.l.new(a.outputs[0], h.out.inputs[1]); return h.m
def print_(name, img, tooth=1.0):
    m = T.paper(ART + img, name, tooth=tooth); return m
brass = T.brass("brass", age=.10, rough=.13); satin = T.brass("satin brass", age=.0, rough=.24); dark = T.lacquer("fill", (.004, .004, .006), .35); felt = T.weave("felt", color=(.022, .021, .040), thread=.02, twill=False, sheen=.3)
glass = clear("tube", (.70, .74, .95), (.93, .94, .97)); pane = clear("pane", (.86, .88, .97), (.96, .96, .98))
AX = Matrix.Translation((0, 0, p.z)) @ Matrix.Rotation(math.pi / 2, 4, "Y")            # a turned part's z becomes the tube's x
def turn(prof, mat, x=0, bevel=.012, seg=256, closed=True, name="part"):
    o = T.lathe(prof, mat, bevel=bevel, seg=seg, closed=closed, name=name); o.matrix_world = Matrix.Translation((x, 0, 0)) @ AX; return o
# ---- the tube and its mouth
turn([(.945, .30), (1.0, .30), (1.0, 14), (.945, 14)], glass, name="glass", bevel=.004, seg=360); tubeglass = bpy.context.collection.objects["glass"]; front = []
bell = turn([(.955, .92), (.955, .30, .1), (1.02, .04, .1), (1.17, -.13, .05), (1.23, -.17, .03), (1.30, -.13, .03), (1.30, -.06, .03), (1.235, -.02, .02), (1.13, .10, .10), (1.075, .28, .10), (1.075, .50), (1.15, .50), (1.15, .59), (1.115, .59), (1.115, .83), (1.15, .83), (1.15, .92)][::-1], brass, name="bell", seg=360)
import bmesh
def outward(o):
    bm = bmesh.new(); bm.from_mesh(o.data); v = bm.calc_volume(signed=True); bm.free()
    if v < 0:
        o.data.flip_normals(); print("flipped", o.name)
outward(bell); front.append(bell)
for k in range(8):
    a = math.radians(k * 45 + 20); s = T.screw(.062, satin, "slot", turn=37 * k, dome=.45); front.append(s); s.matrix_world = AX @ Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((1.113, 0, .71)) @ Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Rotation(k * .9, 4, "Z")
foot = S.rounded_slab(.50, .9, p.z - .9, r=.08, bevel=.03, mat=brass, name="foot"); foot.location = (.71, 0, (p.z - .9) / 2)
# ---- the plate of the station
def plate():
    q = S.rounded_slab(2.30, .62, .07, r=.05, bevel=.014, mat=T.brushed_steel("plate brass", "along", color=(.83, .65, .37), rough=.24, lines=.6), name="plate"); bpy.context.view_layer.update(); q.data.transform(q.matrix_world); q.matrix_world = Matrix(); a = np.empty(len(q.data.vertices) * 3, np.float32); q.data.vertices.foreach_get("co", a); q.data.transform(Matrix.Translation((0, 0, -a[2::3].max())))
    w = T.words("Accounting", "inter-600", cap=.235, depth=.024, chamfer=.005, track=.012, align="center", mat=dark); w.data.transform(Matrix.Translation((0, -.115, 0)))
    v = np.empty(len(w.data.vertices) * 3, np.float32); w.data.vertices.foreach_get("co", v); xs = np.sort(v[::3]); gaps = [(a + b) / 2 for a, b in zip(xs[:-1], xs[1:]) if b - a > .012]
    bm = bmesh.new(); bm.from_mesh(q.data)   # divisions between the letters: one long face around ten holes tessellates badly
    for x in [xs[0] - .03] + gaps + [xs[-1] + .03]: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(x, 0, 0), plane_no=(1, 0, 0))
    bm.to_mesh(q.data); bm.free(); T.cut(q, w); T.dress(q, sharp=30); q.location = (p.px, p.py, .072)
    for x in (-1, 1): T.screw(.048, satin, "slot", turn=25 + 50 * x, loc=(p.px + x * 1.04, p.py, .072))
plate()
# ---- the capsule
cap = []
def add(o): cap.append(o); return o
L = 1.02                                                     # half the length of the clear body
if p.part != "base":
    for s in (-1, 1):
        def end(prof, mat, name, **k):
            o = T.lathe(prof, mat, closed=k.pop("closed", True), name=name, **k); o.matrix_world = Matrix.Translation((p.cx, 0, 0)) @ AX @ (Matrix() if s > 0 else Matrix.Rotation(math.pi, 4, "X")); return add(o)
        end([(.60, L - .10), (.80, L - .10), (.80, L + .02), (.775, L + .03), (.775, L + .07), (.80, L + .08), (.80, L + .30), (.72, L + .38), (.30, L + .40), (0, L + .40)][0:], brass, "cap", bevel=.012, seg=256, closed=False)
        end([(.78, L + .095), (.925, L + .095), (.925, L + .285), (.78, L + .285)], felt, "felt", bevel=.03, seg=200)
        end([(0, L + .39), (.16, L + .39), (.16, L + .44), (.24, L + .47), (.24, L + .53), (.20, L + .56), (0, L + .56)], satin, "knob", bevel=.014, seg=96, closed=False)
    b = T.lathe([(.70, -L), (.745, -L), (.745, L), (.70, L)], pane, bevel=.003, seg=256, closed=True, name="body"); b.matrix_world = Matrix.Translation((p.cx, 0, 0)) @ AX; add(b)
    def roll(r, x0, x1, mat, name, turns=1.0, pitch=0.0, a0=0.0, th=.006, u=(0, 1), wob=0.0):
        """Paper around the axis. v of the print runs around it, its middle faces the lens."""
        n = int(200 * turns); m = 24; V, UV = [], []; view = math.radians(90 - p.el + 0) - math.radians(p.face)
        for i in range(n + 1):
            t = i / n * turns; a = view + math.pi - 2 * math.pi * t + a0; rr = r - pitch * t
            for k in range(m + 1): q = k / m; g = rr + wob * math.sin(q * 5 + a * 2); V.append((x0 + (x1 - x0) * q, -g * math.sin(a), g * math.cos(a))); UV.append((u[0] + (u[1] - u[0]) * q, t if t < 1 else .98))
        F = [(i * (m + 1) + k, (i + 1) * (m + 1) + k, (i + 1) * (m + 1) + k + 1, i * (m + 1) + k + 1) for i in range(n) for k in range(m)]; o = T.mesh(V, F, mat, name, sharp=0); lay = o.data.uv_layers.new(name="UV")
        for l in o.data.loops: lay.data[l.index].uv = UV[l.vertex_index]
        s = o.modifiers.new("t", "SOLIDIFY"); s.thickness = th; s.offset = 0; o.location = (p.cx, 0, p.z - .10); return add(o)
    roll(.58, -.96, .94, print_("bill", "bill.png"), "bill", turns=3.0, pitch=.022, wob=.003)
    roll(.592, .30, .86, print_("band", "band.png", .6), "band", turns=1.0)
# ---- what the glass sees: a long window and black flags
if p.dark:
    blk = S.principled("flag", (.004, .004, .006), 1.0, spec=0)
    for nm, y, z, w, hh in (("flag-top", 5.6, 4.2, 30, 2.2), ("flag-low", -9.0, 2.2, 30, 2.6)):
        f = T.mesh([(-w / 2, 0, -hh / 2), (w / 2, 0, -hh / 2), (w / 2, 0, hh / 2), (-w / 2, 0, hh / 2)], [(0, 1, 2, 3)], blk, nm); f.location = (2, y, z); S.look_at(f, Vector((2, 0, p.z))) if False else None
        f.rotation_euler = (math.atan2(z - p.z, abs(y)) * (1 if y > 0 else -1), 0, 0); f.visible_camera = False; f.visible_diffuse = False; f.visible_shadow = False; f.visible_transmission = False
T.box(st, "window", -40, 62, 2.2, 3.4, .55, (240, 240, 255), 3.0 * p.key, hard="left", falloff=.5)
T.cam(j.kind, (0, 0, p.z), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(p.cx, -.45, p.z + .4), blur=p.blur, roll=p.roll)
c = lambda x: T.where((x, 0, p.z)); print("mouth", c(0), "capsule", c(p.cx), "capsule +2", c(p.cx + 2), "+4", c(p.cx + 4), "plate", T.where((p.px, p.py, 0)))
if p.part == "layers":   # the capsule behind its glass, without the mouth in front of it; then two masks
    n = st.s.cycles.samples; T.alone(j.path.replace(".png", ".a.png"), st, cap + [tubeglass]); T.alone(j.path.replace(".png", ".s.png"), st, cap); st.s.cycles.samples = 12; T.alone(j.path.replace(".png", ".f.png"), st, front)
else: T.finish(j.path, st)
