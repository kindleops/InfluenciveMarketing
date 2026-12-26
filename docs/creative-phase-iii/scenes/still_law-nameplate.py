"""A law firm's brass plate on a dark green lacquered door, with the bell for after hours.
The door lies flat (its face is z = 0, up on the wall is +y); the camera is set by yaw and pitch against the door and keeps the wall upright.
run.sh scenes/still_law-nameplate.py [wide|tall] [sketch|proof|final] [key=value …]"""
import math, bpy, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
j = T.job("law-nameplate", yaw=34, pitch=-14, h=2.55, tx=-1.55, ty=0, ax=.396, ay=.55, lens=85, blur=9, roll=0, key=1, back=.6, warm=1, fill=1, baz=10, bel=0, bw=1.6, bh=2.6, bk=1, city=.12, caz=0, cel=0, age=.22, rough=.17, glow=.5, lamp=.02, fx=-.75, fy=.15, panel=1.18, spin=0, door=2.8, cap=.30, kf=1, bc=1, dk=.14, rx0=.32, rx1=.50, db=0, dw=1, mp=1)
if j.kind == "tall": vars(j.p).update(dict(h=3.45, ax=.078, ay=.64, fx=-.40, blur=7, tx=-1.55, ty=0) | j.given)
if j.near: vars(j.p).update(dict(yaw=-48, pitch=-18, h=1.8, tx=-1.05, ty=-.35, ax=.56, ay=.65, fx=-1.05, fy=-.50, baz=-16) | (dict(h=2.4, ax=.28, ay=.66) if j.kind == "tall" else {}) | j.given)      # the second photograph: closer, from another side, in another light
p = j.p; j.spp = min(j.spp, 30); st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=0, back=p.back, warm=p.warm, boxes=0, fill=p.fill, crop=j.crop)
r = math.radians; d = Vector((math.sin(r(p.yaw)) * math.cos(r(p.pitch)), math.sin(r(p.pitch)), math.cos(r(p.yaw)) * math.cos(r(p.pitch)))); EL = math.degrees(math.asin(d.z)); AZ = math.degrees(math.atan2(d.x, -d.y))
# ---- the door: lacquer in many coats, a raised panel's molding around the plate
h = T.Hand("door lacquer", color=(.0035 * p.door, .0205 * p.door, .0150 * p.door), rough=.42, spec=.28, coat=1.0, coat_ior=1.5); sm = h.smudge(.7); sc = h.scratches(.8)
h.set(coat_rough=h.math("ADD", h.range(sm, 0, 1, .05, .11), h.math("MULTIPLY", sc, .05)), coat_normal=h.bump(h.noise(7, 2, .4), .0016, .8)); T._rim(h, st.ground, None if st.tall else (p.rx0, p.rx1), None if st.tall else (.0, .12), (.17, .36) if st.tall else None)
st.floor.data.materials.clear(); st.floor.data.materials.append(h.m)
PW, PH, PZ = 3.2, 1.72, .070; A, B = PW / 2 + .34, p.panel      # the field's half size, up to the molding
prof = [(0, -.01), (0, .015), (.018, .032), (.05, .040), (.062, .040), (.066, .062), (.10, .105), (.145, .132), (.185, .135), (.215, .120), (.232, .092), (.236, .070), (.26, .066), (.30, .066), (9, .066)]
V, F = [], []
for q, z in prof: V += [(-A - q, -B - q, z), (A + q, -B - q, z), (A + q, B + q, z), (-A - q, B + q, z)]
for a in range(len(prof) - 1):
    for i in range(4): k = (i + 1) % 4; F.append((a * 4 + i, a * 4 + k, (a + 1) * 4 + k, (a + 1) * 4 + i))
