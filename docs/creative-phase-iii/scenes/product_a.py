"""run.sh scenes/product_a.py [sketch|final] name,name : bag, tin, nest, kit, pour, breakfast, fireside"""
from scenes.product_kit import *
q = "final" if ("final" in sys.argv or "proof" in sys.argv) else "sketch"; names = [a for a in sys.argv[1:] if a not in ("final", "sketch", "proof")][0].split(",")
def size(w, h): return (w, h, 26) if q == "final" else (int(w * .42), int(h * .42), 14)
def beans(n, where, seed=5):
    m = T.Hand("bean", rough=.38, spec=.45, coat=.2, coat_rough=.25); m.set(color=m.mix(m.noise(9, 4), (.055, .022, .010), (.12, .052, .022)))
    def make(g):
        k = .062 * g.uniform(.9, 1.1); a = np.linspace(0, math.pi, 13); b = np.arange(20) / 20 * math.tau; v = [(math.cos(x) * 1.0, math.sin(x) * math.cos(y) * .74, math.sin(x) * math.sin(y) * .5) for x in a for y in b]; v = np.array(v); up = v[:, 2] > 0
        v[up, 2] *= .55; groove = np.exp(-(v[:, 1] / .11) ** 2) * up * .26 * (1 - v[:, 0] ** 2 * .6); v[:, 2] -= groove; return v * k, [(i * 20 + j, i * 20 + (j + 1) % 20, i * 20 + 20 + (j + 1) % 20, i * 20 + 20 + j) for i in range(12) for j in range(20)]
    return bits(n, make, where, m.m, seed, "beans")
def bag(color, tex, x=0, turn=0, k=1, lab=(.26, .96)):
    W, D, H = 1.06, .56, 1.62; g = np.random.default_rng(2)
    def dep(t): return D * (1 - .97 * np.clip((t - .34) / .50, 0, 1) ** 1.35)
    ph = [g.uniform(0, 6.28, 3) for _ in range(9)]; fr = [(g.uniform(2, 7), g.uniform(1.5, 6)) for _ in range(9)]
    def crumple(a, z): return sum(np.sin(a * f[0] + p[0]) * np.sin(z * f[1] + p[1]) for f, p in zip(fr, ph)) / 9
    def front(X, Z):     # y of the front wall
        t = Z / H; s = 2 * X / W; return -dep(t) / 2 - .055 * (1 - s ** 2) * np.clip(np.sin(np.clip(t, 0, .84) / .84 * math.pi), 0, 1) ** .7 + .012 * crumple(X * 1.7, Z * 1.6)
    nz, nx, nd = 120, 60, 18; zs = np.linspace(0, H, nz); P = []
    for z in zs:
        t = z / H; w = W * (1 - .02 * np.sin(t * math.pi) + .015 * t); d = dep(t); X = np.linspace(-w / 2, w / 2, nx); f = np.stack([X, front(X, np.full(nx, z)), np.full(nx, z)], 1); b = np.stack([X[::-1], -front(X[::-1], np.full(nx, z)), np.full(nx, z)], 1)
        gus = np.clip((t - .10) / .6, 0, 1) * .13; u = np.linspace(0, 1, nd + 2)[1:-1]; side = lambda sx, y0, y1: np.stack([sx * (w / 2 - gus * (1 - np.abs(2 * u - 1))), y0 + (y1 - y0) * u, np.full(nd, z)], 1)
        P.append(np.concatenate([f, side(1, f[-1, 1], b[0, 1]), b, side(-1, b[-1, 1], f[0, 1]), f[:1]]))
    m = T.Hand("bagpaper", rough=.52, spec=.38, sheen=.05); hh = m.math("ADD", m.math("MULTIPLY", m.noise(5.5, 6, .62, 1.6), 1.0), m.math("MULTIPLY", m.noise(1.0, 4, .6, .8, m.at((14, 14, 3))), .5)); m.set(color=m.mix(m.noise(3, 4), tuple(c * .9 for c in color), color), normal=m.bump(hh, .020, .55, m.soft_edge(.012)))
    P = np.array(P); o = [grid(P, np.zeros((*P.shape[:2], 2)), m.m, "bag")]
    # the heat seal at the top: fine ribs; the tin tie folded over it
    tie = T.Hand("tie", color=tuple(c * .8 for c in color), rough=.42, spec=.4); 
    for i in range(7): o.append(S.rounded_slab(W * 1.012, .012, .010, r=.005, bevel=.003, seg=3, mat=m.m, loc=(0, front(np.array([0.]), np.array([H * .955]))[0] - .002, H * (.925 + i * .0105)), rot=(math.pi / 2, 0, 0)))
    if tex:
        a, b = lab; w = W * .66; u = np.linspace(0, 1, 40); U, V = np.meshgrid(u, u); X = (U - .5) * w; Z = a + (b - a) * V; o.append(grid(np.stack([X, front(X, Z) - .005, Z], -1), np.stack([U, V], -1), printed(tex), "label"))
        s = T.Hand("valve", color=tuple(c * 1.3 for c in color), rough=.4); v = T.lathe([(0, 0), (.058, 0), (.056, .012), (.03, .014), (.026, .008), (0, .008)], s.m, bevel=.003, seg=64); v.matrix_world = Matrix.Translation((0, front(np.array([0.]), np.array([H * .73]))[0] + .001, H * .73)) @ Matrix.Rotation(math.pi / 2, 4, "X"); o.append(v)
    return place(o, x, 0, 0, turn, k=k)
