"""The agent's employee badge: a thick white card in a clear tray, a steel hook, a woven lanyard. One strip of peach foil.
run.sh scenes/still_agent-badge.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("agent-badge", el=25, az=-14, turn=-34, h=2.62, ax=.69, ay=.68, tx=0, ty=0, lens=85, blur=5, key=1, pool=.6, back=0, warm=1, boxes=0, roll=0, paz=162.5, pel=26, pw=.12, ph=1.6, pk=1.6, kel=20, kaz=-140, coat=1.0, crough=.05, pale=.74, met=.35, wk=.34, kd=.85, kw=.7, kx=-.7, ky=-1.0, pf=.4, kick=.5, kiaz=-50, kiel=38)
if j.kind == "tall": vars(j.p).update(dict(h=3.72, ax=.645, ay=.72, turn=-24, el=30, pel=31) | j.given)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.4, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, p.kd, p.kw, p.kw * .6, T.LAVENDER, 2.0 * p.key, at=(p.kx, p.ky, 0), fall=.4)
ART = T.TEX + "agent-badge/"
steel = T.brushed_steel("steel", grain="along", rough=.2, lines=.5, bevel=.006); wire = T.polished("wire", rough=.09); turned = T.brushed_steel("turned", rough=.16, lines=.5)

def clear():
    """Polycarbonate: glass for the eye, open to the light of the lamps."""
    h = T.Hand("clear", color=(1, 1, 1), glass=1.0, rough=.02, ior=1.5); sm = h.smudge(1.4); h.set(rough=h.range(sm, 0, 1, .0, .06))
    lp = h.n.new("ShaderNodeLightPath"); tr = h.n.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (.82, .84, .90, 1); m = h.n.new("ShaderNodeMixShader"); h.l.new(lp.outputs["Is Shadow Ray"], m.inputs[0]); h.l.new(h.p.outputs[0], m.inputs[1]); h.l.new(tr.outputs[0], m.inputs[2]); h.l.new(m.outputs[0], h.out.inputs[0])
    a = h.n.new("ShaderNodeVolumeAbsorption"); a.inputs[0].default_value = (.80, .84, .98, 1); a.inputs[1].default_value = .5; h.l.new(a.outputs[0], h.out.inputs[1]); return h.m
def pvc(name, img, foil=False):
    """Printed card: a satin laminate, the ink pressed in a little."""
    h = T.Hand(name, spec=.45 if foil else .15); t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(ART + img); t.interpolation = "Cubic"; t.extension = "EXTEND"; ink = h.node("RGBToBW", Color=t.outputs[0]); sm = h.smudge(1.1); sc = h.scratches(.9)
    if foil:
        c = np.array(S.rgb(T.PEACH)); c = c / np.array(S.rgb(T.LAVENDER)) ** .8; c = tuple((c / c.max()) ** p.pale * .92); k = h.range(ink, .1, .5, 0, 1); fine = h.noise(38, 3, .5)
        h.set(color=h.mix(k, (.010, .009, .012), c), metal=h.math("MULTIPLY", k, p.met), rough=h.math("ADD", h.range(sm, 0, 1, .30, .40), h.math("MULTIPLY", sc, .1)), normal=h.bump(h.math("ADD", ink, h.math("MULTIPLY", fine, .08)), .004, .6), coat=.25, coat_rough=.10)
    else: h.set(color=h.mix(h.math("MULTIPLY", sc, .10), t.outputs[0], (.45, .45, .5)), rough=.42, coat=p.coat, coat_rough=h.math("ADD", h.range(sm, 0, 1, p.crough, p.crough * 1.8), h.math("MULTIPLY", sc, .1)), normal=h.bump(h.math("ADD", h.math("MULTIPLY", ink, 1.0), h.math("MULTIPLY", h.noise(160, 3), .02)), .003, .45))
    return h.m
glass = clear(); core = S.principled("core", (.72, .71, .74), .5, coat=.3)
W, H = 2.2, 3.0; m = .12; TOP = .62                       # the card, the tray's rim, the tab with the slot
HW, HH = W + 2 * m, H + 2 * m + TOP; cy = TOP / 2           # card centered on the origin
def slab(w, h, d, r, bevel, mat, x=0, y=0, z=0, name="slab"):
    o = S.rounded_slab(w, h, d, r=r, bevel=bevel, seg=12, mat=mat, name=name); bpy.context.view_layer.update(); o.data.transform(o.matrix_world); o.matrix_world = Matrix(); a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", a); a = a.reshape(-1, 3)
    o.data.transform(Matrix.Translation((x, y, z - a[:, 2].min()))); return o
tray = slab(HW, HH, .21, .20, .028, glass, 0, cy, 0, "tray")
T.cut(tray, [slab(W + .03, H + .03, .5, .125, .012, glass, 0, 0, .085), slab(.92, .19, .8, .094, .001, glass, 0, H / 2 + m + TOP * .50, -.2)], solver="EXACT"); T.dress(tray, sharp=30)
card = T.sheet(W, H, pvc("card", "card.png"), thick=.055, r=.11, wave=.002, edge=core, name="card"); card.location.z = .088
foil = T.sheet(W * .9995, W * 560 / 1760, pvc("foil", "foil.png", True), thick=.004, wave=.0005, name="foil"); foil.location = (0, -H / 2 + W * 280 / 1760 + .13, .088 + .0565)

# ---- the hook: a wire loop through the slot, a swivel, a folded steel crimp
ye = H / 2 + m + TOP; ys = H / 2 + m + TOP * .5
loop = [(0, ys + .03, -.05), (0, ys, .10), (0, ys + .03, .28), (0, ys + .16, .37), (0, ye + .16, .36), (0, ye + .36, .27), (0, ye + .43, .14), (0, ye + .36, .0), (0, ye + .16, -.12), (0, ys + .16, -.13)]
hook = T.tube(loop, .052, wire, "hook", closed=True, res=10)
def along_y(o, y, z=.14, x=0): o.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(-math.pi / 2, 4, "X")); return o
sw = T.lathe([(0, 0), (.115, 0), (.135, .02), (.135, .10), (.095, .125), (.095, .17), (.150, .195), (.150, .30), (.12, .33), (0, .33)], turned, bevel=.012, seg=96, name="swivel"); along_y(sw, ye + .36)
crimp = slab(.86, .50, .17, .05, .022, steel, 0, ye + .93, .055, "crimp")
groove = [slab(.94, .022, .1, .009, .001, steel, 0, ye + y, .205) for y in (.78, 1.08)]; T.cut(crimp, groove, solver="EXACT"); T.dress(crimp, sharp=30)
sc = T.screw(.075, wire, "slot", turn=35, loc=(0, ye + .93, .225))

def ribbon(pts, w, mat, th=.030, name="ribbon"):
    """A strap: pts are (x, y, z, twist in degrees); UV in units, so that the threads keep their size."""
    P = np.array(pts, float); t = np.linspace(0, 1, len(P)); q = np.linspace(0, 1, 160)
    from mathutils.geometry import interpolate_bezier
    def spline(col):   # Catmull-Rom
        o = []
        for v in q * (len(P) - 1):
            i = min(int(v), len(P) - 2); f = v - i; a, b, c, d = (P[max(i - 1, 0), col], P[i, col], P[i + 1, col], P[min(i + 2, len(P) - 1), col]); o.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
        return np.array(o)
    C = np.stack([spline(i) for i in range(4)], 1); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C[:, :3], axis=0), axis=1))]); V, UV = [], []; nx = 14
    for i in range(len(C)):
        d = Vector(C[min(i + 1, len(C) - 1), :3] - C[max(i - 1, 0), :3]).normalized(); side = d.cross(Vector((0, 0, 1))).normalized(); side = Matrix.Rotation(math.radians(C[i, 3]), 3, d) @ side
        for k in range(nx + 1): u = k / nx - .5; V.append(Vector(C[i, :3]) + side * u * w); UV.append((u * w, s[i]))
    F = [(i * (nx + 1) + k, i * (nx + 1) + k + 1, (i + 1) * (nx + 1) + k + 1, (i + 1) * (nx + 1) + k) for i in range(len(C) - 1) for k in range(nx)]; o = T.mesh(V, F, mat, name, sharp=0); lay = o.data.uv_layers.new(name="UV")
    for l in o.data.loops: lay.data[l.index].uv = UV[l.vertex_index]
    m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = th; m.offset = 0; b = o.modifiers.new("b", "BEVEL"); b.width = th * .4; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = math.radians(50); return o
cloth = T.weave("lanyard", color=(.17, .165, .46), thread=.017, uv=True, sheen=.35)
y0 = ye + 1.02
band = [ribbon([(0, y0, .19, 0), (.02, y0 + .5, .23, 2), (.16, y0 + 1.1, .24, 6), (.7, y0 + 1.75, .20, 6), (1.8, y0 + 2.1, .14, 0), (4.0, y0 + 2.0, .06, 0), (6, y0 + 1.6, .05, 0)], .70, cloth, name="over"),
        ribbon([(0, y0, .12, 0), (0, y0 + .5, .15, -2), (.04, y0 + 1.1, .13, -4), (.12, y0 + 2.0, .10, -4), (.0, y0 + 3.2, .08, 0), (-.6, y0 + 4.6, .06, 0), (-1.6, y0 + 7, .05, 0)], .70, cloth, name="under")]

root = bpy.data.objects.new("root", None); bpy.context.collection.objects.link(root); tilt = math.radians(2.6)
for o in [tray, card, foil, hook, sw, crimp, sc] + band: o.parent = root
root.matrix_world = Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation((0, -HH / 2 + cy, .002)) @ Matrix.Rotation(tilt, 4, "X") @ Matrix.Translation((0, HH / 2 - cy, 0))
bpy.context.view_layer.update(); w = lambda x, y, z=.14: root.matrix_world @ Vector((x, y, z))
T.lamp(st, "kick", p.kiaz, p.kiel, .9, .35, .35, T.LAVENDER, p.kick, spread=34, at=w(.1, ye + 1.3, .2))
T.box(st, "sheen", p.paz, p.pel, 2.4, p.pw, p.ph, T.LAVENDER, p.pk, hard="left", falloff=p.pf)
T.cam(j.kind, w(p.tx, p.ty), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=w(0, -.35), blur=p.blur, roll=p.roll)
print("strip", T.where(foil.matrix_world.translation), "center", T.where(w(0, 0)), "hook", T.where(w(0, ye + .3)))
T.finish(j.path, st)
