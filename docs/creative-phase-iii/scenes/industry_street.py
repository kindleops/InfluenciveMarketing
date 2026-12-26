"""The eight casts of still_multi-location-street.py seen from the front, all in one frame: every shop has a light of its own, and a day passes over the row.
run.sh scenes/industry_street.py [sketch|proof|final] [key=value …]"""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
exec(open(T.ROOT + "scenes/still_local-town_kit.py").read())
exec(open(T.ROOT + "scenes/industry_kit.py").read()); DAYLIGHT = ["morning", "noon", "evening"]
T.SIZES.update(sketch=((960, 360), (480, 576), 12), proof=((1440, 540), (480, 576), 20), final=((2560, 960), (1000, 1200), 40))
j = T.job("industry-street", turn=-13, h=3.75, el=9, ax=.5, ay=.60, lens=70, blur=1.5, key=.20, pool=.3, back=.45, warm=.0, boxes=1, fill=1.0, shop=4.4, spill=4.2, kaz=-133, kel=20, pitch=1.13, awn=0, cap=.098, noon=1.0, morning=1.0, evening=1.0)
p = j.p; st = T.night(j.w, j.h, j.spp, size=3.0, key=p.key, pool=p.pool, back=p.back, warm=p.warm, boxes=p.boxes, fill=p.fill, crop=j.crop)
T.lamp(st, "key", p.kaz, p.kel, 4.0, 3.0, 2.0, T.LAVENDER, 2.0 * p.key)
T.lamp(st, "face", 34, 10, 2.6, .9, .9, T.LAVENDER, .028)
for n, az, el, w, h, c, k in (("morning", -104, 13, 1.6, 1.0, (255, 206, 178), 2.6 * p.morning), ("noon", -38, 52, 5.0, 3.0, (240, 238, 255), 3.4 * p.noon), ("evening", 82, 10, 1.4, .9, (255, 164, 118), 2.4 * p.evening)):
    T.lamp(st, n, az, el, 4.6, w, h, c, k, floor="yes"); S.group(getattr(st, n), n)
