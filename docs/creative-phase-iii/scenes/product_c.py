"""run.sh scenes/product_c.py [sketch|final] housedusk,houseday,okenfold,jar,glasses,frames,stoneware,pump,room,court"""
from scenes.product_kit import *
import re
q = "final" if ("final" in sys.argv or "proof" in sys.argv) else "sketch"; names = [a for a in sys.argv[1:] if a not in ("final", "sketch", "proof")][0].split(",")
from scenes import product_a as A, product_b as B
def size(w, h): return (w, h, 26) if q == "final" else (int(w * .42), int(h * .42), 14)
def house(night):
    w, h, n = size(800, 500)
    if night: st = stage(w, h, n, size=3, sun=(150, 160, 255), k=.45, az=-70, el=40, fill=.52, sky=(120, 122, 200), soft=8, at=(0, 0, 1)); A.sky_card([(0, (246, 178, 140)), (.27, (232, 158, 142)), (.36, (150, 120, 170)), (.55, (62, 62, 122)), (1, (26, 28, 66))], y=60, z=(-6, 30))
    else: st = stage(w, h, n, size=3, sun=(255, 232, 200), k=3.8, az=-58, el=34, fill=.75, sky=(176, 204, 246), soft=1.2, at=(0, 0, 1)); A.sky_card([(0, (232, 236, 236)), (.35, (204, 222, 238)), (1, (112, 160, 212))], y=60, z=(-6, 30))
    src = open(T.ROOT + "scenes/still_real-estate-house.py").read(); src = src[src.index("def recalc"):src.index("# ---- the plate it stands on")]
    sid = T.Hand("siding", rough=.62, spec=.3); z = sid.node("SeparateXYZ", out=2, Vector=sid.at()); saw = sid.math("FRACT", sid.math("MULTIPLY", z, 13.0)); c = (.20, .26, .25) if not night else (.34, .33, .33); sid.set(color=sid.mix(sid.noise(3, 4), tuple(x * .9 for x in c), c), normal=sid.bump(saw, .020, .9))
    trim = T.Hand("trim", color=(.74, .72, .68), rough=.5, spec=.35).m; tiles = T.Hand("shingle", rough=.9, spec=.15); br = tiles.node("TexBrick", Vector=tiles.at((1, 1, 1)), Scale=5.0); tiles.set(color=tiles.mix(tiles.noise(26, 5), (.045, .045, .052), (.13, .125, .125)), normal=tiles.bump(tiles.noise(40, 4), .02, .6)); door = T.Hand("doorpaint", color=(.36, .085, .035), rough=.35, coat=.4).m; brick = T.Hand("brick", color=(.24, .10, .07), rough=.9).m; warm = T.Hand("plasterin", color=(.70, .60, .46), rough=.9).m
    from types import SimpleNamespace as NS
    ns = dict(math=math, bpy=bpy, bmesh=__import__("bmesh"), np=np, Matrix=Matrix, Vector=Vector, S=S, T=T, p=NS(bev=.008), pot=trim, inner=warm, tr=tiles.m, sd=sid.m, dr=door, bk=brick)
    src = src.replace('-D, D, pot, "main")', '-D, D, sd, "main")').replace("y0, y1, pot, name); soft(o, .012)", "y0, y1, tr, name); soft(o, .012)").replace("r=.008, bevel=.007, seg=3, mat=pot)", "r=.008, bevel=.007, seg=3, mat=tr)").replace('WX0, WX1, pot, "wing"', 'WX0, WX1, sd, "wing"').replace('pot, "door")', 'dr, "door")').replace('pot, "chimney")', 'bk, "chimney")').replace("rad(15)", "rad(0)").replace("math.radians(15)", "0")
    exec(src, ns)
    g = T.Hand("lawn", rough=.95, spec=.1, sheen=.2); g.set(color=g.mix(g.noise(9, 8, .65), (.018, .045, .012), (.075, .13, .035)), normal=g.bump(g.noise(120, 5, .7), .05, .8)); B.floor(g.m, z=.09); path = B.concrete((.40, .38, .35)); B.slab(-.70, -.18, -8, -1.7, .0, .115, path, .02)
    def bush(r):
        def make(k):
            a = k.uniform(.05, .09) * r * 2; return np.array([(-a, 0, 0), (0, a * .5, .01), (a, 0, 0), (0, -a * .5, .01)]), [(0, 1, 2, 3)]
        return make
    lf = T.Hand("leaves", rough=.6, spec=.3); lf.set(color=lf.mix(lf.noise(6, 4), (.016, .045, .014), (.055, .11, .030)))
    def ball(cx, cy, cz, r, seed, n): 
        def at(k): d = k.normal(size=3); d /= np.linalg.norm(d); return np.array((cx, cy, cz)) + d * r * (1 - .35 * k.uniform() ** 2) * np.array((1.1, 1, .85))
        bits(n, bush(.42 if r < .5 else .46), at, lf.m, seed, "bush")
    for i, (x, y, r) in enumerate(((.32, -1.72, .24), (.74, -1.74, .28), (1.35, -1.05, .30), (1.95, -1.0, .33), (-1.0, -1.72, .26))): ball(x, y, .09 + r * .7, r, i, 1700)
    for i, (x, y, z, r) in enumerate(((-2.9, 1.8, 2.3, 1.05), (-2.3, 2.6, 2.9, .9), (-3.5, 2.6, 2.7, .95), (4.2, 3.2, 2.2, 1.2), (5.0, 3.6, 2.8, 1.1))): ball(x, y, z, r, 20 + i, 9000)
    bark = T.Hand("bark", color=(.06, .045, .035), rough=.95).m; T.tube([(-2.9, 2.2, 0), (-2.85, 2.2, 1.2), (-2.7, 2.2, 2.2)], .11, bark); T.tube([(4.6, 3.4, 0), (4.6, 3.4, 2.2)], .13, bark)
    B.slab(-60, 60, 16.0, 17, 0, 1.3, T.Hand("hedge", color=(.02, .04, .018), rough=1).m, .05)
    for x, y, z, k in ((.5, -.5, .8, 1.0), (-.3, -.6, .75, .7), (0, -.6, 1.6, .8), (1.9, 0, .75, .9)):
        d = bpy.data.lights.new("in", "POINT"); d.color = S.rgb((255, 176, 104)); d.energy = (30 if night else 1.2) * k; d.shadow_soft_size = .12; o = bpy.data.objects.new("in", d); bpy.context.collection.objects.link(o); o.location = (x, y, z); o.visible_camera = False
    if night: S.area((-.44, -1.75, 1.02), (-.44, -1.8, 0), .12, (255, 184, 120), 5, .12, "porch"); 
    cam((.62, -1.0, 1.28), 3.55, az=-24, el=5, at=(.50, .52), lens=50, blur=2)