def tin(x=0, turn=0):
    g = T.lacquer("tin green", (.020, .036, .016), .38, .6); R, H = .62, 1.30; o = [T.lathe([(0, 0), (R, 0, .02), (R, H - .02), (0, H - .02)], g, bevel=.012, seg=200), T.lathe([(R + .001, .0), (R + .012, 0), (R + .012, .03), (R + .001, .03)], g, bevel=.006, closed=True, seg=200)]
    o.append(T.lathe([(0, H - .26), (R + .016, H - .26), (R + .016, H, .05), (R - .06, H + .018, .02), (R - .09, H + .002, .02), (0, H + .002)], g, bevel=.012, seg=200, name="lid")); o.append(around(R, .10, .90, 82, printed("tea"))); return place(o, x, 0, 0, turn)
steel = lambda: T.polished("rim", rough=.12)
def coffee(): return T.Hand("coffee", color=(.020, .008, .004), rough=.05, spec=.5, coat=.6, coat_rough=.02).m
def bag_shot():
    w, h, n = size(720, 840); stage(w, h, n, az=-58, el=42, k=3.0, fill=.62); sweep((.66, .59, .49)); bag((.020, .050, .036), "huila", turn=16)
    beans(11, lambda g: (.62 + g.normal() * .16, -.62 + g.normal() * .13, .034)); card((3, -2.4, 2.2), (0, 0, .8), .7, 2.4, k=40); cam((.02, 0, .80), 2.12, el=9, blur=2)
def tin_shot():
    w, h, n = size(900, 354); stage(w, h, n, az=-64, el=34, k=3.0, fill=.6); sweep((.60, .62, .50)); tin(-.62, turn=6); tea = T.Hand("tea", rough=.55, spec=.35); tea.set(color=tea.mix(tea.noise(14, 3), (.012, .008, .006), (.050, .030, .018)))
    def heap(g):
        r = abs(g.normal()) * .34; a = g.uniform(0, math.tau); return (1.18 + r * math.cos(a) * 1.35, -.30 + r * math.sin(a), .02 + max(0, .30 * (1 - r / .52)) * g.uniform(.2, 1) ** .4)
    bits(2600 if q == "final" else 1500, shred(.115, .012), heap, tea.m); card((3, -2.4, 2.2), (0, 0, .6), .8, 2.2, k=22); cam((.14, 0, .60), 1.50, el=9, blur=2)