RIM = dict(rim=(None, None, (.12, .30)), st=st) if j.kind == "tall" else dict(st=st)
white = plaster("plaster", grain=2.0, **RIM); inner = plaster("inner", color=(.70, .66, .63), edge=0, **RIM); ink = T.ink(); steel = T.brushed_steel("bar", rough=.3)
SITES = ["Harbor St", "Mill Lane", "Station Rd", "Elm Row", "Pier Ave", "Market Sq", "Bridge St", "Orchard Way"]
W, D, B, FY = 1.0, .62, .15, -.30      # width, depth, height of the plinth, how far the pavement reaches
E, A, TW = .98, .46, .035                # eaves above the plinth, rise of the gable, thickness of the walls
def cast():
    """One shop as a list of parts, in its own place at the origin."""
    g = Geo(); X = W / 2; z = B
    g.box(-X - .03, X + .03, FY, D + .03, z, z + .012, white)                                                             # pavement and plinth
    a, b = (-X, 0), (X, 0); hs = [(.075, .60, z + .130, z + .455, TW, True), (.70, .915, z + .030, z + .455, TW, True)]; ups = [(.155, .335, z + .665, z + .92, TW, True), (.665, .845, z + .665, z + .92, TW, True)]
    zt = z + E
    g.wall(a, b, z + .012, zt, hs + ups, white)
    for q0, q1 in ((b, (X, D)), ((X, D), (-X, D)), ((-X, D), a)): g.wall(q0, q1, z + .012, zt, [], white)
    # the gable: a stepped edge would be busy; a plain one with a round window
    R, cz = .062, zt + .165; n = 40; ring = [(R * math.cos(t), cz + R * math.sin(t)) for t in np.linspace(-math.pi / 2, 1.5 * math.pi, n, endpoint=False)]
    out = []
    for x, y in ring:      # each point of the ring to the gable's edge, straight out
        dx, dy = x / R, (y - cz) / R; s = 9.0
        if dy < 0: s = min(s, (zt - cz) / dy)
        for sg in (1, -1):
            den = dy + sg * dx * A / X
            if den > 1e-6: s = min(s, (zt + A - cz) / den)
        out.append((dx * s, cz + dy * s))
    for i in range(n):
        k = (i + 1) % n; g.poly([(ring[i][0], 0, ring[i][1]), (out[i][0], 0, out[i][1]), (out[k][0], 0, out[k][1]), (ring[k][0], 0, ring[k][1])], [(3, 2, 1, 0)], white); g.poly([(ring[i][0], 0, ring[i][1]), (ring[k][0], 0, ring[k][1]), (ring[k][0], TW, ring[k][1]), (ring[i][0], TW, ring[i][1])], [(0, 1, 2, 3)], white)
    for c0, c1 in (((-X, zt), (X, zt)), ((X, zt), (0, zt + A)), ((0, zt + A), (-X, zt))): pass
    corners = [((X, zt), 1), ((-X, zt), -1), ((0, zt + A), 0)]
    for (cx, czz), _ in corners:      # the little triangles the rays leave at the corners
        i = min(range(n), key=lambda i: 9 if False else abs(math.atan2(out[i][1] - cz, out[i][0]) - math.atan2(czz - cz, cx)) if (math.atan2(out[i][1] - cz, out[i][0]) <= math.atan2(czz - cz, cx)) else 9); k = (i + 1) % n; g.poly([(out[i][0], 0, out[i][1]), (cx, 0, czz), (out[k][0], 0, out[k][1])], [(2, 1, 0)], white)
    g.poly([(-X, D, zt), (X, D, zt), (0, D, zt + A)], [(0, 1, 2)], white)
    k = A / X; o = .055; t = .034
    for s in (-1, 1):                                                                                                        # roof slabs, with a groove line for the eave board
        q = [(s * (X + o), -.045, zt - o * k), (s * (X + o), D + .02, zt - o * k), (0, D + .02, zt + A), (0, -.045, zt + A)]; g.poly(q + [(x, y, zz + t) for x, y, zz in q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], white)
    g.box(-.045, .045, .30, .39, zt + A * .8, zt + A + .17, white); g.box(-.058, .058, .287, .403, zt + A + .17, zt + A + .19, white)
    # the shop front
    g.on(a, b, .003, .997, z + .012, z + .040, 0, .018, white); g.on(a, b, .03, .97, z + .470, z + .585, 0, .020, white); g.on(a, b, .015, .985, z + .585, z + .600, 0, .040, white); g.on(a, b, -.008, 1.008, z + .600, z + .616, 0, .055, white); g.on(a, b, .008, .992, z + .455, z + .470, 0, .030, white)
    for s0, s1 in ((.0, .045), (.625, .672), (.955, 1.0)): g.on(a, b, s0, s1, z + .012, z + .455, 0, .020, white); g.on(a, b, s0 - .004, s1 + .004, z + .435, z + .455, 0, .028, white); g.on(a, b, s0 - .004, s1 + .004, z + .012, z + .055, 0, .028, white)
    g.on(a, b, .095, .58, z + .055, z + .105, 0, .008, white); g.on(a, b, .060, .612, z + .112, z + .130, 0, .024, white); g.on(a, b, .69, .925, z + .012, z + .030, 0, .050, white)
    f = .013
    for u in (.0755 + f / 2, .25, .425, .5995 - f / 2): g.on(a, b, u - f / 2, u + f / 2, z + .130, z + .455, -.028, -.010, white)
    for v in (.130 + f / 2, .362, .455 - f / 2): g.on(a, b, .075, .60, z + v - f / 2, z + v + f / 2, -.028, -.010, white)
    for s0, s1, v0, v1 in ((.70, .73, .03, .37), (.885, .915, .03, .37), (.70, .915, .03, .165), (.70, .915, .350, .378), (.7, .915, .443, .455)): g.on(a, b, s0, s1, z + v0, z + v1, -.030, -.012, white)
    for u0, u1, v0, v1, *_ in ups:
        m = (u0 + u1) / 2; g.on(a, b, u0 - .018, u1 + .018, v0 - .020, v0, 0, .026, white); g.on(a, b, u0 - .012, u1 + .012, v1 + .006, v1 + .026, 0, .016, white); g.on(a, b, m - .005, m + .005, v0, v1, -.026, -.012, white); g.on(a, b, u0, u1, (v0 + v1) / 2 - .006, (v0 + v1) / 2 + .006, -.028, -.010, white)
        for q in ((u0, u0 + .010), (u1 - .010, u1)): g.on(a, b, *q, v0, v1, -.026, -.012, white)
        g.on(a, b, u0, u1, v1 - .010, v1, -.026, -.012, white)
    for t0 in (0, 1): g.on(a, b, .5 - .004, .5 + .004, cz - R, cz + R, -.026, -.012, white) if t0 else g.on(a, b, .5 - R, .5 + R, cz - .004, cz + .004, -.026, -.012, white)
    # inside: two rooms, a counter, a few shelves
    h = .012; I = (-X + TW, X - TW, TW, D - TW); g.box(I[0], I[1], I[2], I[3], z + .60, z + .635, inner); g.quad((I[0], I[3], z + h), (I[1], I[3], z + h), (I[1], I[3], zt), (I[0], I[3], zt), inner)
    for xw in (I[0], I[1]): g.quad((xw, I[2], z + h), (xw, I[3], z + h), (xw, I[3], zt), (xw, I[2], zt), inner)
    for v in (.20, .28, .36): g.box(-.40, .12, I[3] - .07, I[3], z + v, z + v + .010, inner)
    g.box(-.30, .06, .25, .33, z + .012, z + .165, inner); g.box(-.32, .08, .24, .34, z + .165, z + .178, inner)
    if p.awn:
        n = 9; w0, w1 = .045, .628; y0, z1, y1, z2 = -.022, z + .458, -.140, z + .398
        for i in range(n):
            u0, u1 = w0 + (w1 - w0) * i / n - X, w0 + (w1 - w0) * (i + 1) / n - X; m = (u0 + u1) / 2; dz = .007 if i % 2 else 0
            g.poly([(u0, y0, z1 + dz), (u1, y0, z1 + dz), (u1, y1, z2 + dz), (u0, y1, z2 + dz), (u0, y1, z2 - .035), (m, y1, z2 - .048), (u1, y1, z2 - .035), (u0, y0, z1 - .008), (u1, y0, z1 - .008), (u1, y1 + .006, z2 - .010), (u0, y1 + .006, z2 - .010)], [(3, 2, 1, 0), (3, 4, 5, 6, 2), (7, 8, 9, 10)], white)
    return g.build("cast")
