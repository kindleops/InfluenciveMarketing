"""A porcelain house on a low rail wagon, on its way to a plot where a peach post with its number waits.
run.sh scenes/still_case-website-migration.py [wide|tall] [sketch|proof|final] [key=value …]   House front faces -y, rails run along y."""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from lib import sky as S, still as T
exec(open(T.ROOT + "scenes/still_case-website-migration_kit.py").read())
j = T.job("case-website-migration", h=2.85, el=17, az=24, ax=.73, ay=.768, lens=85, blur=5, shade=.055, sel=37, saz=-95, soft=1.6, cool=1.1, warm=.25, blush=.7, room=.6, gl=5, sun=1, roll=0, py=-2.2, px=-.94, ps=1.0)
if j.kind == "tall": vars(j.p).update(dict(h=4.3, ax=.51, ay=.888, el=25, az=27) | j.given)
p = j.p; st = T.morning(j.w, j.h, j.spp, size=3.0, sun=p.sun, sun_el=p.sel, sun_az=p.saz + p.az, soft=p.soft, shade=p.shade, warm=p.warm, cool=p.cool, crop=j.crop, blush=p.blush, boxes=p.room)
T.box(st, "gleam", p.az + 180, 17, 2.6, 3.4, 1.1, (246, 246, 255), p.gl, hard="left", falloff=.5)
if st.tall: st.floor.data.transform(Matrix.Diagonal((8, 8, 1, 1)))
def china(name, color=(.52, .51, .55), coat=.9):
    h = T.Hand(name, color=color, rough=.42, spec=.35, coat=coat, coat_ior=1.5); sm = h.smudge(.9); h.set(coat_rough=h.range(sm, 0, 1, .06, .12), coat_normal=h.bump(h.noise(1.9, 2, .4), .008, 1.0)); return h.m
pot = china("china"); tilem = china("tile", (.44, .43, .50), .7); inner = T.Hand("inside", color=(.012, .012, .018), rough=.8, spec=.1).m
pane = T.Hand("pane", color=(.006, .006, .010), rough=.10, spec=.12, coat=.12, coat_rough=.02).m
blk = T.Hand("wagon", color=(.006, .006, .009), rough=.42, spec=.20, coat=.05, coat_rough=.2); blk = blk.m
steel = T.polished("rail", color=(.42, .43, .47), rough=.24, bevel=.003); tread = T.brushed_steel("tread", "turned", rough=.16, bevel=.003); brass = T.polished("brass", color=(.36, .215, .070), rough=.26, bevel=.003); oak = T.oak("timber", dark=.12, scale=1.6); sleeper = T.oak("sleeper", dark=.80, scale=1.4); peach = T.enamel("post", color=(245, 184, 164), rough=.4, gloss=.35); ink = T.ink(); plate_m = T.brushed_steel("plate", "along", color=(.235, .150, .046), rough=.24, lines=.35, pitch=3.0, bevel=.003); door_m = T.Hand("door", color=(.016, .014, .075), rough=.45, spec=.3, coat=.25, coat_rough=.12).m

# ---- track: sleepers, rails ----
RT = .185; GA = .47; rng = np.random.default_rng(4); Y0, Y1 = -2.05, 9.0
for i, y in enumerate(np.arange(Y0 + .16, Y1, .40)):
    s = S.rounded_slab(1.42 + rng.uniform(-.03, .03), .20, .085, r=.012, bevel=.010, seg=3, mat=sleeper, name="sleeper"); s.location = (rng.uniform(-.015, .015), y + rng.uniform(-.012, .012), .043); s.rotation_euler = (0, 0, rng.uniform(-.012, .012) + math.pi * (i % 2)); s.data.transform(Matrix.Translation((i * 1.0, i * .3, 0))); s.location.x -= i * 1.0 * (1 if i % 2 == 0 else -1); s.location.y -= i * .3 * (1 if i % 2 == 0 else -1)