def nest_shot():
    w, h, n = size(640, 640); stage(w, h, n, az=-58, el=40, k=3.0, fill=.6); sweep((.60, .47, .29)); s = steel(); black = T.lacquer("knob", (.008, .008, .009), .3)
    place(vessel(1.0, .84, ename(EMBER), None, s, handle="ears"), 0, 0, 0, 8); place(vessel(.80, .66, ename(PINE, name="p"), None, s, handle="ears"), 0, 0, .62, -20); place(vessel(.60, .50, ename(CREAMY, (.05, .07, .06), .5, "c"), None, s, handle="ears", lid=True, knob=black), 0, 0, 1.10, 14)
    card((3.4, -2.6, 2.4), (0, 0, .8), .8, 2.6, k=30); cam((0, 0, .93), 3.85, el=11, at=(.52, .595), blur=2)
def kit_shot():
    w, h, n = size(640, 640); stage(w, h, n, az=-48, el=40, k=3.1, fill=.55, soft=2.4); sweep((.72, .64, .50), back=30); s = steel(); cr = ename((.76, .68, .52), (.05, .07, .06), .4, "c"); iron = T.Hand("iron", color=(.012, .012, .013), rough=.52, spec=.45); iron.set(normal=iron.bump(iron.noise(120, 4), .002, .5))
    place(vessel(.62, .52, ename(PINE, name="p"), cr, s, handle="ears"), -.72, .62, 0, 35); place(vessel(.50, .40, ename(EMBER, name="r"), None, s, handle="ears", lid=True, knob=iron.m), .74, .70, 0, -20)
    pan = [T.lathe([(0, 0), (.50, 0, .06), (.60, .13), (.575, .135), (.48, .025, .05), (0, .022)], iron.m, bevel=.01, seg=200), T.tube([(.56, 0, .10), (.75, 0, .14), (1.0, 0, .17), (1.32, 0, .17)], .045, iron.m, "h")]; place(pan, -.78, -.74, 0, 14)
    place(vessel(.29, .46, ename(CREAMY, (.05, .07, .06), .5, "m"), None, s, coffee(), handle="cup"), .86, -.58, 0, -38); cam((0, .02, 0), 4.3, el=66, at=(.5, .56), blur=0)
def ridge(y, z0, amp, seed, color, f=.35):
    g = np.random.default_rng(seed); x = np.linspace(-30, 30, 500); z = sum(np.sin(x * f * 2 ** k + g.uniform(0, 6.28)) * amp * .62 ** k * (1 - abs(np.sin(x * f * 2 ** k * .5 + k)) * .4) for k in range(6)) + z0; m = T.Hand("ridge", color=(0, 0, 0), rough=1, spec=0, emit=color, emit_k=1); T.mesh([(a, y, b) for a, b in zip(x, z)] + [(a, y, -20) for a in x], [(i, i + 1, 501 + i, 500 + i) for i in range(499)], m.m, "ridge", smooth=False).visible_shadow = False
def sky_card(stops, y=60, z=(-10, 30), sun=None):
    n = 200; m = T.Hand("sky", color=(0, 0, 0), rough=1, spec=0); o = S.plane(160, z[1] - z[0], None, (0, y, sum(z) / 2), (math.pi / 2, 0, 0), "sky"); r = m.n.new("ShaderNodeValToRGB"); r.color_ramp.interpolation = "EASE"; e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for i, (p, c) in enumerate(stops): e[i].position = p; e[i].color = (*S.rgb(c), 1)
    sep = m.n.new("ShaderNodeSeparateXYZ"); m.l.new(m.at(space="UV"), sep.inputs[0]); m.l.new(sep.outputs[1], r.inputs[0]); m.set(emit=r.outputs[0], emit_k=1.0); o.data.materials.append(m.m); o.visible_shadow = False; return o
def rock(color=(.17, .145, .125), y1=1.5, k=.05, seed=4):
    m = T.Hand("rock", rough=.88, spec=.25); m.set(color=m.mix(m.noise(4, 8, .62), tuple(c * .55 for c in color), tuple(c * 1.35 for c in color)), normal=m.bump(m.math("ADD", m.noise(3, 9, .62, .6), m.math("MULTIPLY", m.noise(40, 5), .12)), .10, .7))
    x, y = np.meshgrid(np.linspace(-6, 6, 160), np.linspace(-6, y1, 120)); g = np.random.default_rng(seed); z = sum(np.sin(x * g.uniform(.6, 4) + g.uniform(0, 6)) * np.sin(y * g.uniform(.6, 4) + g.uniform(0, 6)) for _ in range(8)) * k * np.clip(np.hypot(x, y) - .7, 0, 1) - .9 * np.clip((y - y1 + .7) / .7, 0, 1) ** 2; return grid(np.stack([x, y, z], -1), np.zeros((*x.shape, 2)), m.m, "rock")