def housedusk_shot(): house(True)
def houseday_shot(): house(False)
def okenfold_shot():
    w, h, n = size(800, 500); stage(w, h, n, az=-60, el=38, k=3.0, fill=.6); sweep((.60, .47, .34)); A.bag((.075, .030, .016), "okenfold", x=-.36, turn=14, k=.92); A.beans(150, lambda g: (1.05 + g.normal() * .34, -.30 + g.normal() * .22, .035 + abs(g.normal()) * .03), 8); card((3, -2.4, 2.2), (0, 0, .8), .7, 2.4, k=22); cam((.20, 0, .74), 1.86, el=9, blur=2)
def jar_shot():
    w, h, n = size(800, 500); stage(w, h, n, az=-62, el=36, k=3.0, fill=.6); sweep((.62, .60, .53)); cl = T.Hand("glaze", rough=.45, spec=.4, coat=.45, coat_rough=.12); v = cl.node("TexVoronoi", Vector=cl.at(), Scale=26); cl.set(color=cl.mix(cl.range(v, .05, .10, .9, 0), (.38, .33, .26), (.07, .04, .025)), normal=cl.bump(cl.noise(1.0, 3, .5, 0, cl.at((1, 1, 22))), .010, .5)); R = .52; H = .92
    j = [T.lathe([(0, 0), (R - .05, 0, .03), (R, .08, .06), (R, H - .14, .12), (R - .10, H - .02, .04), (R - .10, H + .03), (0, H + .03)], cl.m, bevel=.01, seg=200), T.lathe([(0, H + .034), (R - .06, H + .034), (R - .055, H + .13, .02), (0, H + .135)], T.oak("lid", .05, 1.4), bevel=.012, seg=160), T.lathe([(0, H + .12), (.10, H + .12), (.12, H + .20, .03), (0, H + .22)], T.oak("knob", .05, 1.4), bevel=.012, seg=96)]
    j.append(around(R, .22, .62, 46, printed("saltmere"))); place(j, -.18, 0, 0, 10); sp = [T.lathe([(0, 0), (.15, 0), (.24, .07), (.225, .075), (.14, .018), (0, .016)], cl.m, bevel=.006, seg=100)]; place(sp, .86, -.36, 0); sa = T.Hand("salt", color=(.82, .82, .80), rough=.4, spec=.4, sss=.2, sss_r=(.1, .1, .1), sss_k=.05).m
    bits(700, lambda g: (np.array([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * .011 * g.uniform(.4, 1.3, 3), [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]), lambda g: (.86 + g.normal() * .075, -.36 + g.normal() * .075, .03 + g.uniform(0, .05)), sa, 4); card((3, -2.4, 2.2), (0, 0, .6), .7, 2.2, k=22); cam((.14, 0, .53), 1.42, el=11, blur=2)
def specs(color, x=0, y=0, turn=0, k=1.0, shape=0, lens=True):
    """Glasses folded open, standing on their lower rims and temple tips."""
    m = T.Hand("acetate", rough=.20, spec=.5, coat=.7, coat_rough=.04); m.set(color=m.mix(m.range(m.noise(4.5, 4, .6, 1.2), .42, .62, 0, 1), color, tuple(c * .35 for c in color))); g = T.clear_glass("lens", density=.05); o = []; R = .30
    for s in (-1, 1):
        a = np.linspace(0, math.tau, 65)[:-1]; e = (2.6, 3.4, 2.0)[shape]; rx, rz = (.31, .325, .285)[shape], (.265, .235, .285)[shape]; f = lambda t, k_: (np.sign(np.cos(t)) * np.abs(np.cos(t)) ** (2 / e) * rx * k_, np.sign(np.sin(t)) * np.abs(np.sin(t)) ** (2 / e) * rz * k_)
        X, Z = f(a, 1); sec = [(1.0, -.035), (1.13, -.035), (1.15, -.02), (1.15, .02), (1.13, .035), (1.0, .035), (.985, .0)]; P = []
        for kk, d in sec + sec[:1]: xx, zz = f(a, kk); P.append(np.stack([s * .425 + xx, np.full(64, d) + .10 * (np.abs(s * .425 + xx) / .7) ** 2, zz + .30], 1))
        P = np.array(P); P = np.concatenate([P, P[:, :1]], 1); o.append(T.dress(grid(P, np.zeros((*P.shape[:2], 2)), m.m, "rim"), True, 50))
        if lens: xx, zz = f(a, 1.0); L = T.mesh([(s * .425 + p, .10 * (abs(s * .425 + p) / .7) ** 2 + d, z + .30) for d in (-.006, .006) for p, z in zip(xx, zz)], [tuple(range(64)), tuple(range(127, 63, -1))] + [(i, (i + 1) % 64, 64 + (i + 1) % 64, 64 + i) for i in range(64)], g, "lens", smooth=False); o.append(L)
        x0 = s * .775; T0 = [(x0, .10, .44), (x0 + s * .015, .5, .44), (x0 + s * .0, .95, .42), (x0 - s * .02, 1.22, .34), (x0 - s * .04, 1.42, .16), (x0 - s * .05, 1.50, .05)]; t = T.tube(T0, .036, m.m, "temple"); o.append(t); o.append(S.rounded_slab(.10, .10, .11, r=.03, bevel=.015, seg=4, mat=m.m, loc=(s * .755, .10, .44)))
    o.append(T.tube([(-.13, .012, .36), (-.06, .0, .405), (.06, .0, .405), (.13, .012, .36)], .036, m.m, "bridge")); return place(o, x, y, 0, turn, k=k)
def glasses_shot():
    w, h, n = size(800, 500); stage(w, h, n, az=-60, el=30, k=3.0, fill=.6, soft=1.6); sweep((.66, .56, .46)); specs((.022, .040, .16), 0, 0, 26, 1.0); card((2.6, -2.8, 2.2), (0, 0, .3), 1.2, 1.6, k=18); cam((-.06, .30, .24), 1.72, el=17, at=(.5, .52), blur=4)
def frames_shot():
    w, h, n = size(800, 500); stage(w, h, n, az=-55, el=42, k=3.0, fill=.6, soft=2); sweep((.58, .60, .68), back=30); linen = T.weave("linen", color=(.55, .52, .47), thread=.012, twill=False); box = T.paper(None, "box", color=(.70, .68, .64)); W, D, Hh = 2.95, 1.92, .34
    for a in ((-W - .05, W + .05, -D - .05, -D, 0, Hh), (-W - .05, W + .05, D, D + .05, 0, Hh), (-W - .05, -W, -D, D, 0, Hh), (W, W + .05, -D, D, 0, Hh), (-W, W, -D, D, -.02, .012), (-W, W, -.03, .03, 0, Hh * .8), (-1.0, -.95, 0, D, 0, Hh * .8), (.95, 1.0, 0, D, 0, Hh * .8), (-.03, .03, -D, 0, 0, Hh * .8)): B.slab(*a, box, .008)
    for i, (x, y, c, s) in enumerate(((-1.98, .72, (.022, .040, .16), 0), (0, .72, (.17, .065, .022), 1), (1.98, .72, (.012, .012, .014), 2), (-1.48, -1.22, (.055, .085, .055), 1), (1.48, -1.22, (.16, .18, .22), 0))): specs(c, x, y, (4, -3, 2, -4, 5)[i], 1.0, s).location.z = .05
    cam((0, .02, .1), 4.35, el=64, at=(.5, .5), blur=0)
def stoneware_shot():
    w, h, n = size(800, 500); stage(w, h, n, az=-62, el=30, k=3.0, fill=.55, soft=4); sweep((.62, .53, .42)); 
    def pot(dip, name, z0):
        c = T.Hand(name, rough=.6, spec=.3, coat=.35, coat_rough=.10); z = c.node("SeparateXYZ", out=2, Vector=c.at()); e = c.range(c.math("ADD", z, c.math("MULTIPLY", c.math("SUBTRACT", c.noise(2.2, 3), .5), .16)), z0 - .008, z0 + .008, 0, 1); v = c.node("TexVoronoi", Vector=c.at(), Scale=24); sp = c.range(v, .045, .09, .85, 0); clay = c.mix(sp, (.30, .135, .062), (.05, .025, .015)); gl = c.mix(sp, dip, tuple(x * .3 for x in dip)); c.set(color=c.mix(e, clay, gl), coat=c.math("MULTIPLY", e, .7), normal=c.bump(c.noise(1.0, 3, .5, 0, c.at((1.2, 1.2, 20))), .008, .6)); return c.m
    cr, te = (.68, .61, .48), (.16, .27, .25)
    for i in range(4): T.lathe([(0, 0), (.30, 0), (.34, .02), (.60, .075, .03), (.585, .095), (.32, .045), (0, .042)], pot(cr if i % 2 else te, f"pl{i}", -.5), bevel=.008, seg=160).location = (-1.05 + .012 * i, .10, i * .062)
    m = [T.lathe([(0, 0), (.20, 0, .03), (.235, .06, .05), (.245, .52, .01), (.222, .52), (.21, .05, .05), (0, .04)], pot(cr, "mug", .22), bevel=.008, seg=160), T.tube([(.225, 0, .42), (.34, 0, .45), (.42, 0, .32), (.36, 0, .15), (.215, 0, .13)], .030, pot(cr, "ear", -.5), "ear")]; place(m, -.12, -.32, 0, -24)
    T.lathe([(0, 0), (.20, 0), (.21, .05), (.44, .22, .10), (.54, .44, .01), (.515, .445), (.41, .22, .10), (.18, .07, .05), (0, .06)], pot(te, "bowl", .20), bevel=.008, seg=200).location = (.72, .02, 0); T.lathe([(0, 0), (.17, 0, .02), (.19, .3), (.165, .74, .01), (.145, .74), (.16, .05, .04), (0, .04)], pot(cr, "cup", .30), bevel=.008, seg=160).location = (1.42, .26, 0); T.lathe([(0, 0), (.16, 0, .03), (.30, .30, .15), (.10, .72, .08), (.085, 1.02, .02), (.12, 1.06), (.10, 1.06), (.07, 1.0), (.07, .7), (0, .7)], pot(te, "vase", .42), bevel=.008, seg=160).location = (.14, .70, 0)
    card((3, -2.4, 2), (0, 0, .4), .8, 2.0, k=20); cam((.16, 0, .42), 1.55, el=12, at=(.5, .56), blur=3)
def pump_shot():
    w, h, n = size(800, 500); stage(w, h, n, az=-50, el=40, k=2.8, fill=.6, soft=3, sky=(214, 222, 240)); sweep((.50, .54, .58)); bl = T.Hand("blue", color=(.012, .060, .17), rough=.34, spec=.4, coat=.45, coat_rough=.12); bl.set(normal=bl.bump(bl.noise(14, 4), .006, .6)); bl = bl.m; st = T.brushed_steel("steel", rough=.24); dk = T.Hand("dark", color=(.03, .032, .036), rough=.55).m; al = Matrix.Rotation(math.pi / 2, 4, "Y")
    def along(prof, mat, x, y=0, z=.72, seg=128, **k): o = T.lathe(prof, mat, bevel=.01, seg=seg, **k); o.matrix_world = Matrix.Translation((x, y, z)) @ al; return o
    B.slab(-1.95, 1.35, -.52, .52, .06, .15, dk, .02); [B.slab(x - .05, x + .05, -.60, .60, 0, .08, dk, .01) for x in (-1.8, 1.2)]
    along([(0, 0), (.42, 0, .04), (.42, 1.10, .04), (0, 1.10)], bl, -1.55)
    for i in range(30): a = i / 30 * math.tau; f = S.rounded_slab(.96, .012, .07, r=.004, bevel=.003, seg=2, mat=bl); f.matrix_world = Matrix.Translation((-1.0, .44 * math.sin(a), .72 + .44 * math.cos(a))) @ Matrix.Rotation(-a, 4, "X")
    along([(0, 0), (.44, 0, .10), (.46, .22, .02), (0, .22)], bl, -1.76); B.slab(-1.25, -.72, -.62, -.34, .74, 1.02, bl, .04); [B.slab(x - .10, x + .10, -.36, .36, .14, .40, bl, .02) for x in (-1.35, -.65)]
    along([(0, 0), (.07, 0), (.07, .5), (0, .5)], st, -.46, seg=64); along([(.0, 0), (.17, 0, .02), (.17, .11, .02), (0, .11)], st, -.38, seg=96); along([(.0, 0), (.17, 0, .02), (.17, .11, .02), (0, .11)], st, -.25, seg=96)
    along([(0, 0), (.20, 0, .03), (.24, .20), (.50, .26, .05), (.50, .33), (0, .33)], bl, -.12); along([(0, 0), (.60, 0, .13), (.60, .34, .13), (0, .34)], bl, .16); along([(0, 0), (.30, 0), (.24, .16, .05), (.24, .34), (0, .34)], bl, .48); along([(0, 0), (.38, 0, .01), (.38, .07, .01), (0, .07)], bl, .80); along([(0, 0), (.38, 0, .01), (.38, .07, .01), (0, .07)], st, .875); along([(0, 0), (.24, 0), (.24, 3), (0, 3)], st, .94)
    v = T.lathe([(0, 0), (.24, 0, .05), (.19, .30), (.19, .60), (.32, .62, .01), (.32, .69, .01), (0, .69)], bl, bevel=.01, seg=128); v.location = (.33, .32, 1.0 - .28); T.lathe([(0, 0), (.32, 0, .01), (.32, .07, .01), (.19, .08), (.19, 3), (0, 3)], st, bevel=.008, seg=128).location = (.33, .32, 1.415)
    for i in range(8):
        a = (i + .5) / 8 * math.tau; o = T.lathe([(0, -.03), (.034, -.03), (.034, .20), (0, .20)], st, bevel=.006, seg=6); o.matrix_world = Matrix.Translation((.77, .315 * math.sin(a), .72 + .315 * math.cos(a))) @ al; o = T.lathe([(0, 1.385), (.030, 1.385), (.030, 1.53), (0, 1.53)], st, bevel=.006, seg=6); o.location = (.33 + .26 * math.cos(a), .32 + .26 * math.sin(a), 0)
        b = i / 8 * math.tau; o = T.lathe([(0, 0), (.03, 0), (.03, .05), (0, .05)], st, bevel=.006, seg=6); o.matrix_world = Matrix.Translation((.115, .43 * math.sin(b), .72 + .43 * math.cos(b))) @ al
    B.slab(.10, .56, -.30, .30, .14, .30, bl, .03); card((3, -3, 2.6), (0, 0, .8), 1.2, 2.4, k=30); cam((-.15, 0, .82), 2.25, az=20, el=15, at=(.5, .55), lens=70, blur=2)
def room_shot():
    w, h, n = size(800, 500); stage(w, h, n, sun=(255, 232, 202), k=0, fill=.28, sky=(214, 222, 244)); W = B.plaster((.62, .59, .53), .003, 60); B.wall(2.2, W); fl = T.oak("floor", .12, .35)
    for i in range(24): B.slab(-6, 6, -4 + i * .27, -4 + i * .27 + .264, -.05, 0, fl, .004)
    B.slab(-6, 6, 2.14, 2.2, 0, .16, T.Hand("base", color=(.70, .68, .64), rough=.4).m, .01); up = T.weave("sofa", color=(.075, .13, .165), thread=.012, sheen=.3); wood = T.oak("legs", .35)
    for a in ((-1.75, 1.75, .30, 1.34, .24, .50), (-1.98, -1.70, .30, 1.40, .18, .88), (1.70, 1.98, .30, 1.40, .18, .88), (-1.75, 1.75, 1.14, 1.44, .30, 1.10)): B.slab(*a, up, .10)
    for i in range(2): B.slab(-1.68 + i * 1.69, -.01 + i * 1.69, .22, 1.16, .46, .68, up, .11); o = S.rounded_slab(1.62, .62, .26, r=.12, bevel=.09, seg=6, mat=up, loc=(-.84 + i * 1.69, 1.10, .95), rot=(math.radians(76), 0, 0))
    for x in (-1.7, 1.7):
        for y in (.42, 1.30): T.lathe([(0, 0), (.028, 0), (.040, .20), (0, .20)], wood, bevel=.004, seg=32).location = (x, y, 0)
    T.lathe([(0, .36), (.62, .36, .02), (.62, .41, .02), (0, .41)], T.oak("table", .15), bevel=.012, seg=160).location = (.35, -.55, 0); [T.tube([(.35 + .30 * math.cos(a), -.55 + .30 * math.sin(a), .37), (.35 + .44 * math.cos(a), -.55 + .44 * math.sin(a), 0)], .022, wood, smooth=False) for a in (.6, 2.7, 4.8)]; T.lathe([(0, 0), (.08, 0), (.13, .16, .06), (.07, .30), (.055, .30), (.10, .16), (0, .02)], T.porcelain("vase"), bevel=.006, seg=96).location = (.52, -.5, .41); [S.rounded_slab(.40, .28, .035, r=.01, bevel=.006, seg=2, mat=T.paper(None, "bk", color=c), loc=(.14, -.62, .43 + i * .036), rot=(0, 0, .2 + i * .15)) for i, c in enumerate(((.20, .09, .05), (.60, .56, .48)))]
    T.lathe([(.0, 0), (.17, 0), (.17, .02), (.012, .03), (.012, 1.72), (0, 1.72)], T.brass("lamp", age=.3), bevel=.004, seg=64).location = (2.45, 1.30, 0); T.lathe([(.21, 1.52), (.30, 1.52), (.20, 1.92), (.19, 1.92)], T.Hand("shade", color=(.80, .72, .58), rough=.9, emit=(1.0, .62, .30), emit_k=.7).m, bevel=.003, seg=96).location = (2.45, 1.30, 0)
    fr = T.oak("frame", .3); [B.slab(*a, fr, .008) for a in ((-.62, .62, 2.13, 2.19, 1.42, 2.34),)]; S.plane(1.14, .82, T.Hand("print", color=(.58, .54, .47), rough=.7).m, (0, 2.125, 1.88), (math.pi / 2, 0, 0)); 
    for i, (x, z, r, c) in enumerate(((-.22, 1.80, .24, (.30, .12, .05)), (.18, 1.94, .20, (.06, .12, .14)))): o = T.lathe([(0, 0), (r, 0), (r, .002), (0, .002)], T.Hand("dot%d" % i, color=c, rough=.8).m, bevel=.0005, seg=96); o.matrix_world = Matrix.Translation((x, 2.122, z)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    d = S.area((-5.2, -2.4, 3.4), (.4, 1.4, .8), .9, (255, 226, 186), 210, 1.6, "window"); d.data.spread = math.radians(40); S.area((-3.6, -.5, 2.2), (0, 1, .7), 2.2, (232, 236, 255), 40, 2.4, "day"); cam((.25, .8, .98), 2.75, az=-6, el=6, at=(.5, .56), lens=45, blur=1)
def court_shot():
    w, h, n = size(800, 500); stage(w, h, n, size=6, sun=(255, 230, 196), k=4.0, az=-56, el=34, fill=.7, sky=(176, 202, 246), soft=1, at=(0, 0, 2.5)); A.sky_card([(0, (232, 234, 232)), (.35, (200, 218, 236)), (1, (106, 152, 206))], y=45, z=(-6, 24)); s = T.Hand("limestone", rough=.85, spec=.2); s.set(color=s.mix(s.noise(2.2, 8, .62), (.46, .42, .36), (.62, .58, .51)), normal=s.bump(s.noise(30, 5), .010, .5)); m = s.m; dk = T.Hand("glass", color=(.012, .016, .022), rough=.08, coat=1).m
    B.floor(B.concrete((.42, .40, .37))); [B.slab(-4.4 - i * .0, 4.4, -2.6 + i * .30, 3, i * .15, i * .15 + .16, m, .012) for i in range(7)]; Z = 1.06; B.slab(-9, 9, 1.4, 5, 0, 5.6, m, .03); B.slab(-9.1, 9.1, 1.3, 5, 5.6, 5.85, m, .03); B.slab(-9.05, 9.05, 1.32, 5, 1.0, 1.14, m, .02)
    for i in range(6):
        x = -3.5 + i * 1.4; c = [T.lathe([(0, Z), (.42, Z), (.42, Z + .12), (.40, Z + .14, .05), (.36, Z + .26, .02), (.33, Z + .28), (.325, Z + 1.6), (.275, Z + 3.7), (.29, Z + 3.72), (.29, Z + 3.78), (.38, Z + 3.94, .04), (0, Z + 3.94)], m, bevel=.01, seg=96)]; c[0].location = (x, -.25, 0); B.slab(x - .42, x + .42, -.67, .17, Z + 3.93, Z + 4.05, m, .01)
        for k in range(20): a = k / 20 * math.tau; g = T.tube([(x + .335 * math.cos(a), -.25 + .335 * math.sin(a), Z + .34), (x + .285 * math.cos(a), -.25 + .285 * math.sin(a), Z + 3.6)], .020, m, "fl", smooth=False, res=2)
    B.slab(-4.1, 4.1, -.70, 2, Z + 4.05, Z + 4.45, m, .01); B.slab(-4.1, 4.1, -.66, 2, Z + 4.45, Z + 4.95, m, .01); B.slab(-4.3, 4.3, -.90, 2, Z + 4.95, Z + 5.10, m, .02); yy = -.62; T.mesh([(-4.1, yy, Z + 5.1), (4.1, yy, Z + 5.1), (0, yy, Z + 6.5), (-4.1, 2, Z + 5.1), (4.1, 2, Z + 5.1), (0, 2, Z + 6.5)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2)], m, "ped", smooth=False)
    for sx in (-1, 1): L = math.hypot(4.45, 1.5); o = S.rounded_slab(L, 2.9, .17, r=.02, bevel=.02, seg=2, mat=m, loc=(sx * 2.2, .55, Z + 5.92), rot=(0, sx * math.atan2(1.5, 4.45), 0))
    for x in (-7.6, -5.9, -2.1, -.0, 2.1, 5.9, 7.6):
        for z, hh in ((1.7, 1.5), (3.9, 1.2)): B.slab(x - .38, x + .38, 1.36, 1.45, z, z + hh, dk, .005); B.slab(x - .48, x + .48, 1.26, 1.42, z - .12, z, m, .01); B.slab(x - .02, x + .02, 1.34, 1.38, z, z + hh, m, .004)
    cam((.4, 0, 3.35), 8.0, az=-26, el=1, at=(.52, .50), lens=40, blur=0)
def carton(tex, x, y, z, turn=0, c=(.30, .075, .022), open_=0):
    """A shoe box, its printed end to the front."""
    m = T.Hand("carton", rough=.72, spec=.25); m.set(color=m.mix(m.noise(2, 4), tuple(x * .93 for x in c), c), normal=m.bump(m.noise(160, 4), .0015, .5)); m = m.m; W, D, H = .74, 1.18, .42; o = [B.slab(-W / 2, W / 2, -D / 2, D / 2, 0, H, m, .012), B.slab(-W / 2 - .014, W / 2 + .014, -D / 2 - .014, D / 2 + .014, H - .13, H + .012, m, .014)]
    P = np.array([[(-W * .42 + u * W * .62, -D / 2 - .004, .045 + v * .235) for u in (0, 1)] for v in (0, 1)]); o.append(grid(P, np.array([[(u, v) for u in (0, 1)] for v in (0, 1)]), printed(tex), "end", smooth=False)); return place(o, x, y, z, turn)
def boxes(tall):
    w, h, n = size(560, 840) if tall else size(800, 500); stage(w, h, n, az=-56, el=36, k=3.0, fill=.6); sweep((.62, .53, .43)); g = np.random.default_rng(4)
    if tall:
        for r in range(5):
            for c in (-1, 0, 1): carton("wendle", c * .80 + g.uniform(-.02, .02), g.uniform(-.05, .05), r * .434, g.uniform(-3, 3), ((.30, .075, .022), (.035, .10, .075), (.30, .075, .022))[(r + c) % 3])
        cam((.12, -.5, 1.02), 2.9, az=-16, el=6, at=(.5, .5), blur=2)
    else:
        carton("wendle", .02, .0, 0, 28); carton("wendle", -.02, .06, .434, 18, (.035, .10, .075)); card((3, -2.4, 2), (0, 0, .4), .8, 2, k=18); cam((.06, 0, .42), 1.52, el=15, at=(.5, .5), blur=3)
def box_shot(): boxes(False)
def boxwall_shot(): boxes(True)
def prints(tall):
    """The print of a trail shoe in damp earth, low sun across it."""
    w, h, n = size(560, 840) if tall else size(800, 500); stage(w, h, n, sun=(255, 214, 164), k=4.6, az=-78, el=17, fill=.42, sky=(190, 204, 240), soft=.8); nx, ny = (520, 760) if tall else (760, 480); sx, sy = (2.6, 3.8) if tall else (4.2, 2.65); x, y = np.meshgrid(np.linspace(-sx / 2, sx / 2, nx), np.linspace(-sy / 2, sy / 2, ny)); a = math.radians(-14 if tall else 74); u = x * math.cos(a) + y * math.sin(a); v = -x * math.sin(a) + y * math.cos(a)
    L = 2.9 if tall else 3.1; v = v / L; bend_ = .07 * np.sin((v + .1) * 3.0); half = np.interp(v, [-.5, -.47, -.40, -.28, -.12, .02, .2, .33, .43, .48, .5], [0, .19, .285, .30, .225, .23, .355, .36, .27, .14, 0]) * L / 2.9; uu = u - bend_; inside = np.clip((half - np.abs(uu)) / .035, 0, 1)
    s_ = v * L; lug = np.zeros_like(uu); row = np.floor(s_ / .20); f = s_ / .20 - row; chev = (s_ + np.abs(uu) * .75) / .185; k = np.abs((chev % 1) - .5) * 2; lug = np.clip((k - .36) / .16, 0, 1) * np.clip((np.abs(uu) - .035) / .03, 0, 1); gap = np.clip((np.abs(np.abs(uu) - half * .60) - .018) / .02, 0, 1); lug = lug * gap; arch = np.clip((np.abs(v + .07) - .045) / .02, 0, 1); lug *= arch
    g = np.random.default_rng(2); def_ = 0
    from mathutils import noise as mn
    big = np.array([[mn.fractal(Vector((a_ * 1.6, b_ * 1.6, 3)), .9, 2.1, 6) for a_ in np.linspace(-sx / 2, sx / 2, 95)] for b_ in np.linspace(-sy / 2, sy / 2, 95)]); xi = np.linspace(0, 94, nx); yi = np.linspace(0, 94, ny); x0 = np.clip(xi.astype(int), 0, 93); y0 = np.clip(yi.astype(int), 0, 93); fx = xi - x0; fy = (yi - y0)[:, None]; bg = (big[y0][:, x0] * (1 - fx) + big[y0][:, x0 + 1] * fx) * (1 - fy) + (big[y0 + 1][:, x0] * (1 - fx) + big[y0 + 1][:, x0 + 1] * fx) * fy
    rim = np.exp(-((np.abs(uu) - half - .05) / .05) ** 2) * (np.abs(v) < .52) * .03; z = bg * .055 * (1 - .75 * inside) - inside * (.075 + .085 * lug) + rim; so = T.Hand("soil", rough=.93, spec=.25); fine = so.math("ADD", so.noise(24, 8, .7), so.math("MULTIPLY", so.noise(110, 4, .7), .35)); so.set(color=so.mix(so.noise(6, 8, .66), (.085, .048, .030), (.24, .145, .092)), normal=so.bump(fine, .035, .7)); grid(np.stack([x, y, z], -1), np.zeros((*x.shape, 2)), so.m, "soil")
    peb = T.Hand("pebble", rough=.8, spec=.3); peb.set(color=peb.mix(peb.noise(2, 3), (.12, .09, .07), (.36, .30, .25)), normal=peb.bump(peb.noise(30, 5), .01, .5)); pts = []
    def make(k_): b = k_.uniform(.012, .05); V = np.array([(math.sin(p) * math.cos(q_), math.sin(p) * math.sin(q_), math.cos(p)) for p in np.linspace(0, math.pi, 7) for q_ in np.arange(10) / 10 * math.tau]); return V * b * k_.uniform(.6, 1.1, 3) * (1 + .12 * np.sin(V * 7 + k_.uniform(0, 6, 3)).sum(1, keepdims=True) / 3), [(i * 10 + j, i * 10 + (j + 1) % 10, i * 10 + 10 + (j + 1) % 10, i * 10 + 10 + j) for i in range(6) for j in range(10)]
    def where(k_):
        while True:
            i, j_ = k_.integers(0, ny), k_.integers(0, nx)
            if inside[i, j_] < .01: return (x[i, j_], y[i, j_], z[i, j_] + .006)
    bits(150, make, where, peb.m, 7, "pebbles"); cam((0, .02, 0), (3.1 if tall else 2.02), el=68, at=(.5, .5), blur=0)
def print_shot(): prints(False)
def printtall_shot(): prints(True)
def shell_shot():
    """The rain shell close up: ripstop, a taped zip, rain standing on it in beads."""
    w, h, n = size(800, 500); stage(w, h, n, sun=(255, 240, 222), az=-66, el=26, k=3.2, fill=.6, soft=2.0, at=(0, 0, 0)); c = (.046, .110, .062); m = T.Hand("ripstop", rough=.46, spec=.42, sheen=.10, sheen_rough=.4); xyz = m.at(turn=4); gx = m.math("PINGPONG", m.math("MULTIPLY", m.node("SeparateXYZ", out=0, Vector=xyz), 15), .5); gy = m.math("PINGPONG", m.math("MULTIPLY", m.node("SeparateXYZ", out=1, Vector=xyz), 15), .5); rip = m.math("MAXIMUM", m.range(gx, .0, .05, 1, 0), m.range(gy, .0, .05, 1, 0)); m.set(color=m.mix(m.math("MULTIPLY", rip, .4), c, tuple(q_ * 1.6 for q_ in c)), normal=m.bump(rip, .004, .4, m.bump(m.noise(420, 2), .001, .4)))
    zx = lambda y: .62 + .10 * np.sin(y * .8 + .4)
    def lie(x, y): d = x - zx(y); return .11 * np.sin(x * 1.5 + y * .75 + .6) + .055 * np.sin(x * 2.9 - y * 1.7 + 2) + .022 * np.sin(x * 6.1 + y * 3.4) + .050 * np.exp(-(d / .16) ** 2) - .045 * np.exp(-(d / .035) ** 2)
    x, y = np.meshgrid(np.linspace(-3.4, 3.4, 560), np.linspace(-2.6, 3.4, 460)); grid(np.stack([x, y, lie(x, y)], -1), np.zeros((*x.shape, 2)), m.m, "cloth"); zp = T.Hand("tape", color=(.010, .011, .011), rough=.42, spec=.45).m; yy = np.linspace(-2.6, 3.4, 90); d = lambda k: np.stack([zx(yy) + k, yy, lie(zx(yy), yy) + .010], -1)
    grid(np.stack([d(-.040), d(.040)], 1), np.zeros((90, 2, 2)), zp, "tape"); t = np.arange(-2.6, 3.4, .030); [S.rounded_slab(.046, .015, .020, r=.005, bevel=.003, seg=2, mat=zp, loc=(zx(v) + (.010 if i % 2 else -.010), v, lie(zx(v), v) + .018)) for i, v in enumerate(t)]
    st = T.brushed_steel("pull", rough=.28); v = -.10; z0 = lie(zx(v), v); S.rounded_slab(.13, .20, .05, r=.035, bevel=.014, seg=5, mat=st, loc=(zx(v), v, z0 + .05)); cord = T.Hand("cord", color=(.46, .11, .028), rough=.7).m; T.tube([(zx(v), v - .06, z0 + .085), (zx(v) + .02, v - .22, z0 + .085), (zx(v) + .06, v - .42, lie(zx(v) + .06, v - .42) + .035), (zx(v) + .10, v - .62, lie(zx(v) + .10, v - .62) + .030)], .026, cord, "cord")
    wat = T.Hand("water", color=(1, 1, 1), rough=.0, ior=1.33, glass=1.0, spec=.6).m; g = np.random.default_rng(12); V, F, b_ = [], [], 0; ph = np.linspace(0, math.pi / 2, 7); az_ = np.arange(18) / 18 * math.tau
    for _ in range(620):
        r = .012 + .055 * g.beta(1.2, 6); X, Y = g.uniform(-2.8, 2.8), g.uniform(-1.6, 2.4)
        if abs(X - zx(Y)) < .10 + r: continue
        e_ = 1e-3; gzx, gzy = (lie(X + e_, Y) - lie(X - e_, Y)) / (2 * e_), (lie(X, Y + e_) - lie(X, Y - e_)) / (2 * e_); q_ = np.array([(math.cos(p_) * math.cos(a_), math.cos(p_) * math.sin(a_), math.sin(p_) * .72) for p_ in ph for a_ in az_]) * r; q_[:, 0] *= g.uniform(.9, 1.15); q_[:, 2] += q_[:, 0] * gzx + q_[:, 1] * gzy; V.append(q_ + (X, Y, lie(X, Y) + .0005)); F += [tuple(b_ + k for k in (i * 18 + j, i * 18 + (j + 1) % 18, i * 18 + 18 + (j + 1) % 18, i * 18 + 18 + j)) for i in range(6) for j in range(18)]; b_ += len(q_)
    T.mesh(np.concatenate(V), F, wat, "rain"); S.area((-2.2, 3.4, 2.6), (0, 0, 0), 2.4, (240, 244, 255), 70, .8, "sheen"); cam((.14, -.05, 0), 2.35, az=-14, el=48, at=(.5, .52), blur=5)
def brick(c1, c2, name):
    m = T.Hand(name, rough=.9, spec=.15); xy = m.node("CombineXYZ", X=m.node("SeparateXYZ", out=0, Vector=m.at()), Y=m.node("SeparateXYZ", out=2, Vector=m.at())); n = m.n.new("ShaderNodeTexBrick"); m.l.new(xy, n.inputs["Vector"]); n.inputs["Scale"].default_value = 1; n.inputs["Brick Width"].default_value = .20; n.inputs["Row Height"].default_value = .066; n.inputs["Mortar Size"].default_value = .007; n.inputs["Color1"].default_value = (*c1, 1); n.inputs["Color2"].default_value = (*c2, 1); n.inputs["Mortar"].default_value = (.36, .33, .30, 1)
    m.set(color=n.outputs[0], normal=m.bump(n.outputs[1], -.012, .8)); return m.m
def rows_shot():
    """Brick row houses, three fronts under their own cornices, steps to each door."""
    w, h, n = size(800, 500); stage(w, h, n, size=5, sun=(255, 230, 196), k=4.0, az=-46, el=38, fill=.75, sky=(182, 206, 246), soft=1, at=(0, 0, 2.4)); A.sky_card([(0, (232, 236, 236)), (.4, (202, 220, 238)), (1, (112, 158, 210))], y=80, z=(-8, 40)); tr = T.Hand("stone", color=(.60, .56, .48), rough=.8, spec=.2).m; gl = T.Hand("glass", color=(.014, .020, .026), rough=.07, coat=1, spec=.6).m; fr = T.Hand("sash", color=(.72, .70, .65), rough=.45).m; iron = T.Hand("iron", color=(.010, .010, .011), rough=.45).m
    B.slab(-20, 20, -2.6, .1, -.1, .06, B.concrete((.44, .41, .37)), .01); B.floor(B.concrete((.16, .155, .15)), z=-.09); W_ = 2.5; cols = (((.24, .075, .045), (.17, .050, .032)), ((.33, .16, .095), (.26, .115, .070)), ((.19, .060, .042), (.13, .042, .032)), ((.28, .10, .06), (.21, .07, .045))); doors = ((.03, .09, .085), (.30, .055, .02), (.02, .035, .09), (.05, .05, .05))
    for i in range(-2, 3):
        k = i % 4; x0 = i * W_; H = 5.0 + (.28, 0, .42, .14)[k]; br = brick(*cols[k], f"b{i}"); y0 = (.0, .04, .0, .05)[k]; B.slab(x0 + .006, x0 + W_ - .006, y0, 3, 0, H, br, .004); B.slab(x0 - .02, x0 + W_ + .02, y0 - .26, .5, H, H + .13, tr if k % 2 else iron, .02); B.slab(x0 + .02, x0 + W_ - .02, y0 - .13, .5, H - .26, H, tr if k % 2 else iron, .015)
        for c in range(9): B.slab(x0 + .14 + c * .27, x0 + .24 + c * .27, y0 - .22, y0, H - .19, H, tr if k % 2 else iron, .012)
        B.slab(x0 + .01, x0 + W_ - .01, y0 - .03, y0 + .1, .06, .72, tr, .01)
        def win(x, z, ww, hh):
            B.slab(x - ww / 2, x + ww / 2, y0 - .008, y0 + .06, z, z + hh, gl, .003); B.slab(x - ww / 2 - .10, x + ww / 2 + .10, y0 - .07, y0 + .05, z + hh, z + hh + .20, tr, .01); B.slab(x - ww / 2 - .08, x + ww / 2 + .08, y0 - .10, y0 + .05, z - .10, z, tr, .01)
            for a in ((x - ww / 2, x - ww / 2 + .055, z, z + hh), (x + ww / 2 - .055, x + ww / 2, z, z + hh), (x - ww / 2, x + ww / 2, z, z + .06), (x - ww / 2, x + ww / 2, z + hh - .055, z + hh), (x - ww / 2, x + ww / 2, z + hh / 2 - .03, z + hh / 2 + .03)): B.slab(a[0], a[1], y0 - .03, y0 + .03, a[2], a[3], fr, .006)
        for x in (.50, 1.25, 2.0): win(x0 + x, 3.02, .54, 1.25)
        for x in (.50, 1.25): win(x0 + x, 1.08, .54, 1.38)
        x = x0 + 2.0; B.slab(x - .36, x + .36, y0 - .04, y0 + .1, .66, 2.52, tr, .01); d = T.Hand(f"door{i}", color=doors[k], rough=.28, coat=.6, coat_rough=.05).m; B.slab(x - .27, x + .27, y0 - .055, y0, .72, 2.06, d, .006); B.slab(x - .27, x + .27, y0 - .055, y0, 2.12, 2.42, gl, .004); [B.slab(x + a - .085, x + a + .085, y0 - .068, y0 - .05, z, z + hh, d, .008) for a in (-.12, .12) for z, hh in ((.84, .42), (1.36, .58))]; B.slab(x - .46, x + .46, y0 - .20, y0, 2.52, 2.68, tr, .015)
        for q_ in range(4): B.slab(x - .42, x + .42, y0 - .34 - (3 - q_) * .26, y0, .0, .16 * (q_ + 1) + .05, tr, .012)
        for sx in (-.40, .40): T.tube([(x + sx, y0 - 1.05, .95), (x + sx, y0 - .30, 1.52), (x + sx, y0 - .04, 1.52)], .018, iron, smooth=False); [T.tube([(x + sx, yy, zz), (x + sx, yy, zz + .85)], .012, iron, smooth=False) for yy, zz in ((y0 - 1.05, .1), (y0 - .68, .38), (y0 - .32, .66))]
    lf = T.Hand("leaves", rough=.6, spec=.3); lf.set(color=lf.mix(lf.noise(6, 4), (.022, .060, .018), (.080, .15, .040)))
    def quad(k): a = k.uniform(.05, .09); return np.array([(-a, 0, 0), (0, a * .5, .01), (a, 0, 0), (0, -a * .5, .01)]), [(0, 1, 2, 3)]
    def at(k): v = k.normal(size=3); v /= np.linalg.norm(v); return np.array((-2.55, -1.9, 4.2)) + v * (1 - .4 * k.uniform() ** 2) * np.array((1.35, 1.1, 1.15))
    bits(12000, quad, at, lf.m, 4, "tree"); T.tube([(-2.6, -1.9, 0), (-2.58, -1.9, 1.8), (-2.5, -1.9, 3.8)], .10, T.Hand("bark", color=(.07, .055, .045), rough=.95).m); cam((.7, 0, 2.35), 5.5, az=24, el=3, at=(.5, .5), lens=45, blur=1)
def clinic_shot():
    """A clinic's front after sunset, lit from inside."""
    w, h, n = size(800, 500); stage(w, h, n, size=5, sun=(150, 160, 255), k=.40, az=-60, el=40, fill=.50, sky=(120, 124, 206), soft=8, at=(0, 0, 1.6)); A.sky_card([(0, (246, 180, 146)), (.26, (226, 158, 150)), (.38, (146, 120, 176)), (.6, (66, 66, 130)), (1, (28, 30, 72))], y=80, z=(-8, 40)); st = B.plaster((.62, .60, .57), .004, 40); br = brick((.20, .17, .15), (.15, .13, .12), "grey"); al = T.Hand("frame", color=(.018, .018, .020), rough=.4, spec=.5).m; gl = T.clear_glass("pane", density=.02); wm = T.Hand("in", color=(.74, .68, .58), rough=.9).m; wd = T.oak("ceilingwood", .1, .5)
    asp = T.Hand("asphalt", rough=.55, spec=.4); asp.set(color=asp.mix(asp.noise(60, 4), (.03, .03, .034), (.065, .064, .068)), rough=asp.range(asp.noise(.9, 5), .4, .65, .22, .7)); B.floor(asp.m); B.slab(-12, 12, -1.5, 5, 0, .14, B.concrete((.40, .38, .36)), .02)
    B.slab(-6.4, -3.0, 0, 5, .14, 3.7, br, .01); B.slab(3.4, 7.5, 0, 5, .14, 3.7, br, .01); B.slab(-3.0, 3.4, 0, 5, 2.95, 3.7, st, .01); B.slab(-6.5, 7.6, -.06, 5, 3.7, 3.84, al, .01); B.slab(-3.3, 3.7, -1.35, .1, 2.80, 2.97, al, .01); B.slab(-3.22, 3.62, -1.28, .1, 2.785, 2.80, wd, .002)
    B.slab(-3.0, 3.4, 3.4, 3.5, .14, 2.95, wm, .01); B.slab(-3.0, 3.4, .1, 3.5, .10, .16, T.oak("fl", .1, .4), .002); B.slab(-3.0, 3.4, .1, 3.5, 2.9, 2.95, wm, .002)
    for x in (-3.0, -1.72, -.44, .84, 2.12, 3.4): B.slab(x - .035, x + .035, -.02, .08, .14, 2.8, al, .005)
    for z in (.14, 2.28, 2.74): B.slab(-3.0, 3.4, -.02, .08, z, z + .07, al, .005)
    B.slab(-.44, .84, .02, .035, .2, 2.75, gl, .001); [T.tube([(x, -.06, .95), (x, -.06, 1.55)], .018, T.brushed_steel("bar"), smooth=False) for x in (.12, .28)]; B.slab(.18, .22, -.02, .08, .14, 2.3, al, .004)
    ds = T.oak("desk", .15, .6); B.slab(1.0, 3.0, 2.2, 2.8, .16, 1.16, ds, .02); B.slab(.95, 3.05, 2.14, 2.84, 1.16, 1.21, st, .01); up = T.weave("seat", color=(.08, .17, .19), thread=.02); [(B.slab(-2.7 + i * .72, -2.08 + i * .72, 1.7, 2.3, .46, .62, up, .05), B.slab(-2.7 + i * .72, -2.08 + i * .72, 2.22, 2.34, .5, 1.05, up, .05), B.slab(-2.42 + i * .72, -2.36 + i * .72, 1.9, 2.1, .16, .46, al, .01)) for i in range(3)]
    B.slab(-2.4, -1.2, 3.36, 3.41, 1.5, 2.2, T.Hand("pic", color=(.30, .42, .40), rough=.7).m, .004); em = T.Hand("lampdisc", emit=S.rgb((255, 222, 176)), emit_k=9).m; [T.lathe([(0, 2.86), (.17, 2.86), (.17, 2.90), (0, 2.90)], em, bevel=.004, seg=48).__setattr__("location", (x, y, 0)) for x in (-2.0, -.2, 1.7) for y in (1.0, 2.3)]
    for x in (-2.0, .2, 2.2): S.area((x, 1.6, 2.80), (x, 1.6, 0), 1.1, (255, 208, 150), 60, 1.6, "ceiling")
    S.area((.2, -.7, 2.74), (.2, -.7, 0), 5.4, (255, 208, 156), 34, .3, "soffit"); lf = T.Hand("leaves", rough=.6, spec=.3); lf.set(color=lf.mix(lf.noise(6, 4), (.020, .050, .020), (.060, .11, .045)))
    def quad(k): a = k.uniform(.03, .06); return np.array([(-a, 0, 0), (0, a * .4, .01), (a, 0, 0), (0, -a * .4, .01)]), [(0, 1, 2, 3)]
    for i, x in enumerate((-5.4, -4.6, -3.8, 4.2, 5.0, 5.8)):
        def at(k, x=x): v = k.normal(size=3); v /= np.linalg.norm(v); return np.array((x, -.55, .60)) + v * (1 - .4 * k.uniform() ** 2) * np.array((.46, .36, .40))
        bits(2200, quad, at, lf.m, 30 + i, "hedge")
    cam((.75, 0, 1.80), 5.1, az=-20, el=2.5, at=(.5, .52), lens=45, blur=1)
if __name__ == "__main__":
    for x in names: globals()[x + "_shot"](); shot(x, q)
