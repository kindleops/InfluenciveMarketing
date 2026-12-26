"""A dentist's steel mirror lying on Tuesday's printed schedule: the mirror shows one line of it, magnified, the empty 9:00.
run.sh scenes/still_dental-mirror.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("dental-mirror", el=35, az=-9, h=1.68, ax=.58, ay=.43, lens=85, blur=5, turn=-6, sun=1, shade=.13, sel=26, saz=-106, soft=1.8, warm=.5, blush=.8, cool=1.35, boxes=1, tone=.80, nel=-6, naz=-13, haz=56, R=.50, mx=.66, my=.43, focal=1.5)
if j.kind == "tall": vars(j.p).update(dict(h=2.4, ax=.42, ay=.485) | j.given)
p = j.p; j.spp = min(j.spp, 28)
st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, shade=p.shade, sun_el=p.sel, sun_az=p.saz, soft=p.soft, warm=p.warm, boxes=p.boxes, blush=p.blush, crop=j.crop, cool=p.cool); st.floor.visible_glossy = False
rad = math.radians
def ivory(m, tone):
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Specular IOR Level"].default_value = .06; b.inputs["Sheen Weight"].default_value = 0
    for n in list(m.node_tree.nodes):
        if n.type == "MIX" and n.data_type == "RGBA" and abs(n.inputs[7].default_value[0] - .55) < .01: [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]; n.inputs[0].default_value = 0
    g = next(n for n in m.node_tree.nodes if n.type == "MIX" and n.blend_type == "MULTIPLY"); q = m.node_tree.nodes.new("ShaderNodeMix"); q.data_type = "RGBA"; q.blend_type = "MULTIPLY"; q.inputs[0].default_value = 1; q.inputs[7].default_value = (tone, tone * .965, tone * .92, 1)
    to = [l.to_socket for l in g.outputs[2].links]; m.node_tree.links.new(g.outputs[2], q.inputs[6]); [m.node_tree.links.new(q.outputs[2], t) for t in to]; return m
# ---- the schedule: origin of its own frame = upper left corner of the sheet, x right, y down the page (negative)
PW, PH = 3.6, 4.2; art = ivory(T.paper(T.TEX + "dental-mirror/sheet.png", "schedule", tooth=1.0), p.tone); plain = ivory(T.paper(color=(.80, .795, .785), name="plain"), p.tone); A = Matrix.Rotation(rad(p.turn), 4, "Z") @ Matrix.Translation((-p.mx, p.my, 0)); z = .002
for k in range(4):
    last = k == 3; o = T.sheet(PW, PH, art if last else plain, thick=.007, wave=.006, seed=k + 2, n=160 if last else 60, name="page")
    def curl(q, f=.4 + .2 * k): x, y = q[:, 0] + PW / 2, q[:, 1] + PH / 2; s = np.clip((1.3 - (x * .9 + y * .4)) / 1.3, 0, 1); q = q.copy(); q[:, 2] += f * (.22 * s ** 2.2 + .035 * np.clip(1 - x / .7, 0, 1) ** 2 * (1 + np.sin(y * 1.7))); return q
    T.bend(o, curl); o.matrix_world = A @ Matrix.Translation((PW / 2 + (0, .03, -.02, 0)[k], -PH / 2 + (0, -.02, .015, 0)[k], z)) @ Matrix.Rotation(rad((0, -.7, .5, 0)[k]), 4, "Z"); z += .0095
ZP = z + .004
seen = o.copy(); seen.data = o.data.copy(); bpy.context.collection.objects.link(seen); seen.data.materials[0] = ivory(T.paper(T.TEX + "dental-mirror/seen.png", "seen", tooth=1.0), p.tone); seen.location.z += .0012; o.visible_glossy = False      # what the mirror sees: the same sheet, its letters turned over, so that they read the right way round in the glass
for a in ("camera", "diffuse", "shadow", "transmission", "volume_scatter"): setattr(seen, "visible_" + a, False)
# ---- the instrument: it stands on the rim of its head and on the far end of its handle, as such a mirror does when it is put down
R = p.R; steel = T.polished("steel", rough=.075, bevel=.003); satin = T.brushed_steel("satin", rough=.2, lines=.5, bevel=.003); black = T.Hand("silicone", color=(.003, .003, .004), rough=.55, spec=.18).m; glass = T.Hand("mirror", metal=1.0, color=(.92, .93, .95), rough=.006).m
n = T._dir(p.naz, p.nel); u = Vector((0, 0, 1)).cross(n).normalized(); v = n.cross(u); cz = ZP + (R + .004) * math.cos(rad(p.nel)); ctr = Vector((0, 0, cz)); H = Matrix(((u.x, v.x, n.x, 0), (u.y, v.y, n.y, 0), (u.z, v.z, n.z, cz), (0, 0, 0, 1)))
RG = R - .050; head = T.lathe([(0, -.12), (R - .10, -.12, .07), (R, -.055, .04), (R, .016, .012), (R - .014, .030, .008), (RG + .006, .020, .004), (RG + .006, -.07)], steel, bevel=.006, seg=256, name="head"); head.matrix_world = H
seat = T.lathe([(0, -.075), (RG + .02, -.075), (RG + .02, -.055), (0, -.055)], T.ink("seat"), bevel=.001, seg=128, name="seat"); seat.matrix_world = H
NR, NS = 90, 256; rr = np.linspace(0, RG, NR + 1)[1:]; th = np.arange(NS) / NS * 2 * math.pi; V = [(0, 0, 0)] + [(r_ * math.cos(a), r_ * math.sin(a), r_ * r_ / (4 * p.focal)) for r_ in rr for a in th]; F = [(0, 1 + i, 1 + (i + 1) % NS) for i in range(NS)] + [(1 + a * NS + i, 1 + (a + 1) * NS + i, 1 + (a + 1) * NS + (i + 1) % NS, 1 + a * NS + (i + 1) % NS) for a in range(NR - 1) for i in range(NS)]
face = T.mesh(V, F, glass, "glass", sharp=0); face.matrix_world = H @ Matrix.Translation((0, 0, .012 - RG * RG / (4 * p.focal)))
HR = .135; e = (T._dir(p.haz, 0) - n * T._dir(p.haz, 0).dot(n)).normalized(); foot = ctr + e * (R - .02) - n * .05; far = Vector((foot.x, foot.y, 0)) + T._dir(p.haz, 0) * 9.0; far.z = ZP + HR; hd = (far - foot).normalized(); s0 = foot + hd * .25
def bez(P, m=48): t = np.linspace(0, 1, m)[:, None]; P = [np.array(tuple(q)) for q in P]; return (1 - t) ** 3 * P[0] + 3 * t * (1 - t) ** 2 * P[1] + 3 * t * t * (1 - t) * P[2] + t ** 3 * P[3]
neck = T.tube([tuple(q) for q in bez([foot - e * .05, foot + e * .10, s0 - hd * .13, s0 + hd * .05])], .043, steel, "neck", res=12)
c = T.lathe([(0, -.03), (.070, -.03, .02), (.060, .06, .02), (.046, .11), (0, .11)], steel, bevel=.006, seg=64, name="ferrule"); c.matrix_world = Matrix.Translation(foot) @ e.to_track_quat("Z", "Y").to_matrix().to_4x4()
prof = [(0, 0), (.055, 0), (.062, .012), (.070, .05), (HR - .004, .17, .05), (HR, .20), (HR, .23)]; y = .23
for _ in range(2): prof += [(HR - .012, y + .006), (HR - .012, y + .026), (HR, y + .032), (HR, y + .062)]; y += .062
KN0 = y; prof += [(HR, y + 1.1), (HR - .012, y + 1.106), (HR - .012, y + 1.126), (HR, y + 1.132), (HR, y + 3.0), (0, y + 3.0)]
hand = T.lathe(prof, satin, bevel=.004, seg=192, name="handle"); T.paint(hand, black, lambda c, q: (np.hypot(c[:, 0], c[:, 1]) < HR - .008) & (c[:, 2] > .23) & (c[:, 2] < y + 2)); T.paint(hand, steel, lambda c, q: c[:, 2] < .228)
# the knurl: a diamond relief over the grip, as a real surface
m = 220; lz = np.linspace(KN0 + .03, KN0 + 1.07, 420); th = np.arange(m * 3) / (m * 3) * 2 * math.pi; TT, ZZ = np.meshgrid(th, lz); pit = 34; q1 = np.abs(((TT * pit / (2 * math.pi) + ZZ * 16) % 1) - .5) * 2; q2 = np.abs(((TT * pit / (2 * math.pi) - ZZ * 16) % 1) - .5) * 2; cutd = np.minimum(np.clip(q1 / .55, 0, 1), np.clip(q2 / .55, 0, 1)); fade = np.clip(np.minimum(ZZ - lz[0], lz[-1] - ZZ) / .012, 0, 1); rr = HR - .001 + .010 * fade * cutd ** .8
V = np.stack([rr * np.cos(TT), rr * np.sin(TT), ZZ], -1).reshape(-1, 3); w = m * 3; F = [(a * w + i, a * w + (i + 1) % w, (a + 1) * w + (i + 1) % w, (a + 1) * w + i) for a in range(len(lz) - 1) for i in range(w)]; kn = T.mesh(V, F, T.polished("knurl", rough=.16), "knurl", sharp=0)
HM = Matrix.Translation(s0) @ hd.to_track_quat("Z", "Y").to_matrix().to_4x4(); hand.matrix_world = HM; kn.matrix_world = HM
# ---- the camera
cam = T.cam(j.kind, tuple(ctr), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(0, .15, ZP + .4), blur=p.blur)
dark = T.Hand("flag", color=(0, 0, 0), rough=1, spec=0).m      # black cards that only the steel sees, so that it is drawn by dark lines
for az_, el_, w_, h_ in ((-52, 34, .9, 4.0), (38, 30, 1.0, 4.0), (118, 40, 1.4, 3.0)):
    q_ = T._dir(az_, el_); s_ = Vector((0, 0, 1)).cross(q_).normalized(); t_ = q_.cross(s_); o = T.mesh([tuple(ctr + q_ * 5 + s_ * a_ * w_ / 2 + t_ * b_ * h_ / 2) for a_, b_ in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], dark, "flag", smooth=False)
    for a in ("camera", "diffuse", "shadow", "transmission", "volume_scatter"): setattr(o, "visible_" + a, False)
print("head", T.where(ctr), "left", T.where(ctr - u * R), "right", T.where(ctr + u * R), "top", T.where(ctr + v * R), "low", T.where(ctr - v * R), "sheet tl bl", T.where(A @ Vector((0, 0, ZP))), T.where(A @ Vector((0, -PH, ZP))), "handle", T.where(HM @ Vector((0, 0, .2))), T.where(HM @ Vector((0, 0, 1.6))))
T.finish(j.path, st)