def pour_shot():
    w, h, n = size(640, 640); stage(w, h, n, sun=(255, 196, 140), k=4.2, az=112, el=13, fill=.55, sky=(196, 206, 236), soft=1.5); sky_card([(0, (236, 196, 150)), (.34, (250, 214, 170)), (.52, (244, 226, 204)), (1, (206, 220, 232))], z=(-6, 26))
    for y, z, a, sd, c in ((45, 1.2, 2.0, 3, (.40, .40, .42)), (32, -.4, 1.7, 8, (.17, .22, .235)), (22, -1.6, 1.3, 5, (.045, .085, .086))): ridge(y, z, a, sd, c)
    rock(); place(vessel(.5, .80, ename(CREAMY, (.05, .07, .06), .5, "m"), None, steel(), coffee(), handle="cup"), .12, 0, .0, -18); card((-3, -3, 2.4), (0, 0, .4), 2.4, 2.4, (226, 230, 255), 34); cam((.10, 0, .42), 2.35, el=9, at=(.52, .73), lens=50, blur=16)
def wood(color=(.17, .092, .050)):
    m = T.Hand("wood", rough=.52, spec=.35); gr = m.noise(1.0, 8, .62, .6, m.at((.7, 9, 9))); m.set(color=m.mix(m.range(gr, .3, .7, 0, 1), tuple(c * .45 for c in color), color), normal=m.bump(gr, .012, .5)); return m.m
def breakfast_shot():
    w, h, n = size(640, 640); stage(w, h, n, sun=(255, 214, 164), k=3.8, az=-50, el=26, fill=.42, sky=(178, 192, 226), soft=1.4); wd = wood()
    for i in range(-5, 22): S.rounded_slab(14, .52, .12, r=.02, bevel=.012, seg=3, mat=wd, loc=(i * 3.1 % 2, i * .535, -.06))
    iron = T.Hand("iron", color=(.012, .012, .013), rough=.45, spec=.5, coat=.25, coat_rough=.3); iron.set(normal=iron.bump(iron.noise(90, 4), .002, .5))
    place([T.lathe([(0, 0), (.82, 0, .08), (.98, .22), (.945, .225), (.80, .04, .07), (0, .036)], iron.m, bevel=.012, seg=220), T.tube([(.93, 0, .17), (1.2, 0, .23), (1.6, 0, .27), (2.1, 0, .27)], .07, iron.m, "h")], -.34, .0, 0, 24)
    white = T.Hand("white", color=(.80, .77, .70), rough=.30, spec=.5, sss=.3, sss_r=(.1, .06, .04), sss_k=.2); white.set(normal=white.bump(white.noise(7, 4), .02, .5)); yolk = T.Hand("yolk", color=(.86, .30, .015), rough=.13, spec=.6, sss=.35, sss_r=(.2, .08, .01), sss_k=.15)
    for x, y, s, k in ((-.62, .16, 1, .36), (-.10, -.24, 7, .34)):
        g = np.random.default_rng(s); a = np.arange(120) / 120 * math.tau; R = k * (1 + sum(np.sin(a * f + g.uniform(0, 6)) * .10 / f ** .5 for f in (2, 3, 5, 8))); r = np.linspace(0, 1, 26); P = np.stack([np.stack([np.cos(a) * R * t, np.sin(a) * R * t, np.full(120, .036 + .045 * (1 - t ** 5) + .010 * np.sin(9 * t) * t)], -1) for t in r]); P = np.concatenate([P, P[:, :1]], 1); grid(P, np.zeros((*P.shape[:2], 2)), white.m, "egg").location = (x, y, 0)
        T.lathe([(0, 0), (.135, 0), (.125, .06, .05), (.07, .095, .04), (0, .10)], yolk.m, bevel=.02, seg=96, name="yolk").location = (x + .02, y + .03, .075)
    place(vessel(.36, .56, ename(EMBER, name="r"), None, steel(), coffee(), handle="cup"), 1.02, -.62, 0, -30); card((3, -2, 2.6), (0, 0, .2), 1.2, 2.0, (255, 236, 214), 20); cam((.10, -.05, .1), 3.05, el=40, at=(.50, .62), blur=5)
