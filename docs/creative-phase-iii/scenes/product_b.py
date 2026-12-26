"""run.sh scenes/product_b.py [sketch|final] van,heater,ac,sink : Tervale Plumbing's own photos, in a desert town's light"""
from scenes.product_kit import *
q = "final" if ("final" in sys.argv or "proof" in sys.argv) else "sketch"; names = [a for a in sys.argv[1:] if a not in ("final", "sketch", "proof")][0].split(",")
def size(w, h): return (w, h, 26) if q == "final" else (int(w * .45), int(h * .45), 14)
def slab(x0, x1, y0, y1, z0, z1, mat, r=.01, name="b"): return S.rounded_slab(x1 - x0, y1 - y0, z1 - z0, r=min(r, .45 * min(x1 - x0, y1 - y0)), bevel=min(r * .7, .3 * (z1 - z0)), seg=4, mat=mat, name=name, loc=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
def plaster(color, k=.02, scale=26):
    m = T.Hand("plaster", rough=.92, spec=.12); m.set(color=m.mix(m.noise(.8, 5), tuple(c * .88 for c in color), color), normal=m.bump(m.math("ADD", m.noise(scale, 6, .6), m.math("MULTIPLY", m.noise(5, 4), .6)), k, .6)); return m.m
def concrete(color=(.36, .33, .30)):
    m = T.Hand("concrete", spec=.25); m.set(color=m.mix(m.noise(1.3, 8, .62), tuple(c * .74 for c in color), color), rough=.85, normal=m.bump(m.noise(60, 6), .006, .5)); return m.m
def wall(y, mat, w=30, h=12): return S.plane(w, h, mat, (0, y, h / 2), (math.pi / 2, 0, 0), "wall")
def floor(mat, w=60, d=60, z=0): return S.plane(w, d, mat, (0, 0, z), name="floor")
def ring(a, b, n, c=(0, 0)): t = np.linspace(a, b, n); return t
def side(poly, y, mat, r=.03, th=.01, name="panel"):
    """A flat panel in the XZ plane, facing -y, at y, its corners rounded."""
    P = [np.array(p, float) for p in poly]; pts = []
    for i, b in enumerate(P):
        a, c = P[i - 1], P[(i + 1) % len(P)]; u, v = a - b, c - b; k = min(r, .45 * np.hypot(*u), .45 * np.hypot(*v)); s, e = b + u / np.hypot(*u) * k, b + v / np.hypot(*v) * k
        for t in np.linspace(0, 1, 7): pts.append((1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e)
    n = len(pts); V = [(p[0], y - th, p[1]) for p in pts] + [(p[0], y, p[1]) for p in pts]; F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    o = T.mesh(V, F, mat, name, sharp=30); bpy.context.view_layer.objects.active = o; import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def body(sect, xs, mat, name="body"):
    """Loft: sect(x) -> closed loop (n, 2) of (y, z)."""
    P = np.array([[(x, *p) for p in sect(x)] for x in xs]); P = np.concatenate([P, P[:, :1]], 1); return grid(P, np.zeros((*P.shape[:2], 2)), mat, name)
def van_shot():
    w, h, n = size(1140, 400); stage(w, h, n, size=5, sun=(255, 236, 208), k=4.2, az=-38, el=44, fill=.75, sky=(196, 214, 246), soft=.8, at=(0, 0, 1.2))
    wall(2.6, plaster((.62, .44, .29), .02)); slab(-20, 20, 1.75, 2.6, 0, .16, concrete((.46, .42, .37)), .02); m = T.Hand("asphalt", rough=.92, spec=.2); m.set(color=m.mix(m.noise(120, 3), (.07, .067, .065), (.17, .16, .15)), normal=m.bump(m.noise(90, 3), .02, .6)); floor(m.m); slab(-30, 30, 1.2, 1.75, -.02, .012, concrete((.40, .37, .33)), .01)
    slab(4.1, 5.6, 2.52, 2.62, .16, 2.3, plaster((.12, .20, .20), .004), .02)
    paintw = T.Hand("van white", color=(.80, .80, .79), rough=.32, spec=.45, coat=.8, coat_rough=.04); white = paintw.m; dark = T.Hand("plastic", color=(.018, .018, .020), rough=.62, spec=.35).m; glass = T.Hand("glass", color=(.010, .016, .020), rough=.05, spec=.6, coat=1, coat_rough=.01).m; seam = T.ink("seam", (.02, .02, .022)); rust = T.Hand("stripe", color=(.36, .085, .028), rough=.36, spec=.4, coat=.6).m
    L0, L1, HW = -2.85, 2.95, 1.0
    def top(x):    # the roof line over the length: cargo roof, then windshield, then hood
        return float(np.interp(x, [-2.85, -2.80, -2.6, .95, 1.35, 1.75, 2.30, 2.72, 2.90, 2.95], [2.10, 2.42, 2.52, 2.54, 2.47, 2.10, 1.40, 1.24, 1.04, .90]))
    def low(x): return float(np.interp(x, [-2.85, -2.7, 2.7, 2.95], [.52, .40, .38, .50]))
    def sect(x):
        t, b = top(x), low(x); nose = np.interp(x, [2.2, 2.95], [0, .20]); y = HW - nose; r = min(.20, (t - b) * .3); pts = []
        lean = .10 * np.clip((t - 1.3) / 1.2, 0, 1)
        for cy, cz, a0 in ((-(y - r), b + r * .4, 180), ):
            pass
        loop = [(-y + .05, b), (-y, b + .10), (-y - .02, .95), (-y + .0, 1.25)] + [(-y + lean + r - r * math.cos(a), t - r + r * math.sin(a)) for a in np.linspace(0, math.pi / 2, 8)]
        if t < 1.5: loop[2] = (-y - .01, min(.95, (t + b) / 2)); loop[3] = (-y, min(1.25, t - r - .02))
        loop += [(-p[0], p[1]) for p in loop[::-1]]; return loop
    van = body(sect, np.unique(np.concatenate([np.linspace(L0, L1, 90), [-2.8, .95, 1.35, 1.75, 2.3, 2.72, 2.9]])), white, "van")
    for x in (L0, L1): s = sect(x); T.mesh([(x, *p) for p in s], [tuple(range(len(s)))], white if x < 0 else dark, "end", smooth=False)
    Y = -HW - .022
    def tilt(z): return Y + (.10 * np.clip((z - 1.25) / 1.05, 0, 1) if z > 1.25 else 0)
    # wheels, arches
    for x in (-1.75, 1.98):
        side([(x + .50 * math.cos(a), max(.36, .40 + .50 * math.sin(a))) for a in np.linspace(-.1, math.pi + .1, 25)], Y + .004, dark, .01, .012, "arch"); tire = T.Hand("tire", color=(.016, .016, .017), rough=.8, spec=.3).m; hub = T.Hand("hub", color=(.42, .43, .45), metal=1, rough=.34).m
        for o in (T.lathe([(.22, -.12), (.36, -.12, .05), (.385, -.06, .03), (.385, .10, .04), (.22, .10)], tire, bevel=.02, seg=96, closed=True), T.lathe([(0, .02), (.09, .02), (.10, .0), (.20, -.02), (.235, .06, .02), (.235, -.1), (0, -.1)], hub, bevel=.01, seg=96)): o.matrix_world = Matrix.Translation((x, -HW - .0, .385)) @ Matrix.Rotation(math.pi / 2, 4, "X")
        for i in range(8): a = i / 8 * math.tau; slot = T.lathe([(0, 0), (.026, 0), (.026, .006), (0, .006)], seam, bevel=.002, seg=20); slot.matrix_world = Matrix.Translation((x + .155 * math.cos(a), -HW - .032, .385 + .155 * math.sin(a))) @ Matrix.Rotation(math.pi / 2, 4, "X")
    def line(p, r=.008): T.tube([(x, tilt(z) + .001, z) for x, z in p], r, seam, "seam", smooth=False, res=3)
    line([(.62, 2.32), (.62, .52)]); line([(-.75, 2.32), (-.75, .52)]); line([(.62, 2.32), (-.75, 2.32)]); line([(.62, .52), (-.75, .52)]); line([(-2.72, 1.36), (-.78, 1.36)], .011); line([(.70, 2.28), (1.46, 2.16), (1.92, 1.52), (1.92, 1.22), (1.62, .80), (1.55, .52), (.70, .52), (.70, 2.28)])
    side([(.80, 1.46), (.80, 2.14), (1.36, 2.09), (1.80, 1.46)], Y + .055, glass, .06, .012, "window"); side([(-2.85, .40), (2.6, .40), (2.6, .52), (-2.85, .52)], Y + .02, dark, .02, .03, "sill")
    for x in (.90, .30): slab(x - .10, x + .10, Y - .035, Y, 1.24, 1.285, dark, .012)
    slab(1.86, 2.04, Y - .24, Y - .02, 1.42, 1.78, dark, .05, "mirror"); side([(2.42, .98), (2.84, .92), (2.80, 1.10), (2.40, 1.22)], -HW + .055, T.Hand("lamp", color=(.30, .32, .34), rough=.08, coat=1).m, .05, .02, "lamp"); slab(2.5, 3.02, -.86, .86, .40, .72, dark, .08, "bumper")
    side([(-2.84, 1.02), (1.72, 1.02), (1.80, 1.13), (-2.84, 1.13)], Y - .002, rust, .004, .004, "stripe")
    a = .0; dec = S.image_mat("decal", TEX + "van.png", rough=.36, coat=.6); W = 1.90; Hh = W * .28; o = grid(np.array([[(-1.80 + (u - .5) * W, tilt(1.50 + v * Hh) + .012, 1.50 + v * Hh) for u in (0, 1)] for v in (0, .25, .5, .75, 1)]), np.array([[(u, v) for u in (0, 1)] for v in (0, .25, .5, .75, 1)]), dec, "decal")
    nt = dec.node_tree; b = nt.nodes["Principled BSDF"]; t = [x for x in nt.nodes if x.type == "TEX_IMAGE"][0]; bw = nt.nodes.new("ShaderNodeRGBToBW"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = .45; mr.inputs[2].default_value = .95; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0; nt.links.new(t.outputs[0], bw.inputs[0]); nt.links.new(bw.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs["Alpha"]); b.inputs["Coat Weight"].default_value = 0
    for x in (-2.2, -.2): slab(x, x + .05, -.86, .86, 2.56, 2.66, dark, .01)
    for y in (-.62, -.45): T.tube([(-2.7, y, 2.70), (.9, y, 2.70)], .035, T.Hand("alu", color=(.55, .56, .58), metal=1, rough=.4).m, "ladder")
    cam((.02, -1, 1.28), 3.75, az=-13, el=4, at=(.47, .52), lens=62, blur=3)
def heater_shot():
    w, h, n = size(600, 280); stage(w, h, n, size=3, sun=(255, 238, 214), k=3.0, az=-52, el=34, fill=.55, sky=(214, 222, 240), soft=6, at=(0, 0, 1.4)); wall(.62, plaster((.62, .59, .54), .006, 40)); floor(concrete()); enam = T.Hand("tank", color=(.62, .63, .63), rough=.30, spec=.5, coat=.4, coat_rough=.10); cap = T.Hand("cap", color=(.30, .31, .33), rough=.45, spec=.4).m; cop = T.copper("copper", rough=.24, heat=.5); br = T.brass("valve", age=.4)
    R = .46; T.lathe([(0, .12), (R - .02, .12), (R, .15), (R, 2.12), (0, 2.12)], enam.m, bevel=.012, seg=160); T.lathe([(0, 2.11), (R + .015, 2.11), (R + .015, 2.19, .03), (.20, 2.24, .02), (0, 2.24)], cap, bevel=.012, seg=160); T.lathe([(R - .01, .55), (R + .006, .55), (R + .006, .565), (R - .01, .565)], cap, bevel=.002, seg=160, closed=True)
    for x, k in ((-.22, 1), (.22, -1)):
        T.lathe([(0, 2.2), (.055, 2.2), (.055, 2.31), (.04, 2.32), (.04, 2.36), (0, 2.36)], br, bevel=.006, seg=48).location = (x, 0, 0); T.tube([(x, 0, 2.3), (x, 0, 2.62), (x, 0, 2.70), (x + k * -.0, .10, 2.76), (x, .30, 2.78), (x, .60, 2.78)], .034, cop, "pipe")
        for z in (2.40, 2.55): T.lathe([(.030, z - .035), (.041, z - .035), (.041, z + .035), (.030, z + .035)], cop, bevel=.004, seg=48, closed=True).location = (x, 0, 0)
    T.lathe([(0, 2.24), (.09, 2.24), (.09, 3.6), (0, 3.6)], T.Hand("flue", color=(.55, .56, .58), metal=1, rough=.34).m, bevel=.004, seg=64)
    T.tube([(R - .02, -.06, 1.92), (R + .12, -.10, 1.92), (R + .16, -.10, 1.90), (R + .17, -.10, 1.80), (R + .17, -.10, .3)], .030, cop, "relief"); slab(R - .02, R + .10, -.13, 0, 1.86, 1.98, br, .02)
    slab(-.13, .13, -R - .12, -R + .04, .60, .84, T.Hand("gas", color=(.02, .02, .022), rough=.4).m, .03); k = T.lathe([(0, 0), (.062, 0), (.055, .05), (0, .055)], T.Hand("dial", color=(.45, .06, .02), rough=.4).m, bevel=.006, seg=48); k.matrix_world = Matrix.Translation((0, -R - .12, .72)) @ Matrix.Rotation(math.pi / 2, 4, "X"); T.tube([(.10, -R - .05, .70), (.35, -R - .06, .70), (.60, -R + .2, .66), (.72, .3, .62), (.72, .62, .62)], .028, T.Hand("flex", color=(.62, .50, .14), rough=.5).m, "gasline")
    around(R, 1.18, 1.62, 21, printed("sticker"), turn=-16); 
    for x in (-3.1, -1.55, 1.55, 3.1): slab(x - .05, x + .05, .50, .62, 0, 5, T.oak("stud"), .008)
    slab(1.35, 4.0, .16, .60, 1.42, 1.47, T.oak("shelf", .1), .01)
    for x, hh, c in ((1.62, .34, (.30, .05, .02)), (1.96, .26, (.05, .10, .16)), (2.30, .30, (.55, .52, .46)), (2.62, .22, (.05, .055, .06))): T.lathe([(0, 0), (.13, 0), (.13, hh, .02), (.10, hh + .02), (0, hh + .02)], T.Hand("can", color=c, rough=.35, spec=.5).m, bevel=.01, seg=48).location = (x, .36, 1.47)
    cam((.06, 0, 1.72), 1.62, az=-14, el=4, at=(.42, .5), lens=60, blur=5, focus=(0, -.4, 1.6))
def ac_shot():
    w, h, n = size(360, 320); stage(w, h, n, size=3, sun=(255, 238, 212), k=4.2, az=-48, el=40, fill=.8, sky=(170, 200, 246), soft=.7, at=(0, 0, .8)); from scenes.product_a import sky_card as sc
    sc([(0, (214, 226, 236)), (.30, (196, 218, 238)), (1, (108, 156, 210))], z=(-6, 34)); m = T.Hand("roof", rough=.9, spec=.2); m.set(color=m.mix(m.noise(1.2, 8, .6), (.48, .45, .41), (.62, .59, .54)), normal=m.bump(m.noise(110, 4), .010, .5)); floor(m.m); slab(-20, 20, 4.6, 5.0, 0, .62, plaster((.62, .44, .29), .02), .02); slab(-20, 20, 4.54, 5.06, .62, .68, concrete((.5, .46, .42)), .02)
    met = T.Hand("case", color=(.50, .50, .47), rough=.42, spec=.45).m; dk = T.Hand("coil", color=(.03, .032, .035), rough=.6).m; W, H = .80, 1.36; slab(-W + .06, W - .06, -W + .06, W - .06, .16, H - .06, dk, .08); slab(-W, W, -W, W, .10, .20, met, .10); slab(-W, W, -W, W, H - .12, H, met, .10)
    for sx in (-1, 1):
        for sy in (-1, 1): slab(sx * (W - .05) - .05, sx * (W - .05) + .05, sy * (W - .05) - .05, sy * (W - .05) + .05, .15, H - .05, met, .035)
    N = 24
    for i in range(N):
        z = .23 + (H - .39) * i / (N - 1)
        slab(-W + .08, W - .08, -W + .012, -W + .05, z - .008, z + .008, met, .005); slab(-W + .012, -W + .05, -W + .08, W - .08, z - .008, z + .008, met, .005); slab(W - .05, W - .012, -W + .08, W - .08, z - .008, z + .008, met, .005)
    T.lathe([(0, 0), (.66, 0), (.66, .012), (0, .012)], dk, bevel=.002, seg=96).location = (0, 0, H)
    for r in np.linspace(.12, .68, 12): T.tube([(r * math.cos(a), r * math.sin(a), H + .075 - .045 * (r / .68) ** 2) for a in np.linspace(0, math.tau, 49)[:-1]], .0075, met, "wire", closed=True, res=3)
    for a in np.linspace(0, math.tau, 13)[:-1]: T.tube([(.10 * math.cos(a), .10 * math.sin(a), H + .08), (.4 * math.cos(a), .4 * math.sin(a), H + .062), (.70 * math.cos(a), .70 * math.sin(a), H + .02)], .009, met, "spoke", res=3)
    T.lathe([(0, 0), (.13, 0), (.12, .02), (0, .024)], met, bevel=.006, seg=48).location = (0, 0, H + .07)
    cop = T.copper("copper", heat=.4); T.tube([(W - .02, -.35, .34), (W + .25, -.35, .34), (W + .40, -.30, .30), (W + .44, 0, .10), (W + .5, .6, .06), (W + 2.4, 1.2, .06)], .022, cop, "line"); T.tube([(W - .02, -.20, .40), (W + .28, -.20, .40), (W + .48, -.12, .34), (W + .54, .1, .13), (W + .6, .7, .10), (W + 2.4, 1.4, .10)], .055, T.Hand("foam", color=(.015, .015, .017), rough=.9).m, "insul")
    slab(W + .30, W + .62, -.9, -.82, .55, 1.0, T.Hand("box", color=(.36, .37, .38), rough=.4, spec=.4).m, .02) if False else None
    slab(-1.05, 1.05, -1.05, 1.05, 0, .10, concrete((.42, .40, .37)), .02); cam((.12, 0, .74), 2.35, az=-32, el=17, at=(.5, .53), lens=55, blur=3)
def sink_shot():
    w, h, n = size(640, 342); stage(w, h, n, size=2.4, sun=(255, 236, 210), k=2.6, az=-56, el=30, fill=.62, sky=(222, 228, 242), soft=5, at=(0, 0, .5)); tile = T.Hand("tile", color=(.66, .66, .63), rough=.12, spec=.5, coat=.6, coat_rough=.05); tile.set(normal=tile.bump(tile.noise(3.5, 3), .012, .4)); slab(-6, 6, .62, .70, -1, 6, T.Hand("grout", color=(.40, .39, .36), rough=.95).m, .01)
    for r in range(9):
        for c in range(-6, 7): x = c * .515 + (r % 2) * .2575; S.rounded_slab(.50, .235, .03, r=.008, bevel=.008, seg=2, mat=tile.m, loc=(x, .612 + .003 * math.sin(c * 3.1 + r * 5.3), .14 + r * .25), rot=(math.pi / 2 + .006 * math.sin(c * 7 + r), 0, .008 * math.sin(c * 5 + r * 3)))
    st = T.Hand("quartz", rough=.22, spec=.5, coat=.3); st.set(color=st.mix(st.range(st.noise(2.6, 8, .66, 1.2), .52, .60, 0, 1), (.74, .73, .70), (.60, .585, .56))); W, D = 1.05, .40; top = S.rounded_slab(12, 2.4, .10, r=.02, bevel=.012, seg=3, mat=st.m, loc=(0, -.58, -.05)); hole = S.rounded_slab(2 * W, 2 * D, .4, r=.10, bevel=0, seg=8, mat=st.m, loc=(-.10, -.18, -.05)); b = top.modifiers.new("h", "BOOLEAN"); b.object = hole; b.operation = "DIFFERENCE"; hole.hide_render = True; hole.hide_viewport = True
    steelb = T.brushed_steel("basin", grain="blasted", rough=.30); x0 = -.10; loop = [(x0 + sx * (W + .02 - .12) + .12 * math.cos(a), -.18 + sy * (D + .02 - .12) + .12 * math.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(a0, a0 + 90, 9))]; P = []
    for k, z in ((1, -.09), (.99, -.55), (.97, -.62), (.90, -.66), (0, -.68)): P.append([(x0 + (x - x0) * k, -.18 + (y + .18) * k, z) for x, y in loop])
    P = np.array(P); P = np.concatenate([P, P[:, :1]], 1); grid(P, np.zeros((*P.shape[:2], 2)), steelb, "basin"); chrome = T.polished("chrome", rough=.05); fx, fy = -.02, .38
    T.lathe([(0, 0), (.095, 0), (.09, .02), (.062, .03), (.058, .34, .02), (.05, .36), (0, .36)], chrome, bevel=.006, seg=72).location = (fx, fy, 0); T.tube([(fx, fy, .3), (fx, fy, .75), (fx, fy, 1.02), (fx, fy - .06, 1.20), (fx, fy - .26, 1.27), (fx, fy - .45, 1.18), (fx, fy - .52, 1.0), (fx, fy - .53, .84)], .036, chrome, "neck", res=12); T.lathe([(0, 0), (.044, 0), (.050, .02), (.050, .16), (.04, .18), (0, .18)], chrome, bevel=.005, seg=64).location = (fx, fy - .53, .70); T.tube([(fx + .04, fy, .22), (fx + .16, fy, .24), (fx + .34, fy, .34)], .020, chrome, "lever")
    T.lathe([(0, 0), (.09, 0), (.085, .30, .05), (.03, .36, .02), (.03, .42), (0, .42)], T.Hand("soap", color=(.30, .10, .03), rough=.12, coat=1, coat_rough=.02).m, bevel=.01, seg=72).location = (.62, .36, 0); leaf = T.Hand("leaf", color=(.045, .12, .03), rough=.4, spec=.45, sss=.0).m; pot = T.Hand("pot", color=(.46, .20, .10), rough=.85).m; T.lathe([(0, 0), (.17, 0), (.22, .30), (.20, .30), (.19, .26), (0, .26)], pot, bevel=.01, seg=72).location = (-1.55, .28, 0); g = np.random.default_rng(3)
    for i in range(60):
        a, l, up = g.uniform(0, math.tau), g.uniform(.22, .42), g.uniform(.3, 1.3); u = np.linspace(0, 1, 9); wd = .055 * np.sin(u * math.pi) ** .7; c = np.stack([np.cos(a) * l * u, np.sin(a) * l * u, .26 + l * up * u - .35 * u ** 2 * l], 1); s_ = np.array([-math.sin(a), math.cos(a), 0]); grid(np.stack([c - s_ * wd[:, None], c + [0, 0, -.01], c + s_ * wd[:, None]], 1), np.zeros((9, 3, 2)), leaf, "leaf").location = (-1.55, .28, 0)
    card((3, -3, 2.6), (0, 0, .4), 1.2, 2.4, k=30); cam((.05, .2, .52), 1.75, az=-10, el=16, at=(.52, .56), lens=60, blur=4)
if __name__ == "__main__":
    for x in names: globals()[x + "_shot"](); shot(x, q)