mold = T.mesh(V, [f[::-1] for f in F], h.m, "molding", smooth=True, sharp=40)
# ---- the plate
ink = T.ink(); brass = T.brass("plate", age=p.age, rough=p.rough, bevel=.006); pol = T.brass("screw", age=p.age * .8, rough=.12, bevel=.004)
plate = S.rounded_slab(PW, PH, PZ, r=.045, bevel=.022, mat=brass, name="plate"); bb = [v.co.z for v in plate.data.vertices]; print("slab z", min(bb), max(bb)); T.shift(plate, 0, 0, PZ + .004 - max(bb)); Z = PZ + .004
I = lambda x, y, z=0: Matrix.Translation((x, y, z)); X0 = -PW / 2 + .36; q = .115; lw = .012
frame = T.bars([(I(-PW / 2 + q, -PH / 2 + q, Z), lw, PH - 2 * q), (I(PW / 2 - q, -PH / 2 + q, Z), lw, PH - 2 * q)], .006, slope=.2, mat=ink)
frame2 = T.bars([(I(-PW / 2 + q - lw / 2, y, Z) @ Matrix.Rotation(-math.pi / 2, 4, "Z"), lw, PW - 2 * q + lw) for y in (-PH / 2 + q, PH / 2 - q)], .006, slope=.2, mat=ink)
BX, BY = X0 + .19, -.50
name = T.words("Oxenhurst", "news-500", cap=p.cap, depth=.013, chamfer=.004, track=.006, mat=ink); print("name width", name["width"]); l2 = T.words("Law", "news-500", cap=p.cap, depth=.013, chamfer=.004, track=.006, mat=ink)
l3 = T.words("After hours, ring", "news-text-400", cap=.125, depth=.008, chamfer=.0025, track=.012, mat=ink)
T.shift(name, X0 - .02, .335, Z); T.shift(l2, X0 - .02, -.115, Z); T.shift(l3, BX + .34, BY - .062, Z)
well = T.lathe([(0, -.03), (.150, -.03), (.150, .05), (0, .05)], pol, bevel=0, seg=128); T.shift(well, BX, BY, Z)
T.cut(plate, [frame, frame2, name, l2, l3, well])
# ---- the bell: a turned rose, a dished collar and a warm porcelain push
rose = T.lathe([(.098, -.028), (.100, .012), (.112, .030, .006), (.150, .044, .012), (.196, .030, .012), (.222, .010, .004), (.222, .0005, .001), (.215, -.004)], pol, bevel=.004, seg=200, closed=True, name="rose"); rose.matrix_world = I(BX, BY, Z)
push = T.lathe([(0, -.026), (.092, -.026), (.092, .018, .012), (.060, .030, .03), (0, .034)], T.enamel("push", glow=p.glow, rough=.35, gloss=.35), bevel=.004, seg=160, name="push"); push.matrix_world = I(BX, BY, Z)
for x, y, t in ((-1, 1, 88), (1, 1, 93), (-1, -1, 86), (1, -1, 90)): T.screw(.062, pol, "slot", turn=t + p.spin, dome=.30, loc=(x * (PW / 2 - .225), y * (PH / 2 - .225), Z - .002))
if p.lamp: l = S.area((BX, BY, Z + .20), (BX, BY, Z), .10, T.PEACH, p.lamp * 10, name="spill")
# ---- light: one tall softbox mirrored in the brass, the city's lavender on the lacquer
T.box(st, "panel", AZ + 180 + p.baz, EL + p.bel, 2.6, p.bw, p.bh, tuple(int(a + (b - a) * p.bc) for a, b in zip(T.LAVENDER, T.CREAM)), p.bk, hard="left", falloff=.95)
c = st.panel.light_linking.receiver_collection; c.objects.link(mold); [setattr(q.light_linking, "link_state", "EXCLUDE") for q in c.collection_objects]
if p.kf:      # the key lights the plate; the lacquer gets the same lamp at a tenth, or it mirrors it and turns grey
    for n_, k_ in (("key", 1), ("doorkey", p.dk)):
        if not k_: continue
        T.lamp(st, n_, -118, 28, 2.4, 2.3, 1.5, T.LAVENDER, 2.0 * p.key * k_, floor="no" if n_ == "key" else "only"); c = getattr(st, n_).light_linking.receiver_collection; c.objects.link(mold); [setattr(q.light_linking, "link_state", "EXCLUDE" if n_ == "key" else "INCLUDE") for q in c.collection_objects]
for n_, k_ in (("back", p.db), ("warm", p.dw)):      # the lacquer sees less of the room than the brass
    o_ = getattr(st, n_, None)
    if o_ is None or k_ >= 1: continue
    c = o_.light_linking.receiver_collection
    if c is None: c = bpy.data.collections.new("link-" + n_); o_.light_linking.receiver_collection = c
    for q in (st.floor, mold):
        if q.name not in c.objects: c.objects.link(q)
    for q in c.collection_objects: q.light_linking.link_state = "EXCLUDE"
if p.city: T.box(st, "citybox", AZ + 180 + p.caz, EL + p.cel, 2.6, 2.4, 2.6, (150, 150, 240), p.city, hard="right", falloff=.95, floor="only")
c = T.cam(j.kind, (p.tx, p.ty, Z), p.h, az=AZ, el=EL, lens=p.lens, at=(p.ax, p.ay), focus=(p.fx, p.fy, Z), blur=p.blur)
R = c.matrix_world.to_3x3(); u = R.transposed() @ Vector((0, 1, 0)); c.rotation_euler = (R @ Matrix.Rotation(-math.atan2(u.x, u.y) + r(p.roll), 3, "Z")).to_euler(); bpy.context.view_layer.update()
print("plate tl bl tr br", *[T.where((x * PW / 2, y * PH / 2, Z)) for x, y in ((-1, 1), (-1, -1), (1, 1), (1, -1))], "name", T.where((X0, .24, Z)), T.where((X0 + 2.05, .24, Z)), "bell", T.where((BX, BY, Z)), "center", T.where((0, 0, Z)))
T.finish(j.path, st)