def fireside_shot():
    w, h, n = size(640, 640); stage(w, h, n, k=0, fill=.05, sky=(70, 90, 170)); rock((.10, .085, .08), y1=4); g = np.random.default_rng(6)
    fire = S.area((-1.7, .9, .55), (.4, -.1, .4), .9, (255, 142, 66), 90, 1.0, "fire"); S.area((-1.2, 2.6, .5), (.3, 0, .5), 1.2, (255, 120, 50), 60, .8, "back"); S.area((3, -2, 3), (0, 0, .4), 2, (150, 170, 255), 60, 2, "moon"); S.area((-2.6, -2.2, .9), (.3, 0, .4), 1.6, (255, 150, 84), 46, 1.0, "glow")
    bark = T.Hand("bark", rough=.95, spec=.1); nn = bark.noise(6, 8, .6, 0, bark.at((1, 6, 6))); hot = bark.math("MULTIPLY", bark.range(bark.noise(3.2, 5, .6, .4, bark.at((2, 2, 2))), .54, .68, 0, 1), 3.2); bark.set(color=bark.mix(nn, (.01, .008, .007), (.05, .035, .028)), normal=bark.bump(nn, .06, .8), emit=S.rgb((255, 96, 22)), emit_k=hot)
    for a, x, y, z, t in ((10, -1.75, 1.55, .16, 0), (-32, -1.55, 1.6, .34, 8), (62, -1.95, 1.5, .28, -10), (-8, -1.2, 1.9, .15, 0)):
        o = T.lathe([(0, -.95), (.15, -.95, .03), (.17, 0), (.14, .95, .03), (0, .95)], bark.m, bevel=.02, seg=48, name="log"); o.rotation_euler = (0, math.radians(90 + t), math.radians(a)); o.location = (x, y, z)
    fl = T.Hand("flame"); nt = fl.m.node_tree; z = fl.node("SeparateXYZ", out=2, Vector=fl.at(space="Generated")); col = fl.mix(fl.range(z, .05, .75, 0, 1), S.rgb((255, 208, 128)), S.rgb((255, 96, 24))); em_ = fl.node("Emission", Color=col, Strength=2.6); tr = fl.node("BsdfTransparent"); mx = fl.n.new("ShaderNodeMixShader"); fac = fl.math("MULTIPLY", fl.math("POWER", fl.math("SUBTRACT", 1.0, fl.node("LayerWeight", Blend=.5, out=1)), 1.6), fl.range(z, .5, 1.0, .62, 0)); fl.l.new(fac, mx.inputs[0]); fl.l.new(tr, mx.inputs[1]); fl.l.new(em_, mx.inputs[2]); fl.l.new(mx.outputs[0], fl.out.inputs[0])
    for i in range(17):
        hh = g.uniform(.45, 1.25); ww = g.uniform(.09, .20); o = T.lathe([(0, 0)] + [(ww * math.sin(math.pi * t ** .6) ** .9 + .001, hh * t) for t in np.linspace(.04, .98, 18)] + [(0, hh)], fl.m, bevel=0, seg=28, name="flame"); a, b = g.uniform(0, 6, 2); T.bend(o, lambda v, a=a, b=b, hh=hh: v + np.stack([.13 * np.sin(v[:, 2] / hh * 3.2 + a) * v[:, 2] / hh, .1 * np.sin(v[:, 2] / hh * 3 + b) * v[:, 2] / hh, 0 * v[:, 2]], 1)); o.location = (-1.65 + g.normal() * .27, 1.6 + g.normal() * .16, .12); o.visible_shadow = False
    em = T.Hand("spark", color=(0, 0, 0), emit=S.rgb((255, 150, 60)), emit_k=9); bits(30, lambda r: (np.array([(-1, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1.6)]) * .006 * r.uniform(.5, 1.5), [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)]), lambda r: (-1.9 + r.normal() * .55, 1.6 + r.normal() * .3, .4 + abs(r.normal()) * .8), em.m, 9)
    place(vessel(.5, .80, ename(EMBER, name="r"), None, steel(), coffee(), handle="cup"), .34, 0, .0, -14); cam((.30, 0, .42), 2.5, el=8, at=(.62, .72), lens=60, blur=17)