prof = [(-.055, .086), (.055, .086), (.055, .096), (.012, .106), (.012, .150), (.030, .158), (.030, RT), (-.030, RT), (-.030, .158), (-.012, .150), (-.012, .106), (-.055, .096)]
for sx in (-1, 1):
    r = solid([(sx * GA + a, z) for a, z in prof], Y0, Y1, steel, "rail"); r.data.transform(Matrix.Rotation(math.pi / 2, 4, "Z")); r.matrix_world = Matrix.Rotation(-math.pi / 2, 4, "Z"); soft(r, .005, 2)
    for y in np.arange(Y0 + .16, 6, .40): boxes([[(sx * GA + a, y + b, .084 + c) for c in (0, .016) for a, b in ((-.095, -.05), (.095, -.05), (.095, .05), (-.095, .05))]], blk, "chair", .003)

# ---- wagon ----
WF, WB = -1.50, 1.55; Rw = .165; ZB = .33
for y in (-1.02, 1.05):
    for sx in (-1, 1):
        w = T.lathe([(0, -.035), (.050, -.035), (.055, -.012), (Rw - .035, -.004), (Rw - .030, -.030), (Rw, -.030), (Rw - .004, .036), (Rw + .028, .040), (Rw + .024, .056), (Rw - .03, .058), (.055, .03), (0, .03)], tread, bevel=.004, seg=120, name="wheel"); w.matrix_world = Matrix.Translation((sx * (GA + .005), y, RT + Rw)) @ Matrix.Rotation(math.pi / 2 * -sx, 4, "Y")
        boxes([[(sx * (GA + .085) + a, y + b, ZB - .075 + c) for c in (0, .15) for a, b in ((-.04, -.085), (.04, -.085), (.04, .085), (-.04, .085))]], blk, "axle box", .010, 3)
        c = T.lathe([(0, 0), (.040, 0), (.040, .02, .006), (0, .024)], brass, bevel=.004, seg=48); c.matrix_world = Matrix.Translation((sx * (GA + .124), y, ZB)) @ Matrix.Rotation(math.pi / 2 * sx, 4, "Y")
    rod((-GA, y, RT + Rw), (GA, y, RT + Rw), .028, .028, blk)