def light(M, x, y, z, w, h, k, to, col=(255, 172, 138)):
    d = bpy.data.lights.new("shop", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = w, h; d.color = S.rgb(col); d.energy = k; o = bpy.data.objects.new("shop", d); bpy.context.collection.objects.link(o); q = Vector(to).to_track_quat("-Z", "Y").to_matrix().to_4x4(); q.translation = (x, y, z); o.matrix_world = M @ q; o.visible_camera = False; S.group(o, NAME[0]); return o
NAME = [""]
protos = cast(); rng = np.random.default_rng(8); T0 = Matrix.Rotation(math.radians(p.turn), 4, "Z") @ Matrix.Translation((-3.5 * p.pitch, 0, 0)); places = []
for i in range(8):
    M = T0 @ Matrix.Translation((i * p.pitch + rng.uniform(-.012, .012), rng.uniform(-.022, .022), 0)) @ Matrix.Rotation(math.radians(rng.uniform(-1.0, 1.0)), 4, "Z"); places.append(M)
    for o in protos:
        q = bpy.data.objects.new("cast%d" % (i + 1), o.data); bpy.context.collection.objects.link(q); q.matrix_world = M
    # the plinth: its own solid, because the street is cut into it
    pl = Geo(); pl.box(-W / 2 - .03, W / 2 + .03, FY, D + .03, 0, B, white); pl = pl.build("plinth")[0]; up = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4()
    a, b = T.words(SITES[i], "inter-500", cap=p.cap, depth=.010, chamfer=.0025, track=.01, mat=ink), T.words("%02d" % (i + 1), "mono-500", cap=.062, depth=.009, chamfer=.0025, align="right", mat=ink)
    a.data.transform(Matrix.Translation((-W / 2 + .03, FY, .026)) @ up); b.data.transform(Matrix.Translation((W / 2 - .045, FY, .040)) @ up); bpy.data.objects.remove(b); T.cut(pl, [a]); pl.matrix_world = M
    num = T.words("No. %d" % (i + 1), "inter-600", cap=.066, depth=.003, track=.05, align="center", mat=ink); num.data.transform(Matrix.Translation((0, -.0225, B + .4945)) @ up); num.matrix_world = M
    NAME[0] = "s%d" % (i + 1)
    if True:
        v = rng.uniform(.88, 1.1)
        light(M, -.1, .33, B + .585, .7, .3, .85 * p.shop * v, (0, 0, -1)); light(M, 0, .33, B + E + .12, .6, .3, .55 * p.shop * v, (0, 0, -1)); light(M, -.16, .16, B + .33, .5, .10, .75 * p.spill * v, (0, -1, -.55)); light(M, .30, .16, B + .33, .2, .10, .30 * p.spill * v, (0, -1, -.55))
for o in protos: bpy.data.objects.remove(o)
T.cam("wide", T0 @ Vector((3.5 * p.pitch, 0, .62)), p.h, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=T0 @ Vector((3.5 * p.pitch, FY * .5, .3)), blur=p.blur)
print("DOORS", [(T.where(M @ Vector((-.53, FY, 0)))[0], T.where(M @ Vector((.53, FY, 0)))[0], T.where(M @ Vector((0, 0, B + E + A)))[1], T.where(M @ Vector((0, FY, 0)))[1]) for M in places])
rest(); passes(j, st, DAYLIGHT + ["s%d" % (i + 1) for i in range(8)])