def stockpot_shot():
    w, h, n = size(560, 840); stage(w, h, n, az=-58, el=38, k=3.0, fill=.6); sweep((.60, .47, .29)); black = T.lacquer("knob", (.008, .008, .009), .3); place(vessel(1.0, 1.24, ename(PINE, name="p"), None, steel(), handle="ears", lid=True, knob=black), 0, 0, 0, 12); card((3.4, -2.6, 2.4), (0, 0, .8), .8, 2.8, k=34); cam((0, 0, .86), 4.5, el=9, at=(.5, .50), blur=2)
def frost_shot():
    w, h, n = size(560, 840); stage(w, h, n, sun=(255, 206, 160), k=3.2, az=118, el=13, fill=.70, sky=(196, 208, 240), soft=1.5); sky_card([(0, (238, 214, 196)), (.30, (240, 222, 208)), (.55, (214, 220, 234)), (1, (168, 186, 216))], z=(-6, 40))
    for y, z, a, sd, c in ((45, 3.2, 2.0, 13, (.46, .47, .53)), (32, 1.0, 1.7, 18, (.21, .25, .30))): ridge(y, z, a, sd, c)
    wd = wood((.17, .115, .085)); [S.rounded_slab(14, .42, .12, r=.02, bevel=.012, seg=3, mat=wd, loc=(i * 3.1 % 2, i * .435 - .2, -.06)) for i in range(-9, 3)]
    place(vessel(.5, .84, ename(EMBER, name="r"), None, steel(), coffee(), handle="cup"), -.04, 0, .0, -18); card((-3, -3, 2.4), (0, 0, .4), 2.4, 2.4, (226, 230, 255), 38); cam((.06, 0, .44), 2.75, el=17, at=(.5, .55), lens=60, blur=12)
def camp_shot():
    w, h, n = size(560, 840); stage(w, h, n, sun=(255, 176, 112), k=3.0, az=110, el=9, fill=.50, sky=(150, 160, 224), soft=1.5); sky_card([(0, (250, 190, 140)), (.22, (246, 188, 150)), (.45, (190, 160, 180)), (1, (96, 104, 164))], z=(-6, 40))
    for y, z, a, sd, c in ((45, 2.8, 2.2, 23, (.24, .20, .28)), (32, .6, 1.7, 28, (.075, .075, .11))): ridge(y, z, a, sd, c)
    rock(); s = steel(); cr = ename(CREAMY, (.05, .07, .06), .5, "c"); place(vessel(.74, .92, ename(PINE, name="p"), None, s, handle="ears", lid=True, knob=T.lacquer("knob", (.008, .008, .009), .3)), -.10, .25, .02, 10)
    for i in range(6): place([T.lathe([(0, 0), (.15, 0), (.16, .02), (.30, .16, .06), (.33, .20, .01), (.31, .20), (.27, .16, .06), (.12, .035), (0, .03)], cr if i % 2 else ename(EMBER, name="r%d" % i), bevel=.006, seg=120)], .74 + .008 * i, -.42, i * .062 + .02, 20 * i)
    card((-3, -3, 2.4), (0, 0, .5), 2.4, 2.4, (214, 220, 255), 44); cam((.12, 0, .52), 3.4, el=8, at=(.5, .56), lens=60, blur=12)
if __name__ == "__main__":
  for x in names:
    globals()[x + "_shot"](); shot(x, q)