zf = .425
for sx in (-1, 1): soft(block(sx * .56 - .045, sx * .56 + .045, WF, WB, ZB + .045, zf + .055, blk, "beam"), .006)
soft(block(-.70, .70, WF - .075, WF + .02, ZB + .015, zf + .058, blk, "head"), .008); soft(block(-.70, .70, WB - .02, WB + .075, ZB + .015, zf + .058, blk, "head"), .008)
for sx in (-1, 1):
    b = T.lathe([(0, 0), (.052, 0), (.045, .06), (.034, .065), (.034, .16), (.085, .165), (.088, .180, .004), (0, .192)], blk, bevel=.004, seg=72, name="buffer"); b.matrix_world = Matrix.Translation((sx * .46, WF - .07, zf - .005)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    for k in range(4): s = T.screw(.016, tread, "hex", loc=(0, 0, 0)); s.matrix_world = Matrix.Translation((sx * .46 + (.052 if k % 2 else -.052) * 1.15, WF - .076, zf - .005 + (.032 if k > 1 else -.032))) @ Matrix.Rotation(math.pi / 2, 4, "X")
hook = T.tube([(0, WF - .07, zf - .01), (0, WF - .14, zf - .01), (0, WF - .19, zf - .03), (0, WF - .185, zf - .085), (0, WF - .135, zf - .09), (0, WF - .125, zf - .055)], .016, blk, "hook")
G = zf + .055 + .095       # the house stands on timbers across the beams
for i, y in enumerate((-1.10, -.38, .38, 1.10)):
    t = S.rounded_slab(1.86 + .03 * (i % 2), .13, .092, r=.006, bevel=.006, seg=2, mat=oak, name="timber"); t.location = (.01 * (i % 3), y, G - .049)

# ---- house ----
W, D, E, K = .78, 1.16, 1.10, 1.10; th = .07
gable = lambda w, e, z0: [(-w, z0), (w, z0), (w, e), (0, e + w * K), (-w, e)]
main = solid(gable(W, G + E, G), -D, D, pot, "main")
rooms = [solid([(-W + th, G + .05), (W - th, G + .05), (W - th, G + E - .05), (0, G + E + (W - th) * K - .05), (-W + th, G + E - .05)], -D + th, D - th, inner)]
def opening(x, z, w, h, wall):
    if wall == "f": return block(x - w / 2, x + w / 2, -D - .1, -D + th + .05, z, z + h, pot)
    return block(W - th - .05, W + .1, x - w / 2, x + w / 2, z, z + h, pot)
door = (-.355, G + .045, .37, .74); front = [(.365, G + .36, .36, .46, "f"), (0, G + 1.17, .30, .40, "f")]; side = [(y, G + .36, .34, .46, "r") for y in (-.70, 0, .70)]
T.cut(main, rooms + [opening(*w) for w in front + side] + [opening(*door, "f")]); soft(main, .006, 2)
def siding(half, hole, top, put, course=.088):
    """Lapped boards: each stands out at its foot and slides under the next one."""
    zs = np.arange(0, 2.2, course); out = []
    for z0 in zs:
        z1 = z0 + course; cuts = sorted({z0, z1} | {v for _, a, _, b in hole for v in (a - G, a + b - G) if z0 < v < z1} | ({E} if z0 < E < z1 else set()))
        for a, b in zip(cuts, cuts[1:]):
            wa, wb = top(a), top(b)
            if wa < .03: continue
            m = (a + b) / 2; hs = sorted((x - w / 2, x + w / 2) for x, z, w, h in hole if z - G < m < z + h - G); ed = [None] + [v for q in hs for v in q] + [None]; fa, fb = [.030 - .021 * (v - z0) / course for v in (a, b)]
            for u, v in zip(ed[::2], ed[1::2]):
                q = [(-wa if u is None else u, .002, a), (wa if v is None else v, .002, a), (wa if v is None else v, fa, a), (-wa if u is None else u, fa, a), (-wb if u is None else u, .002, b), (wb if v is None else v, .002, b), (wb if v is None else v, fb, b), (-wb if u is None else u, fb, b)]
                out.append([put(*c) for c in q])
    return boxes(out, pot, "siding", .0035, 2)
siding(W, [door] + [w[:4] for w in front], lambda z: W if z <= E else max(0, W - (z - E) / K), lambda u, o, z: (u, -D - o + .003, G + z))
siding(D, [w[:4] for w in side], lambda z: D if z < E - .03 else 0, lambda u, o, z: (W + o - .003, u, G + z))
for x, y in ((-W, -D), (W, -D), (W, D)): soft(block(x - .045 if x < 0 else x - .05, x + .05 if x < 0 else x + .045, y - .045 if y < 0 else y - .05, y + .05 if y < 0 else y + .045, G - .004, G + E + (.02 if x > 0 else 0), pot, "corner"), .007)
soft(block(-W - .06, W + .06, -D - .06, D + .06, G - .002, G + .040, pot, "sill plate"), .007)
def frame(x, z, w, h, wall, sash=True):
    o = []; q = lambda x0, x1, z0, z1, d0, d1, m=pot, b=.005: o.append(soft(block(x0, x1, d0, d1, z0, z1, m), b, 2)); c = .052
    for a in ((x - w / 2 - c, x - w / 2 + .004, z - .004, z + h + .004), (x + w / 2 - .004, x + w / 2 + c, z - .004, z + h + .004), (x - w / 2 - c - .012, x + w / 2 + c + .012, z + h - .002, z + h + c + .010)): q(*a, -.044, .02)
    if sash:
        r, b = .026, .014; q(x - w / 2 - c - .018, x + w / 2 + c + .018, z - .040, z + .004, -.066, .05, pot, .008)
        for a in ((x - w / 2, x - w / 2 + r, z, z + h), (x + w / 2 - r, x + w / 2, z, z + h), (x - w / 2 + r - .002, x + w / 2 - r + .002, z, z + r), (x - w / 2 + r - .002, x + w / 2 - r + .002, z + h - r, z + h), (x - w / 2 + r - .002, x + w / 2 - r + .002, z + h / 2 - .013, z + h / 2 + .013)): q(*a, .016, .046, pot, .004)
        q(x - b / 2, x + b / 2, z + r - .002, z + h - r + .002, .022, .042, pot, .003); o.append(block(x - w / 2, x + w / 2, .034, .037, z, z + h, pane))
    for k in o: k.matrix_world = Matrix.Translation((0, -D, 0)) if wall == "f" else Matrix.Translation((W, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
for w in front + side: frame(*w)
frame(*door, "f", False)
lf = block(door[0] - door[2] / 2 + .004, door[0] + door[2] / 2 - .004, -D + .020, -D + .055, door[1], door[1] + door[3] - .004, door_m, "door"); xa, xm, xb = door[0] - .125, door[0], door[0] + .125
T.cut(lf, [block(u, v, -D - .02, -D + .030, door[1] + a, door[1] + b, door_m) for u, v in ((xa, xm - .018), (xm + .018, xb)) for a, b in ((.07, .30), (.36, .66))]); soft(lf, .004, 2)
kn = T.lathe([(0, 0), (.016, 0), (.008, .008), (.008, .020), (.020, .030), (.018, .042), (0, .047)], brass, bevel=.003, seg=48); kn.matrix_world = Matrix.Translation((door[0] + .150, -D + .020, door[1] + .33)) @ Matrix.Rotation(math.pi / 2, 4, "X")
soft(block(door[0] - .27, door[0] + .27, -D - .19, -D - .0, G - .004, G + .043, pot, "step"), .008)
# the number, in brass, right of the door
def number(w, h, cap, mat, t=.016):
    pl = S.rounded_slab(w, h, t, r=.022, bevel=.004, seg=6, mat=mat, name="number"); bpy.context.view_layer.update(); T.shift(pl, 0, 0, t / 2); W2 = T.words("24", "news-500", cap=cap, depth=.006, chamfer=.0015, align="center", mat=ink); T.shift(W2, 0, -cap / 2, t); T.cut(pl, W2); return pl
n1 = number(.212, .158, .100, plate_m); N1 = Vector((.006, -D - .040, G + .62)); n1.matrix_world = Matrix.Translation(N1) @ Matrix.Rotation(math.pi / 2, 4, "X")
for q in (-.092, .092):
    s_ = T.screw(.0075, tread, "slot", turn=20 + 300 * q); s_.matrix_world = Matrix.Translation(N1 + Vector((q, -.0160, .062))) @ Matrix.Rotation(math.pi / 2, 4, "X")
fr = [(-.1, -.073), (.1, -.073), (.1, .073), (-.1, .073)]
for (a, b), (c, d) in zip(fr, fr[1:] + fr[:1]): rod(N1 + Vector((a, -.0155, b)), N1 + Vector((c, -.0155, d)), .0028, .0028, plate_m, seg=16)
# ---- roof of small tiles ----
OV, GO = .13, .11; L = math.hypot(W + OV, (W + OV) * K); u = Vector((1, 0, -K)).normalized(); nr = Vector((K, 0, 1)).normalized(); top = Vector((0, 0, G + E + W * K + .012)); R2 = np.random.default_rng(8)
for s in (-1, 1):
    m = Matrix.Diagonal((s, 1, 1, 1)); o = boxes([[top + u * a + nr * c + Vector((0, y, 0)) for c in (0, .032) for a, y in ((.0, -D - GO), (L, -D - GO), (L, D + GO), (.0, D + GO))]], pot, "roof", .006); o.data.transform(m); recalc(o)
    rows, cols = 13, 17; cw = (2 * D + 2 * GO + .02) / cols; it = []; ln = L / rows
    for i in range(rows):
        for k in range(cols + 1):
            y0 = -D - GO - .01 + (k - (.5 if i % 2 else 0)) * cw; y1 = y0 + cw - .007; y0, y1 = max(y0, -D - GO - .012), min(y1, D + GO + .012)
            if y1 - y0 < .02: continue
            a0, a1 = i * ln - .02, (i + 1) * ln + .024 + R2.uniform(-.004, .004); z0, z1 = .030, .046 + R2.uniform(0, .005); t = .017
            it.append([top + u * a + nr * z + Vector((0, y, 0)) for up in (0, t) for a, y, z in ((a0, y0, z0 + up), (a1, y0, z1 + up), (a1, y1, z1 + up), (a0, y1, z0 + up))])
    o = boxes(it, tilem, "tiles", .004, 2); o.data.transform(m); recalc(o)
T.tube([(0, -D - GO - .02, top.z + .055), (0, D + GO + .02, top.z + .055)], .042, tilem, "ridge", smooth=False)
for s in (-1, 1): o = boxes([[top + u * a + nr * c + Vector((0, y, 0)) for c in (-.075, .034) for a, y in ((-.05 * 0 + .0, -D - GO - .020), (L + .01, -D - GO - .020), (L + .01, -D - GO + .012), (.0, -D - GO + .012))]], pot, "verge", .006); o.data.transform(Matrix.Diagonal((s, 1, 1, 1))); recalc(o)
soft(solid([(0, top.z - .150), (.115, top.z - .036), (0, top.z + .060), (-.115, top.z - .036)], -D - GO - .032, -D - GO - .004, pot, "peak"), .005)
c = T.lathe([(0, 0), (.040, 0), (.040, .024, .006), (.024, .032), (0, .036)], pot, bevel=.004, seg=64); c.matrix_world = Matrix.Translation((0, -D - GO - .030, top.z - .040)) @ Matrix.Rotation(math.pi / 2, 4, "X")
cx, cy, cz = -.30, .35, G + 2.28; soft(block(cx - .12, cx + .12, cy - .14, cy + .14, G + 1.2, cz, pot, "chimney"), .008); soft(block(cx - .15, cx + .15, cy - .17, cy + .17, cz - .10, cz - .04, pot, "cap"), .008)
for q in (-.06, .06): c = T.lathe([(.040, 0), (.050, 0), (.042, .13), (.034, .13)], tilem, bevel=.004, seg=60, closed=True); c.location = (cx, cy + q, cz - .01)

# ---- the new plot: a foundation, and the post that waits ----
for i, (x, y) in enumerate(((-.70, -2.40), (.70, -2.27))):
    o = S.rounded_slab(.20, .20, .15, r=.012, bevel=.011, seg=3, mat=pot, name="pier"); o.location = (x + .01 * (i % 2), y, .070); o.rotation_euler = (0, 0, .03 * (i - 1.5)); o = S.rounded_slab(.29, .29, .05, r=.014, bevel=.010, seg=3, mat=pot, name="pier foot"); o.location = (x + .01 * (i % 2), y, .020); o.rotation_euler = (0, 0, .03 * (i - 1.5))
P = Vector((p.px, p.py, 0)); ps = p.ps; H = .92 * ps
soft(block(P.x - .036, P.x + .036, P.y - .036, P.y + .036, -.02, H, peach, "post"), .007); cp = boxes([[(P.x + a, P.y + b, H + c) for c in (0, .018) for a, b in ((-.050, -.050), (.050, -.050), (.050, .050), (-.050, .050))]], peach, "post cap", .006)
n2 = number(.30 * ps, .225 * ps, .148 * ps, peach, .022); N2 = Vector((P.x, P.y - .036, H - .165 * ps)); n2.matrix_world = Matrix.Translation(N2) @ Matrix.Rotation(math.pi / 2, 4, "X")
T.cam(j.kind, (0, -D, .1), p.h, az=p.az, el=p.el, lens=p.lens, at=(p.ax, p.ay), focus=(-.35, -1.75, .7), blur=p.blur, roll=p.roll)
print("post", T.where(N2), T.where(P), "number", T.where(N1), "ridge", T.where((0, -D, top.z)), "left eave", T.where((-W - OV, -D, G + E - .15)), "right corner", T.where((W, -D, G)), "back", T.where((W, D, G)), "pier", T.where((-.8, -3.3, 0)))
T.finish(j.path, st)
