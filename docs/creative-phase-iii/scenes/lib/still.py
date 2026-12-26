"""still.py: the studio of the series "one photographed object per page", on top of sky.py.

Units are yours: make the subject about 3 units large (or say size=…); the surface is z = 0, the camera looks from -y, the key comes from the upper left.
A whole scene, scenes/still_brass-tag.py:

    from lib import sky as S, still as T
    j = T.job("brass-tag", el=34, h=2.0)                       # wide|tall, sketch|proof|final, crop=…, key=value from the command line
    st = T.night(j.w, j.h, j.spp, size=3, crop=j.crop)         # or T.morning(…): light, surface, film
    plate = T.lathe([(0, 0), (1.3, 0), (1.3, .14, .03), (0, .14)], T.brushed_steel(color=(.80, .58, .27)), bevel=.01)      # (radius, height[, corner radius])
    fill = T.ink()                                             # matt black; T.lacquer("fill", (.004, .004, .005), .3) shines, but turns grey under a softbox
    w = T.words("No. 14", "inter-600", cap=.34, depth=.012, chamfer=.003, align="center", mat=fill)
    T.cut(plate, T.shift(w, 0, -.17, .14))      # letters lie on z = 0: lift them to the face, then cut (around a ring: T.on_ring(w, radius, angle, z))
    T.lamp(st, "warm", az=52, el=20, dist=1.8, w=.4, h=.9, color=T.PEACH, k=.4)                                    # moves the light of that name
    if j.kind == "wide": T.cam("wide", (0, 0, .1), j.p.h, el=j.p.el, at=(.72, .55), focus=(-.8, -.4, .14), blur=8)
    else: T.cam("tall", (0, 0, .1), 2.4, el=36, at=(.62, .64), focus=(-.8, -.4, .14), blur=8)
    print("center", T.where((0, 0, .1)))
    T.finish(j.path, st)                                       # renders, saves to out/still/, measures the edges against the page's ground

    ./run.sh scenes/still_brass-tag.py wide sketch             # 480 x 288, a few seconds;  proof: 1000 x 600;  final: 2000 x 1200
    ./run.sh scenes/still_brass-tag.py wide final crop=.4,.3,.7,.6      # a piece at full size: check letters and metal here
    ./sketches.sh brass-tag wide "el=30" "el=38 h=1.8"         # several versions on one sheet: out/still/brass-tag-wide.sheet.png
    ./run.sh scenes/still_many.py scenes/still_brass-tag.py "wide proof" "tall proof"       # several in one go, one place in the queue

Light: night(key, warm, back, pool, boxes, fill) and morning(sun, warm, blush) are multipliers; morning also takes sun_el, sun_az, shade (how bright the shadows are), cool (how indigo), low (how high the lower edge fades), boxes (0 to 1: the white card and the window that metal sees). lamp() and box() add or move single lights; they spare the floor (floor="only"|"yes" changes that).
Lens: cam(kind, target, height, az, el, lens, at, focus, blur, roll). height = units in the frame's height; at = where the target falls in the picture; blur = px at 2000 wide, one unit behind the focus.
Materials: satin_black porcelain brushed_steel(grain="turned|along|blasted") polished brass(age=0..1) copper paper(tex) clear_glass oak(dark=0..1) lacquer ink leather weave enamel (the peach detail, mixed for the studio's light). bevel=.004 gives cut edges a line of light. Hand() builds new ones.
Things: lathe (also pills and rings: stretch, closed) tube sheet (paper and cards, UV) screw spring chain words bars cut on_ring shift bend paint join mesh. S.rounded_slab, S.plane, S.image_mat still work.
Cutting: cut(object, tools) takes closed solids (lathe, words, bars, tube, rounded_slab; st.floor too), not sheet(). Place a turned tool by its matrix, then the walls it leaves stay perfectly smooth.
Moving parts: alone(path, st, [objects]) renders them on transparency with the same light and lens.
"""
import bpy, bmesh, math, os, sys, json, time
import numpy as np
from types import SimpleNamespace as NS
from mathutils import Vector, Matrix
from lib import sky as S

ROOT = "/work/ascervon/render/"
OUT, TEX, FONTS = ROOT + "out/still/", ROOT + "tex/still/", ROOT + "tex/still/fonts/"
GROUND = {"night": (8, 8, 11), "morning": (242, 241, 246)}
STUDIO = {"key": (255, 255, 255), "paint": .8}   # set by night() and morning()
LAVENDER, INDIGO, PEACH, CREAM = (206, 208, 255), (104, 100, 216), (244, 176, 148), (252, 218, 182)
SIZES = {"sketch": ((480, 288), (360, 432), 12), "proof": ((1000, 600), (600, 720), 24), "final": ((2000, 1200), (1000, 1200), 40)}
rad = math.radians

# ---- The job: what the command line asks for ---------------------------------
def job(id, **par):
    """run.sh scenes/still_<id>.py [wide|tall] [near] [sketch|proof|final] [crop=x0,y0,x1,y1] [spp=n] [tag=x] [key=value …]
    near: the second photograph of the same thing, from closer and from another side; the scene sees it as j.near, the file is called <id>-near.
    par are the scene's own numbers with their defaults; key=value overrides one. Read them as j.p.key."""
    a = sys.argv[1:]; near = "near" in a; id += "-near" * near; kind = "tall" if "tall" in a else "wide"; q = next((x for x in a if x in SIZES), "sketch"); kv = dict(x.split("=", 1) for x in a if "=" in x)
    w, h = SIZES[q][kind == "tall"]; j = NS(id=id, near=near, kind=kind, q=q, w=w, h=h, spp=int(kv.pop("spp", SIZES[q][2])), crop=None, tag=kv.pop("tag", ""), t0=time.time())
    if "crop" in kv: j.crop = [float(v) for v in kv.pop("crop").split(",")]
    j.given = {}; par = dict(gx=0., gy=0., gz=0., ox=0., oy=0., oz=0.) | par if near else par      # g: what the near camera looks at, o: what it is sharp on
    for k, v in kv.items():
        assert k in par, f"unknown {k}: {list(par)}"
        par[k] = j.given[k] = type(par[k])(v) if not isinstance(par[k], (int, float)) else float(v)
    j.p = NS(**par); os.makedirs(OUT, exist_ok=True)
    j.path = OUT + id + "-" + kind + ("" if q == "final" and not j.crop else "." + q + (".crop" if j.crop else "")) + (("." + j.tag) if j.tag else "") + ".png"
    return j

# ---- The film: scene light to picture and back ---------------------------------
def film(px):
    """Linear light (H, W, 3) through the scene's film response: display values 0 to 1."""
    s = bpy.context.scene; f = OUT + "_film%d.png" % os.getpid(); H, W = px.shape[:2]; i = s.render.image_settings; keep = (i.color_mode, i.color_depth)
    img = bpy.data.images.new("f", W, H, float_buffer=True, alpha=False); q = np.ones((H, W, 4), np.float32); q[..., :3] = px[::-1]; img.pixels.foreach_set(q.ravel()); img.update()
    i.media_type = "IMAGE"; i.file_format = "PNG"; i.color_mode = "RGB"; i.color_depth = "16"; img.save_render(f, scene=s); bpy.data.images.remove(img); i.color_mode, i.color_depth = keep
    b = bpy.data.images.load(f, check_existing=False); b.colorspace_settings.name = "Non-Color"; o = np.empty(W * H * b.channels, np.float32); b.pixels.foreach_get(o); o = o.reshape(H, W, -1)[::-1, :, :3].copy(); bpy.data.images.remove(b); os.remove(f); return o
def unfilm(rgb8):
    """The scene light that the film turns into this sRGB color (Newton, in log light)."""
    goal = np.array(rgb8) / 255; x = np.log(np.full(3, .01 if goal.mean() < .5 else 3.)); d = .02
    for _ in range(14):
        F = film(np.exp(np.stack([x, x + [d, 0, 0], x + [0, d, 0], x + [0, 0, d]]))[None].astype(np.float32))[0].astype(float); J = ((F[1:] - F[0]) / d).T
        x += np.clip(np.linalg.solve(J + 1e-7 * np.eye(3), goal - F[0]), -.7, .7)
    return tuple(float(v) for v in np.exp(x))

# ---- Materials ----------------------------------------------------------------
NAMES = dict(color="Base Color", rough="Roughness", metal="Metallic", ior="IOR", spec="Specular IOR Level", coat="Coat Weight", coat_rough="Coat Roughness", coat_tint="Coat Tint", coat_ior="Coat IOR", glass="Transmission Weight", sheen="Sheen Weight", sheen_rough="Sheen Roughness", sheen_tint="Sheen Tint",
             sss="Subsurface Weight", sss_r="Subsurface Radius", sss_k="Subsurface Scale", aniso="Anisotropic", spin="Anisotropic Rotation", tangent="Tangent", normal="Normal", coat_normal="Coat Normal", emit="Emission Color", emit_k="Emission Strength", alpha="Alpha")
class Hand:
    """A material being built by hand: one Principled BSDF and the few nodes that make a surface believable."""
    def __init__(h, name, **kw):
        h.m, h.n, h.l = S._mat(name); h.out = h.n.new("ShaderNodeOutputMaterial"); h.p = h.n.new("ShaderNodeBsdfPrincipled"); h.l.new(h.p.outputs[0], h.out.inputs[0]); h.set(**kw)
    def put(h, i, v):
        if isinstance(v, bpy.types.NodeSocket): h.l.new(v, i)
        elif hasattr(i.default_value, "__len__"): i.default_value = (*v[:3], 1) if len(i.default_value) == 4 else v
        else: i.default_value = v
    def set(h, **kw):
        for k, v in kw.items(): h.put(h.p.inputs[NAMES[k]], v)
        return h
    def node(h, kind, props=None, out=0, **ins):
        n = h.n.new("ShaderNode" + kind)
        for k, v in (props or {}).items(): setattr(n, k, v)
        for k, v in ins.items(): h.put(n.inputs[k.replace("_", " ")] if not k.startswith("i_") else n.inputs[int(k[2:])], v)
        return n.outputs[out]
    def at(h, stretch=(1, 1, 1), turn=0, space="Object", shift=(0, 0, 0)):
        return h.node("Mapping", Vector=h.node("TexCoord", out=("Generated", "Normal", "UV", "Object", "Camera", "Window", "Reflection").index(space)), Scale=stretch, Rotation=(0, 0, rad(turn)), Location=shift)
    def noise(h, scale, detail=6, rough=.55, warp=0, at=None): return h.node("TexNoise", Vector=at or h.at(), Scale=scale, Detail=detail, Roughness=rough, Distortion=warp)
    def range(h, x, a, b, c, d, soft=True): return h.node("MapRange", {"interpolation_type": "SMOOTHSTEP" if soft else "LINEAR"}, i_0=x, i_1=a, i_2=b, i_3=c, i_4=d)
    def math(h, op, a, b=0.0): return h.node("Math", {"operation": op}, i_0=a, i_1=b)
    def mix(h, t, a, b):
        n = h.n.new("ShaderNodeMix"); n.data_type = "RGBA"; h.put(n.inputs[0], t); h.put(n.inputs[6], a); h.put(n.inputs[7], b); return n.outputs[2]
    def bump(h, height, depth, k=1.0, normal=None):
        """depth: how high the relief is, in units."""
        n = h.n.new("ShaderNodeBump"); h.put(n.inputs["Height"], height); n.inputs["Distance"].default_value = depth; n.inputs["Strength"].default_value = k
        if normal: h.l.new(normal, n.inputs["Normal"])
        return n.outputs[0]
    def smudge(h, scale=1.3, lo=.36, hi=.70):
        """Where a cloth or a hand has been: long soft wipes, not clouds."""
        return h.range(h.noise(scale, 5, .58, .5, h.at((.8, 3.4, 1.6), 31)), lo, hi, 0, 1)
    def scratches(h, scale=1.0, seeds=((17, .3), (-38, 2.1), (71, 5.3))):
        """Hairlines in a few directions, 0 or 1, each a unit long at most: what a cloth leaves on metal."""
        t = None
        for turn, off in seeds:
            f = h.range(h.noise(1.0, 1, .5, .1, h.at((.8 * scale, 330 * scale, .8 * scale), turn, shift=(off, off * 3, off))), .70, .78, 0, 1); t = f if t is None else h.math("MAXIMUM", t, f)
        return t
    def occlusion(h, dist): return h.node("AmbientOcclusion", {"samples": 6, "only_local": True}, Distance=dist, out=1)
    def soft_edge(h, r, samples=4):
        """Every edge catches a line of light, without a bevel in the mesh. For engraved work."""
        return h.node("Bevel", {"samples": samples}, Radius=r)

def satin_black(name="satin black", color=(.011, .011, .014), rough=.36, tooth=.0008, bevel=0.0):
    h = Hand(name, color=color, spec=.42); sm = h.smudge(); sc = h.scratches(.8)
    return h.set(rough=h.math("ADD", h.range(sm, 0, 1, rough - .05, rough + .06), h.math("MULTIPLY", sc, .08)), normal=h.bump(h.noise(330, 3), tooth, .35, h.soft_edge(bevel) if bevel else None)).m
def porcelain(name="porcelain", color=(.83, .82, .84), rough=.42, glaze=1.0, glaze_rough=.055, wobble=.010, specks=0.0):
    """A white body under a clear glaze. The glaze is never flat: reflections in it swim a little."""
    h = Hand(name, rough=rough, spec=.4, coat=glaze, coat_rough=glaze_rough, coat_ior=1.5); c = color
    if specks:
        v = h.node("TexVoronoi", Vector=h.at(), Scale=5.5); c = h.mix(h.range(v, .02, .035, specks, 0), color, (.20, .15, .12))
    h.set(color=c, coat_normal=h.bump(h.noise(1.7, 2, .4), wobble, 1.0)); sm = h.smudge(.9); h.set(coat_rough=h.range(sm, 0, 1, glaze_rough, glaze_rough * 1.7)); return h.m
def brushed_steel(name="brushed steel", grain="turned", color=(.60, .61, .64), rough=.25, aniso=.78, lines=1.0, bevel=0.0, pitch=1.0):
    """grain: turned (rings around the object's own z axis, as from a lathe), along (hairlines along its x axis) or blasted (no direction)."""
    h = Hand(name, metal=1.0, color=color); sm = h.smudge(1.1)
    if grain == "turned":
        xyz = h.node("SeparateXYZ", Vector=h.at()); y = h.node("SeparateXYZ", out=1, Vector=h.at()); r = h.math("SQRT", h.math("ADD", h.math("MULTIPLY", xyz, xyz), h.math("MULTIPLY", y, y)))
        co = h.node("CombineXYZ", X=h.math("MULTIPLY", r, 150 * pitch), Y=h.math("MULTIPLY", xyz, .8), Z=h.math("MULTIPLY", y, .8)); f = h.noise(1.0, 3, .65, 0, co)
        h.set(tangent=h.node("Tangent", {"direction_type": "RADIAL", "axis": "Z"}), aniso=aniso, spin=.25)
    elif grain == "along":
        f = h.noise(1.0, 3, .65, 0, h.at((1.6 * pitch, 150 * pitch, 150 * pitch))); h.set(tangent=h.node("Tangent", {"direction_type": "RADIAL", "axis": "X"}), aniso=aniso, spin=0.0)
    else: f = h.noise(420 * pitch, 2, .5)
    k = .0016 if grain != "blasted" else .0009
    n = h.soft_edge(bevel) if bevel else None
    h.set(rough=h.math("ADD", h.range(f, .25, .75, rough * .72, rough * 1.35), h.range(sm, 0, 1, 0, .07)), color=h.mix(h.range(f, .3, .7, 0, 1), tuple(c * .86 for c in color), tuple(min(1, c * 1.06) for c in color)), normal=h.bump(f, k * lines / pitch, .5, n)); return h.m
def polished(name="polished steel", color=(.64, .65, .68), rough=.07, bevel=0.0):
    h = Hand(name, metal=1.0, color=color); sm = h.smudge(1.6); sc = h.scratches(1.6); n = h.soft_edge(bevel) if bevel else None
    h.set(rough=h.math("ADD", h.range(sm, 0, 1, rough, rough + .06), h.math("MULTIPLY", sc, .07)))   # no relief here: a mirror shows every ripple
    return h.set(normal=n).m if n else h.m
def brass(name="brass", age=0.0, rough=.13, bevel=0.0, crevice=.06):
    """age 0: polished last week; 1: a door plate from 1910. The patina gathers where a cloth does not reach."""
    clean = (.83, .60, .27); h = Hand(name, metal=1.0); sm = h.smudge(1.2); sc = h.scratches(1.4); n = h.soft_edge(bevel) if bevel else None; ro = h.math("ADD", h.range(sm, 0, 1, rough, rough + .10), h.math("MULTIPLY", sc, .08)); col = h.mix(sm, clean, (.80, .555, .24))
    if age:
        veil = h.range(h.noise(1.9, 9, .66, .4), .30, .74, .10 * age, .62 * age); spot = h.range(h.noise(17, 6, .7), .60, .74, 0, .5 * age); cre = h.range(h.occlusion(crevice), .35, .88, min(1, age * 1.5), 0)
        col = h.mix(cre, h.mix(h.math("MAXIMUM", veil, spot), col, (.42, .265, .085)), (.075, .046, .020)); ro = h.math("ADD", ro, h.math("ADD", h.math("MULTIPLY", veil, .30), h.math("MULTIPLY", cre, .35)))
    h.set(color=col, rough=ro); return h.set(normal=n).m if n else h.m
def copper(name="copper", rough=.20, heat=.35, bevel=0.0):
    """heat: how much of the bloom a torch leaves."""
    h = Hand(name, metal=1.0); sm = h.smudge(1.3); sc = h.scratches(1.2); b = h.range(h.noise(1.3, 8, .62, .4), .34, .78, 0, heat); n = h.soft_edge(bevel) if bevel else None
    h.set(color=h.mix(b, h.mix(sm, (.90, .48, .33), (.85, .43, .28)), (.44, .17, .13)), rough=h.math("ADD", h.math("ADD", h.range(sm, 0, 1, rough, rough + .12), h.math("MULTIPLY", sc, .08)), h.math("MULTIPLY", b, .14))); return h.set(normal=n).m if n else h.m
def paper(tex=None, name="paper", color=(.80, .79, .775), tooth=1.0, scale=1.0):
    """Heavy uncoated stock. tex: an image that fills the UV map (print); else a plain color. scale: 2 for a sheet half as large."""
    h = Hand(name, rough=.94, spec=.18, sheen=.06, sheen_rough=.6); co = h.at((scale, scale, scale)); f = None
    for turn, off in ((23, 0), (-41, 3), (78, 7)):   # fibers: short hairs lying every way
        v = h.range(h.noise(1.0, 2, .5, 1.2, h.at((13 * scale, 210 * scale, 13 * scale), turn, shift=(off, off, off))), .60, .70, 0, 1); f = v if f is None else h.math("MAXIMUM", f, v)
    mott = h.noise(5, 5, .6, 0, co); hgt = h.math("ADD", h.math("MULTIPLY", h.noise(130, 4, .7, 0, co), .7), h.math("MULTIPLY", f, .55))
    if tex: t = h.n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(tex) if isinstance(tex, str) else tex; t.interpolation = "Cubic"; t.extension = "EXTEND"; c = t.outputs[0]
    else: c = color
    c2 = h.node("Mix", {"data_type": "RGBA", "blend_type": "MULTIPLY"}, out=2, i_0=1.0, i_6=c, i_7=h.mix(h.range(mott, .3, .7, 0, 1), (.955, .952, .945), (1, 1, 1)))
    return h.set(color=h.mix(h.math("MULTIPLY", f, .10), c2, (.55, .50, .46)), normal=h.bump(hgt, .0020 * tooth / scale, .55)).m
def clear_glass(name="clear glass", tint=(.86, .92, .93), density=.25, rough=0.0, ior=1.5):
    """Clear glass whose shadow is light in the middle and dark at the rim, as it is; without that, everything under glass turns black."""
    h = Hand(name, color=(1, 1, 1), rough=rough, ior=ior, glass=1.0); face = h.node("LayerWeight", Blend=.45, out=1); tr = h.node("BsdfTransparent", Color=h.mix(h.range(face, .15, .95, 0, 1), (.93, .95, .96), (.16, .17, .22))); lp = h.node("LightPath", out=1); d = h.node("LightPath", out=2); m = h.n.new("ShaderNodeMixShader")
    h.l.new(h.math("MAXIMUM", lp, d), m.inputs[0]); h.l.new(h.p.outputs[0], m.inputs[1]); h.l.new(tr, m.inputs[2]); h.l.new(m.outputs[0], h.out.inputs[0]); h.l.new(h.node("VolumeAbsorption", Color=tint, Density=density), h.out.inputs[1]); return h.m
def oak(name="oak", dark=0.0, scale=1.0, varnish=.35):
    """Grain along the object's x axis. dark 0: pale oiled oak; 1: black-stained."""
    h = Hand(name, coat=varnish * (1 - .5 * dark), coat_rough=.24, spec=.35 - .15 * dark); q = scale; far = h.noise(1.0, 2, .5, 0, h.at((.30 * q, 1.1 * q, 1.1 * q))); y = h.node("SeparateXYZ", out=1, Vector=h.at((q, q, q))); z = h.node("SeparateXYZ", out=2, Vector=h.at((q, q, q)))
    dist = h.math("ADD", h.math("ADD", h.math("MULTIPLY", y, 5.2), h.math("MULTIPLY", z, 3.1)), h.math("MULTIPLY", far, 13.0)); ring = h.math("FRACT", h.math("ADD", dist, h.math("MULTIPLY", h.noise(1.0, 4, .6, 0, h.at((1.3 * q, 22 * q, 22 * q))), .55)))
    late = h.math("MULTIPLY", h.range(ring, .15, .86, 0, 1), h.range(ring, .90, 1.0, 1, 0)); fib = h.noise(1.0, 5, .62, 0, h.at((2.2 * q, 120 * q, 120 * q))); tone = h.noise(1.0, 3, .5, 0, h.at((.22 * q, 1.7 * q, 1.7 * q)))
    pore = h.math("MULTIPLY", h.range(h.noise(1.0, 2, .5, .05, h.at((5.0 * q, 150 * q, 150 * q))), .57, .66, 0, 1), h.range(ring, .0, .55, 1, .12)); fleck = h.range(h.noise(1.0, 2, .5, .3, h.at((9 * q, 30 * q, 30 * q), 4)), .69, .75, 0, .5)
    a, b, c, d = [tuple(x * (1 - dark) + y * dark for x, y in zip(p, q2)) for p, q2 in (((.50, .295, .132), (.021, .015, .013)), ((.315, .160, .062), (.009, .0065, .006)), ((.105, .048, .018), (.0025, .002, .002)), ((.60, .39, .20), (.030, .023, .020)))]
    col = h.mix(h.math("ADD", h.math("MULTIPLY", late, .62), h.math("MULTIPLY", fib, .30)), h.mix(h.range(tone, .3, .7, 0, .45), a, b), b); col = h.mix(fleck, h.mix(h.math("MULTIPLY", pore, .85), col, c), d)
    return h.set(color=col, rough=h.math("ADD", h.range(pore, 0, 1, .40, .62), h.range(late, 0, 1, .05, 0)), normal=h.bump(h.math("SUBTRACT", h.math("ADD", h.math("MULTIPLY", fib, .30), h.math("MULTIPLY", late, .15)), pore), .0024 / q, .7)).m
def lacquer(name="lacquer", color=(.006, .030, .022), rough=.45, depth=1.0):
    """Ten coats, rubbed down between them: deep color under a clear, very slightly uneven skin."""
    h = Hand(name, rough=rough, spec=.3, coat=depth, coat_ior=1.52); sm = h.smudge(.8); sc = h.scratches(1.0)
    return h.set(color=h.mix(h.noise(.8, 3), color, tuple(c * .7 for c in color)), coat_rough=h.math("ADD", h.range(sm, 0, 1, .022, .055), h.math("MULTIPLY", sc, .06)), coat_normal=h.bump(h.noise(9, 2, .4), .0011, .8)).m
def ink(name="ink", color=(.0024, .0024, .0034), rough=.6):
    """The black in letters that have to be read: matt, so that it stays black where a softbox would turn a glossy fill grey."""
    return Hand(name, color=color, rough=rough, spec=.06).m
def leather(name="leather", color=(.050, .028, .020), scale=1.0, rough=.46):
    """Full-grain calf: small soft pebbles, a few long creases. scale 2: finer, for a small thing."""
    h = Hand(name, spec=.42, coat=.12, coat_rough=.32); co = h.at((scale, scale, scale)); w = h.node("VectorMath", {"operation": "ADD"}, i_0=co, i_1=h.node("VectorMath", {"operation": "SCALE"}, i_0=h.node("TexNoise", Vector=co, Scale=11, Detail=4, out=1), Scale=.05))
    peb = h.math("ADD", h.math("MULTIPLY", h.range(h.node("TexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=w, Scale=44), 0, .34, 0, 1), .62), h.math("MULTIPLY", h.range(h.node("TexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=w, Scale=97), 0, .30, 0, 1), .38)); tone = h.noise(2.2, 4, .6, 0, co)
    cre = h.range(h.math("ABSOLUTE", h.math("SUBTRACT", h.noise(1.5, 6, .55, 1.2, co), .5)), 0, .010, 1, 0); hh = h.math("SUBTRACT", h.math("ADD", peb, h.math("MULTIPLY", h.noise(260, 3, .6, 0, co), .15)), h.math("MULTIPLY", cre, .5))
    return h.set(color=h.mix(peb, tuple(c * .66 for c in color), h.mix(tone, color, tuple(c * 1.3 for c in color))), rough=h.math("ADD", h.range(peb, 0, 1, rough + .14, rough), h.range(tone, .3, .7, -.04, .06)), normal=h.bump(hh, .0042 / scale, .7)).m
def weave(name="weave", color=(.10, .10, .26), thread=.02, twill=True, uv=False, sheen=.25):
    """Woven cloth or a lanyard. thread: the width of one thread in units (or in UV, when uv is set)."""
    N, k = 16, 32; y, x = np.mgrid[0:N * k, 0:N * k]; i, j = x // k, y // k; u, v = (x % k + .5) / k * 2 - 1, (y % k + .5) / k * 2 - 1; up = ((i - j) % 4 < 2) if twill else ((i + j) % 2 == 0); r = np.random.default_rng(4)
    warp = np.sqrt(np.clip(1 - u * u * .92, 0, 1)) * (.72 + .28 * np.cos(v * math.pi / 2)); weft = np.sqrt(np.clip(1 - v * v * .92, 0, 1)) * (.72 + .28 * np.cos(u * math.pi / 2)); hgt = np.where(up, warp, weft * .94) * (1 + .05 * np.where(up, r.standard_normal(N)[i], r.standard_normal(N)[j]))
    fib = .5 + .5 * np.sin(np.where(up, (y + x * .7) * 2 * math.pi / 8, (x + y * .7) * 2 * math.pi / 8)); hgt = np.clip(hgt * (.93 + .07 * fib), 0, 1.1) / 1.1
    img = bpy.data.images.new(name, N * k, N * k, float_buffer=True, is_data=True, alpha=False); px = np.ones((N * k, N * k, 4), np.float32); px[..., 0] = hgt; px[..., 1] = up; px[..., 2] = fib; img.pixels.foreach_set(px.ravel()); img.update()
    h = Hand(name, rough=.82, spec=.3, sheen=sheen, sheen_rough=.35); q = 1 / (N * thread); t = h.n.new("ShaderNodeTexImage"); t.image = img; h.l.new(h.at((q, q, q), space="UV" if uv else "Object"), t.inputs[0]); sep = h.node("SeparateColor", Color=t.outputs[0])
    return h.set(color=h.mix(h.range(sep, .25, .95, 0, 1), tuple(c * .22 for c in color), h.mix(h.noise(3, 4), color, tuple(c * 1.25 for c in color))), normal=h.bump(sep, thread * (.35 if not uv else 1.0), .9)).m
def enamel(name="enamel", color=PEACH, glow=0.0, rough=.16, gloss=.6):
    """The one peach detail: glossy paint in a cut, mixed for the light of the studio so that it comes out peach. glow lifts it a little when it lies in shade."""
    if STUDIO.get("lit") is not None: c = tuple(float(v) for v in np.clip(np.array(unfilm(tuple(min(253, c + d) for c, d in zip(color, (6, 22, 18))))) / STUDIO["lit"], 0, .92))      # the light on the table is known: paint that films as this very color
    else: q = np.array(S.rgb(color)) / np.array(S.rgb(STUDIO["key"])); c = tuple(q / q.max() * STUDIO["paint"])
    h = Hand(name, color=c, rough=rough, spec=.5, coat=gloss, coat_rough=.06)
    if glow: h.set(emit=c, emit_k=glow)
    return h.m

# ---- The two studios ------------------------------------------------------------
def _dir(az, el): return Vector((math.sin(rad(az)) * math.cos(rad(el)), -math.cos(rad(az)) * math.cos(rad(el)), math.sin(rad(el))))
def lamp(st, name, az, el, dist, w, h, color, k, spread=100, mirror=True, at=None, edge=.12, fall=.75, floor="no"):
    """A softbox that lights, and is seen in polished things as a graded panel. az: where it stands around the object, 0 at the camera, 90 on the right, 180 behind, -90 on the left; el: how high, in degrees.
    dist, w and h in subject sizes; k: how bright it makes a white card; fall: how much darker its far side is (0 even, 1 black); floor: "no", "yes" or "only".
    Calling it again with the name of a light that stands already (key, warm, back, haze, glow) moves that light."""
    _strike(st, name); p = Vector(at or st.at); z = st.size; o = S.area(p + _dir(az, el) * dist * z, p, w * z, color, k * math.pi ** 2 * (dist * z) ** 2, size_y=h * z, name=name, spread=rad(spread)); d = o.data; d.use_nodes = True; t = d.node_tree; n, l = t.nodes, t.links; n.clear()
    def m(op, a, b=0.0, c=None):
        q = n.new("ShaderNodeMath" if op != "R" else "ShaderNodeMapRange")
        if op == "R": q.interpolation_type = "SMOOTHSTEP"; vals = (a, b, c, 0.0, 1.0)
        else: q.operation = op; vals = (a, b)
        for i, v in enumerate(vals): l.new(v, q.inputs[i]) if hasattr(v, "node") else setattr(q.inputs[i], "default_value", v)
        return q.outputs[0]
    g = n.new("ShaderNodeNewGeometry"); xyz = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Parametric"], xyz.inputs[0]); u, v = xyz.outputs[0], xyz.outputs[1]; e = edge
    k0 = m("MULTIPLY", m("MULTIPLY", m("R", u, 0.0, e), m("R", m("SUBTRACT", 1.0, u), 0.0, e)), m("MULTIPLY", m("R", v, 0.0, e * w / h), m("R", m("SUBTRACT", 1.0, v), 0.0, e * w / h))); k1 = m("MULTIPLY", k0, m("SUBTRACT", 1.0 + fall * .6, m("MULTIPLY", u, fall * 1.2)))
    em = n.new("ShaderNodeEmission"); em.inputs[0].default_value = (1, 1, 1, 1); l.new(k1, em.inputs[1]); out = n.new("ShaderNodeOutputLight"); l.new(em.outputs[0], out.inputs[0]); o.visible_glossy = mirror; setattr(st, name, o); return _spare(st, o, floor)
def box(st, name, az, el, dist, w, h, color, k, hard="left", falloff=.85, at=None, floor="no"):
    """A softbox that is only seen, in metal, glaze and glass: one crisp edge, the other falling away. k: its brightness."""
    _strike(st, name); p = Vector(at or st.at); z = st.size; o = S.softbox(p + _dir(az, el) * dist * z, p, w * z, h * z, color, k, hard=hard, falloff=falloff, name=name); setattr(st, name, o); return _spare(st, o, floor)
def _strike(st, name):
    if getattr(st, name, None): bpy.data.objects.remove(getattr(st, name))
def _spare(st, light, floor):
    """Keeps a light off the surface, or on the surface only."""
    if floor != "yes" and getattr(st, "floor", None):
        c = bpy.data.collections.new("link-" + light.name); c.objects.link(st.floor); light.light_linking.receiver_collection = c; c.collection_objects[0].light_linking.link_state = "INCLUDE" if floor == "only" else "EXCLUDE"
    return light
def far(st, k=25):
    """For a low camera: the outermost edge of the surface moves out to the horizon; everything on it stays where it is."""
    me = st.floor.data; a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", a); a = a.reshape(-1, 3); m = np.abs(a).max(0)
    for i in (0, 1): e = np.abs(a[:, i]) > .97 * m[i]; a[e, i] *= k
    me.vertices.foreach_set("co", a.ravel()); me.update()
def _rim(h, ground, left, bottom, top):
    """The last stretch before the frame's edge is the page's own ground: the sweep of the studio, seen by the camera only."""
    w = h.at(space="Window"); x = h.node("SeparateXYZ", Vector=w); y = h.node("SeparateXYZ", out=1, Vector=w); keep = 1.0
    for v, r in ((x, left), (y, bottom)):
        if r: keep = h.math("MULTIPLY", h.range(v, r[0], r[1], 0, 1), keep)
    if top: keep = h.math("MULTIPLY", h.range(y, 1 - top[1], 1 - top[0], 1, 0), keep)
    e = h.node("Emission", Color=ground, Strength=1.0); lp = h.node("LightPath"); f = h.math("MULTIPLY", h.math("SUBTRACT", 1.0, keep), lp); m = h.n.new("ShaderNodeMixShader"); h.l.new(f, m.inputs[0]); h.l.new(h.p.outputs[0], m.inputs[1]); h.l.new(e, m.inputs[2]); h.l.new(m.outputs[0], h.out.inputs[0])
def _block(z, mat):
    """The floor is a solid block with its top at z = 0: T.cut(st.floor, tool) sinks something into it."""
    a, d = 70 * z, 4 * z; return mesh([(-a, -a, -d), (a, -a, -d), (a, a, -d), (-a, a, -d), (-a, -a, 0), (a, -a, 0), (a, a, 0), (-a, a, 0)], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, "floor", smooth="flat")
def meter(st, el=30, x=(.38, .54), n=48, spp=48):
    """A light meter held over the bare floor: the scene light a camera sees there."""
    s = st.s; r = s.render; i = r.image_settings; keep = (r.resolution_x, r.resolution_y, s.cycles.samples, s.cycles.use_denoising, r.use_border, r.filepath, s.camera); c = S.camera(st.at + _dir(0, el) * 5 * st.size, st.at, lens=300); f = OUT + "_meter%d.exr" % os.getpid()
    r.resolution_x, r.resolution_y, s.cycles.samples, s.cycles.use_denoising, r.use_border = n, n, spp, False, False; i.media_type = "IMAGE"; i.file_format = "OPEN_EXR"; i.color_depth = "32"; S.render(f)
    b = bpy.data.images.load(f, check_existing=False); a = np.empty(n * n * b.channels, np.float32); b.pixels.foreach_get(a); a = a.reshape(n, n, -1)[n // 4:3 * n // 4, int(x[0] * n):int(x[1] * n), :3].reshape(-1, 3).mean(0); bpy.data.images.remove(b); os.remove(f); bpy.data.objects.remove(c)
    r.resolution_x, r.resolution_y, s.cycles.samples, s.cycles.use_denoising, r.use_border, r.filepath, s.camera = keep; i.file_format = "PNG"; i.color_depth = "8"; return a.astype(float)
def _stage(name, w, h, spp, size, at, look, exposure, crop):
    s = S.reset(w=w, h=h, samples=spp, threads=4, exposure=exposure, look=look); c = s.cycles; PROFILES.clear(); CUTS.clear(); RAW.clear(); _FACES.clear()
    c.max_bounces = 10; c.diffuse_bounces = 3; c.glossy_bounces = 5; c.transmission_bounces = 10; c.sample_clamp_indirect = 6; c.blur_glossy = .3; c.adaptive_min_samples = min(spp, 12); c.adaptive_threshold = .022; s.render.dither_intensity = .6
    if crop: s.render.use_border = True; s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_y, s.render.border_max_x, s.render.border_min_y = crop[0], 1 - crop[1], crop[2], 1 - crop[3]
    g = unfilm(GROUND[name]); return NS(name=name, s=s, w=w, h=h, size=size, at=Vector(at), ground=g, tall=h > w, crop=crop)

def night(w, h, spp, size=3.0, at=(0, 0, 0), key=1.0, pool=1.0, back=1.0, warm=1.0, boxes=1.0, fill=1.0, look="AgX - Medium High Contrast", exposure=0.0, surface=True, crop=None):
    """Near-black satin; a large low lavender light from the upper left; a small warm one from the lower right. size: how large the subject is, in your units."""
    st = _stage("night", w, h, spp, size, at, look, exposure, crop); STUDIO.update(key=LAVENDER, paint=.62, lit=None); S.world("dusk", gain=.085 * fill, floor=.012, camera_color=st.ground)
    if surface:
        q = 3.0 / size; m = Hand("night satin", color=(.0085, .0085, .0115), spec=.40); sm = m.smudge(.55 * q)
        m.set(rough=m.range(sm, 0, 1, .47, .50), normal=m.bump(m.noise(240 * q, 3, .6), .0016 / q, .30)); _rim(m, st.ground, None if st.tall else (.02, .34), None if st.tall else (.0, .13), (.02, .24) if st.tall else None)
        st.floor = _block(size, m.m)
    lamp(st, "key", -118, 28, 2.4, 2.3, 1.5, LAVENDER, 2.0 * key); lamp(st, "warm", 84, 11, 1.8, .42, .9, PEACH, .34 * warm); lamp(st, "back", 160, 15, 2.6, 2.4, .5, INDIGO, .7 * back)
    box(st, "panel", 180, 34, 2.6, 3.0, 2.2, LAVENDER, 1.25 * boxes, hard="left", falloff=.95)
    if surface:
        d = bpy.data.lights.new("pool", "SPOT"); d.color = S.rgb(LAVENDER); d.spot_size = rad(30); d.spot_blend = 1.0; d.shadow_soft_size = .34 * size; o = bpy.data.objects.new("pool", d); bpy.context.collection.objects.link(o); z = 2.4 * size; o.location = st.at + _dir(-118, 28) * z; S.look_at(o, st.at + Vector((.18, -.05, 0)) * size); d.energy = 2.2 * pool * 4 * math.pi ** 2 * z * z; st.pool = _spare(st, o, "only")
        lamp(st, "haze", 172, 9, 2.8, 2.6, .5, (150, 150, 240), .07 * pool, floor="only"); lamp(st, "glow", 62, 9, 1.9, 1.0, .35, PEACH, .10 * warm, floor="only")
    return st

def morning(w, h, spp, size=3.0, at=(0, 0, 0), sun=1.0, sun_el=22, sun_az=-126, soft=3.0, shade=.16, warm=1.0, boxes=1.0, blush=1.0, look="AgX - Medium High Contrast", exposure=0.0, surface=True, crop=None, cool=1.0, low=.12):
    """Porcelain in a low sun from the upper left: long, soft indigo shadows; the far right warms to peach. shade: how bright a shadow stays, against the lit floor; cool: how indigo it is; low: over which part of the height the lower edge fades to the ground."""
    st = _stage("morning", w, h, spp, size, at, look, exposure, crop); g = np.array(st.ground); STUDIO.update(key=(255, 250, 244), paint=.85, lit=g / .78); W = bpy.data.worlds.new("w"); st.s.world = W; W.use_nodes = True; n = W.node_tree.nodes; l = W.node_tree.links; n.clear()
    out = n.new("ShaderNodeOutputWorld"); bg = n.new("ShaderNodeBackground"); env = n.new("ShaderNodeTexEnvironment"); env.image = _morning_sky(); gain = n.new("ShaderNodeVectorMath"); gain.operation = "MULTIPLY"; l.new(gain.outputs[0], bg.inputs[0]); l.new(bg.outputs[0], out.inputs[0]); W.cycles_visibility.camera = False
    room = n.new("ShaderNodeTexEnvironment"); room.image = _morning_room(); lp = n.new("ShaderNodeLightPath"); pick = n.new("ShaderNodeMix"); pick.data_type = "RGBA"; see = n.new("ShaderNodeMath"); see.operation = "MULTIPLY"; see.inputs[1].default_value = min(1, boxes); l.new(lp.outputs["Is Glossy Ray"], see.inputs[0]); l.new(see.outputs[0], pick.inputs[0]); l.new(env.outputs[0], pick.inputs[6]); l.new(room.outputs[0], pick.inputs[7]); l.new(pick.outputs[2], gain.inputs[0])
    alb = .78; m = Hand("morning porcelain", color=(alb,) * 3, rough=.5, spec=.25); st.floor = _block(size, m.m)
    d = bpy.data.lights.new("sun", "SUN"); d.angle = rad(soft); o = bpy.data.objects.new("sun", d); bpy.context.collection.objects.link(o); o.location = st.at + _dir(sun_az, sun_el) * 10 * size; S.look_at(o, st.at); st.sun = o
    def level(want, set):   # both lights are metered on the bare floor, so that the lit floor is the page's ground by itself
        set(np.ones(3)); v = np.array(want) / np.maximum(meter(st), 1e-6); set(v); return v
    def sky(v): gain.inputs[1].default_value = v
    def key(v): d.color = tuple(v / v.max()); d.energy = v.max()
    tint = np.array((.86, .88, 1.22)) ** cool; d.energy = 0; level(g * shade * tint, sky); u = np.array(gain.inputs[1].default_value); gain.inputs[1].default_value = (0, 0, 0); level(g * (1 - shade * tint) * sun, key); gain.inputs[1].default_value = u
    x = m.node("SeparateXYZ", Vector=m.at(space="Window")); m.set(color=m.mix(m.math("MULTIPLY", m.range(x, .56, 1.04, 0, 1), blush), (alb,) * 3, (alb, alb * .80, alb * .69)))
    _rim(m, st.ground, None if st.tall else (.02, .34), None if st.tall else (.0, low), (.02, .24) if st.tall else None)
    lamp(st, "warm", 82, 14, 2.0, .9, .9, PEACH, .55 * warm)
    if not surface: bpy.data.objects.remove(st.floor); st.floor = None
    return st
def _morning_room(w=1024, h=512):
    """What metal and glaze see in the morning: a tall window on the left, a white card behind that fades to the right, black flags between them. Seen in reflections only."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); th = 2 * math.pi * (.5 - (x + .5) / w); az = np.degrees(np.arctan2(np.cos(th), -np.sin(th))); az = np.where(az < -100, az + 360, az); el = 90 - (y + .5) / h * 180     # az here: -100 to 260, left is 234 to 270 = -126 to -90
    step = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); band = lambda v, a, b, sa, sb: step(v, a - sa, a + sa) * (1 - step(v, b - sb, b + sb)); lav, white, peach = (np.array(S.rgb(c)) for c in ((190, 188, 240), (244, 242, 255), PEACH))
    a = (.34 - .22 * step(el, 5, 75))[..., None] * lav; card = band(az, 138, 206, 26, 1.2) * step(el, 12, 16) * (1 - .94 * step(el, 22, 50)); win = band(az, 226, 258, 1.2, 1.2) * band(el, 6, 58, 1.5, 1.5) + band(az, -100, -78, .1, 4) * band(el, 6, 58, 1.5, 1.5); rim = band(az, 66, 96, 5, 1.5) * band(el, 4, 34, 2, 4)
    a = a * (1 - .8 * band(az, 206, 226, 1.2, 1.2) * band(el, -5, 80, 4, 8))[..., None] + card[..., None] * white * 4.2 + win[..., None] * white * 6.0 + rim[..., None] * peach * 1.6; a = np.where((el < 0)[..., None], np.array(S.rgb((236, 230, 238))) * 2.5, a)
    img = bpy.data.images.new("room", w, h, float_buffer=True, is_data=True); px = np.ones((h, w, 4), np.float32); px[..., :3] = a[::-1]; img.pixels.foreach_set(px.ravel()); img.update(); return img
def _morning_sky(w=512, h=256):
    """Lavender at the horizon, indigo overhead; below it the bounce of a white room."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); t = np.clip((90 - (y + .5) / h * 180) / 90, 0, 1)[..., None]; a = np.array(S.rgb((214, 212, 248))) * (1 - t) + np.array(S.rgb((150, 154, 236))) * t; a = np.where((y > h / 2)[..., None], np.array(S.rgb((236, 230, 238))), a)
    img = bpy.data.images.new("sky", w, h, float_buffer=True, is_data=True); px = np.ones((h, w, 4), np.float32); px[..., :3] = a[::-1]; img.pixels.foreach_set(px.ravel()); img.update(); return img

# ---- The lens --------------------------------------------------------------------
def cam(kind, target, height, az=0, el=28, lens=85, at=None, focus=None, blur=10, roll=0):
    """height: how many units fit into the height of the picture at the target. at: where in the picture the target lies (x, y from the top left, 0 to 1); the lens shifts, the camera does not turn, so the empty side stays quiet.
    az: 0 in front, positive walks to the right. focus: the point that is sharp; blur: how many pixels wide (at 2000 px) a dot becomes one unit behind it."""
    s = bpy.context.scene; W, H = s.render.resolution_x, s.render.resolution_y; m = max(W, H); at = at or ((.69, .52) if kind == "wide" else (.52, .60)); t = Vector(target)
    dist = height * lens / 36 * m / H; o = S.camera(t + _dir(az, el) * dist, t, lens=lens); c = o.data; c.clip_start = dist * .01; c.clip_end = dist * 400
    if roll: o.rotation_euler = (o.rotation_euler.to_matrix() @ Matrix.Rotation(rad(roll), 3, "Z")).to_euler()
    c.shift_x = (.5 - at[0]) * W / m; c.shift_y = (at[1] - .5) * H / m; bpy.context.view_layer.update()
    if blur:
        v = o.matrix_world.to_quaternion() @ Vector((0, 0, -1)); D = (Vector(focus or target) - o.location).dot(v); ppu = (2000 if W > H else 1000) / W * H / height; R = blur / ppu * (D + 1) / 2; c.dof.use_dof = True; c.dof.focus_distance = D; c.dof.aperture_fstop = lens * 1e-3 / (2 * R); c.dof.aperture_blades = 0
    return o
def where(p):
    """Where a point falls in the picture: percent from the left, percent from the top."""
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update(); s = bpy.context.scene; q = wc(s, s.camera, Vector(p)); return round(q.x * 100, 1), round(100 - q.y * 100, 1)

# ---- Geometry ----------------------------------------------------------------------
def mesh(v, f, mat=None, name="m", smooth=True, sharp=32):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.update(); o = dress(S._link(me, name, mat), bool(smooth), sharp)
    if smooth == "flat": o["flat"] = True
    return o
def dress(o, smooth=True, sharp=32):
    me = o.data; me.polygons.foreach_set("use_smooth", np.full(len(me.polygons), smooth));
    if smooth and sharp: me.set_sharp_from_angle(angle=rad(sharp))
    return o
def paint(o, mat, where):
    """A second finish on part of an object. where(centers, normals) -> True for the faces that get it."""
    me = o.data; n = len(me.polygons); c = np.empty(n * 3, np.float32); me.polygons.foreach_get("center", c); q = np.empty(n * 3, np.float32); me.polygons.foreach_get("normal", q); m = np.empty(n, np.int32); me.polygons.foreach_get("material_index", m); me.materials.append(mat); m[where(c.reshape(-1, 3), q.reshape(-1, 3))] = len(me.materials) - 1; me.polygons.foreach_set("material_index", m); me.update(); return o
def rounded(profile, r, seg=5):
    """A profile's corners become small arcs. profile: (x, y) or (x, y, its own radius). Returns [(p0, p1, n0, n1)], with exact normals (left of the way)."""
    P = [np.array(p[:2], float) for p in profile]; out = []; prev = P[0]; n_of = lambda d: np.array((-d[1], d[0])) / (np.hypot(*d) or 1)
    for i in range(1, len(P)):
        a, b = P[i - 1], P[i]
        if i == len(P) - 1: out.append((prev, b, n_of(b - a), n_of(b - a))); break
        c = P[i + 1]; u, v = (a - b) / np.hypot(*(a - b)), (c - b) / np.hypot(*(c - b)); th = math.acos(float(np.clip(u @ v, -1, 1))); q = profile[i][2] if len(profile[i]) > 2 else r
        t = min(q / math.tan(th / 2) if th > 1e-3 else 0, .48 * np.hypot(*(a - b)), .48 * np.hypot(*(c - b))); q = t * math.tan(th / 2); s, e = b + u * t, b + v * t; out.append((prev, s, n_of(b - a), n_of(b - a))); n0, n1 = n_of(b - a), n_of(c - b)
        if q < 1e-7 or math.pi - th < .02: prev = b; out[-1] = (out[-1][0], b, n0, n0); continue
        mid = (u + v) / np.hypot(*(u + v)); cen = b + mid * (q / math.sin(th / 2)); sg = 1 if (s - cen) @ n0 > 0 else -1; last = s
        for k in range(1, seg + 1):
            w = k / seg; ang = math.pi - th; n = (math.sin((1 - w) * ang) * n0 + math.sin(w * ang) * n1) / math.sin(ang); p = cen + sg * n * q; m0 = (math.sin((1 - (k - 1) / seg) * ang) * n0 + math.sin((k - 1) / seg * ang) * n1) / math.sin(ang); out.append((last, p, m0, n)); last = p
        prev = e
    return out
PROFILES, CUTS, RAW = {}, {}, {}
def lathe(profile, mat=None, bevel=.01, seg=256, closed=False, stretch=0.0, name="lathe"):
    """Turns a profile of (radius, height[, corner radius]) around z. Walk it from the bottom of the axis outwards and up to the top of the axis (or closed=True for a ring, same direction): the outside is on the right hand.
    stretch: pulls the two halves apart along x, which makes a pill, a slot or an oval ring of the same profile."""
    prof = [tuple(p) for p in profile]
    if closed:   # start in the middle of an edge, so that every corner is rounded
        a, b = prof[0], prof[1]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); prof = [m] + prof[1:] + [prof[0], m]
    segs = [(p0, p1, -n0, -n1) for p0, p1, n0, n1 in rounded(prof, bevel) if np.hypot(*(p1 - p0)) > 1e-9]; V, F, idx = [], [], {}
    if stretch:   # two half turns and, between them, straight sides in short pieces
        t = np.linspace(-math.pi / 2, math.pi / 2, seg // 2 + 1); m = np.linspace(stretch / 2, -stretch / 2, max(6, seg // 6) + 1)[1:-1]; th = np.concatenate([t, np.full(len(m), math.pi / 2), t + math.pi, np.full(len(m), 1.5 * math.pi)]); ox = np.concatenate([np.full(len(t), stretch / 2), m, np.full(len(t), -stretch / 2), m[::-1]])
    else: th = np.arange(seg) / seg * 2 * math.pi; ox = np.zeros(seg)
    N = len(th); c, s = np.cos(th), np.sin(th)
    def row(p):
        k = (round(float(p[0]), 7), round(float(p[1]), 7))
        if k not in idx:
            b = len(V)
            if p[0] < 1e-7:
                if stretch: u, inv = np.unique(np.round(ox, 6), return_inverse=True); V.extend((float(x), 0, p[1]) for x in u); idx[k] = [b + int(i) for i in inv]
                else: V.append((0, 0, p[1])); idx[k] = [b] * N
            else: V.extend(zip(p[0] * c + ox, p[0] * s, [p[1]] * N)); idx[k] = list(range(b, b + N))
        return idx[k]
    for p0, p1, _, _ in segs:
        a, b = row(p0), row(p1)
        for i in range(N):
            j = (i + 1) % N; q = [a[i], a[j], b[j], b[i]]; q = [x for n, x in enumerate(q) if x not in q[:n]]
            if len(q) > 2: F.append(q)
    o = mesh(V, F, mat, name, sharp=0); PROFILES[o.name] = (segs, stretch); return renormal(o)
def renormal(o):
    """Exact normals for turned work, also after cuts: a flat face stays perfectly flat in the reflection."""
    cuts = CUTS.get(o.name, [])
    if o.name not in PROFILES and not (cuts and o.get("flat")): return dress(o)
    me = o.data; n = len(me.loops); vi = np.empty(n, np.int32); me.loops.foreach_get("vertex_index", vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)[vi].astype(float)
    pn = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get("normal", pn); tot = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get("loop_total", tot); fn = np.repeat(pn.reshape(-1, 3), tot, 0).astype(float); best = np.full(n, 1e9); res = fn.copy()
    if o.name in PROFILES: _exact(co, fn, *PROFILES[o.name], best, res)
    for segs, D, M in (cuts if o.get("flat") else []):   # seen from inside the tool: everything the other way round
        q, t = np.array(M.to_3x3()), np.array(M.translation); r2 = np.zeros_like(res); b2 = best.copy(); _exact((co - t) @ q, -fn @ q, segs, D, b2, r2); w = b2 < best; res[w] = -(r2 @ q.T)[w]; best = b2
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.normals_split_custom_set([tuple(x) for x in res]); me.update(); return o
def _exact(co, fn, segs, D, best, res):
    x = np.sign(co[:, 0]) * np.maximum(np.abs(co[:, 0]) - D / 2, 0) if D else co[:, 0]; r = np.hypot(x, co[:, 1]); q = np.stack([r, co[:, 2]], 1); e = np.stack([x, co[:, 1]], 1) / np.maximum(r, 1e-9)[:, None]; e[r < 1e-6] = 0; fr = np.where(r < 1e-6, 0, (fn[:, :2] * e).sum(1))
    for p0, p1, n0, n1 in segs:
        d = p1 - p0; L = d @ d; t = np.clip(((q - p0) @ d) / L, 0, 1); dist = np.hypot(*(q - (p0 + t[:, None] * d)).T); m = n0 * (1 - t)[:, None] + n1 * t[:, None]; m /= np.linalg.norm(m, axis=1)[:, None]; mid = (n0 + n1) / np.linalg.norm(n0 + n1)
        ang = 1 - np.where(r < 1e-6, np.abs(fn[:, 2] * mid[1]) + 1 - abs(mid[1]), fr * mid[0] + fn[:, 2] * mid[1]); cost = dist * 40 + ang; ok = (dist < 2e-4 + 1e-3 * abs(p0[0])) & (ang < .012) & (cost < best); best[ok] = cost[ok]
        v = np.stack([m[:, 0] * e[:, 0], m[:, 0] * e[:, 1], m[:, 1]], 1); v[r < 1e-6] = (0, 0, 1 if mid[1] > 0 else -1); res[ok] = v[ok]
def tube(pts, r, mat=None, name="tube", closed=False, res=8, smooth=True):
    """A round wire, cable, cord or pipe through the points, ends rounded off by the bevel."""
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True; k = c.splines.new("NURBS" if smooth else "POLY"); k.points.add(len(pts) - 1)
    for p, q in zip(k.points, pts): p.co = (*q, 1)
    k.use_cyclic_u = closed; k.use_endpoint_u = True; k.order_u = 4; k.resolution_u = 12; o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    if mat: c.materials.append(mat)
    return o
def join(objs, name=None):
    """Several meshes into the first one."""
    bpy.context.view_layer.update(); a = objs[0]; bm = bmesh.new(); up = max(o.get("rise", 0) for o in objs)
    for o in objs:
        me = o.data.copy(); _ids(me); me.transform(a.matrix_world.inverted() @ o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
    bm.to_mesh(a.data); bm.free()
    if up: a["rise"] = up      # letters among them: see _proud
    for o in objs[1:]: bpy.data.objects.remove(o)
    return a
def bend(o, f):
    """Moves every point: f takes and returns an (n, 3) array. Text around a ring, a card with a bow, a label on a bottle."""
    me = o.data; a = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", a); me.vertices.foreach_set("co", np.asarray(f(a.reshape(-1, 3).astype(float)), np.float32).ravel()); me.update(); return o
def shift(o, x=0.0, y=0.0, z=0.0, turn=0.0):
    """Moves the geometry itself (not the object), turned about z first: to bring letters or a tool to the face they are cut into."""
    o.data.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(rad(turn), 4, "Z")); return o
def on_ring(o, radius, angle, z=0.0, slope=0.0):
    """Lays flat work around the z axis: its x runs along the ring (clockwise, read from outside in), its y points outwards, its foot on the radius. angle: degrees, 0 at +x, 90 at +y."""
    def f(a):
        r = radius + a[:, 1] * math.cos(slope) + a[:, 2] * math.sin(slope); t = rad(angle) - a[:, 0] / radius; return np.stack([r * np.cos(t), r * np.sin(t), z + a[:, 2] * math.cos(slope) - a[:, 1] * math.sin(slope)], 1)
    return bend(o, f)

def sheet(w, h, mat=None, thick=.004, r=0.0, wave=.010, lift=None, bow=0.0, edge=None, seed=1, n=90, name="sheet"):
    """A sheet or a card lying on z = 0, face up, UV filling it. wave: how uneven it lies; lift: corners picked up once, as {"tr": .06, "bl": .03}; bow: a card's own curve along x; r: rounded corners.
    A thick card (thick above .01) gets soft edges; edge: the material of its core."""
    k = max(w, h); X = np.linspace(-w / 2, w / 2, max(8, int(n * w / k))); Y = np.linspace(-h / 2, h / 2, max(8, int(n * h / k)))
    if r:   # grid lines where the corners begin, then the corner squares become quarter discs
        t = np.sin(np.linspace(0, math.pi / 2, 7)) * r; X = np.unique(np.round(np.concatenate([X[np.abs(X) < w / 2 - r], w / 2 - r + t, r - w / 2 - t]), 7)); Y = np.unique(np.round(np.concatenate([Y[np.abs(Y) < h / 2 - r], h / 2 - r + t, r - h / 2 - t]), 7))
    x, y = np.meshgrid(X, Y); ny, nx = x.shape
    if r:
        a, b = (np.abs(x) - w / 2 + r) / r, (np.abs(y) - h / 2 + r) / r; c = (a > 0) & (b > 0); a, b = np.clip(a, 0, 1), np.clip(b, 0, 1)
        x = np.where(c, np.sign(x) * (w / 2 - r + r * a * np.sqrt(1 - b * b / 2)), x); y = np.where(c, np.sign(y) * (h / 2 - r + r * b * np.sqrt(1 - a * a / 2)), y)
    uv = np.stack([x / w + .5, y / h + .5], -1); g = np.random.default_rng(seed); z = np.zeros_like(x)
    for _ in range(6): q, d, e = g.uniform(1.2, 3.2) / k * 2, g.uniform(0, math.tau), g.uniform(0, math.tau); z += np.sin((x * math.cos(d) + y * math.sin(d)) * q + e) / 6
    z = (z - z.min()) * wave / max(np.ptp(z), 1e-6) + bow * (1 - (2 * x / w) ** 2)
    for c, up in (lift or {}).items():
        sx, sy = (1 if "r" in c else -1), (1 if "t" in c else -1); d = ((w / 2 - sx * x) / w + (h / 2 - sy * y) / h) / .62; z += up * np.clip(1 - d, 0, 1) ** 2.2
    z += thick - z.min(); i = np.arange((ny - 1) * nx).reshape(ny - 1, nx)[:, :-1].ravel(); q = np.stack([i, i + 1, i + nx + 1, i + nx], 1); me = bpy.data.meshes.new(name); me.from_pydata(np.stack([x, y, z], -1).reshape(-1, 3).tolist(), [], q.tolist()); me.uv_layers.new(name="UV").data.foreach_set("uv", uv.reshape(-1, 2)[q.ravel()].astype(np.float32).ravel()); me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
    o = S._link(me, name, mat); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = thick; m.offset = -1
    if edge: me.materials.append(edge); m.material_offset_rim = 1
    if thick > .01: b = o.modifiers.new("b", "BEVEL"); b.width = thick * .22; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = rad(50); o.modifiers.new("n", "WEIGHTED_NORMAL").keep_sharp = False
    return o
def screw(r=.06, mat=None, slot="slot", turn=20, dome=.35, loc=(0, 0, 0)):
    """A screw head lying on its own z = 0. slot: slot, cross or hex."""
    o = lathe([(0, -r * .5), (r * .97, -r * .5), (r, 0), (r * .86, r * dome * .55), (r * .5, r * dome * .92), (0, r * dome)], mat, bevel=r * .08, seg=72, name="screw"); up = r * dome
    if slot == "hex": k = [mesh([(r * .46 * math.cos(rad(60 * i)), r * .46 * math.sin(rad(60 * i)), z) for z in (-r * .25, r) for i in range(6)], [tuple(range(5, -1, -1)), tuple(range(6, 12))] + [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)])]
    else: k = [mesh([(sx * r * l, sy * r * .10, z) for z in (up - r * .42, r) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]) for l in ((1.2,) if slot == "slot" else (.62,))]
    if slot == "cross": c = k[0].copy(); c.data = k[0].data.copy(); bpy.context.collection.objects.link(c); c.data.transform(Matrix.Rotation(math.pi / 2, 4, "Z")); k.append(c)
    for t in k:
        t.data.materials.append(mat) if mat else None
    o = cut(o, k); o.matrix_world = Matrix.Translation(Vector(loc)) @ Matrix.Rotation(rad(turn), 4, "Z"); return o
def spring(a, b, r=.08, wire=.012, turns=9, mat=None):
    a, b = Vector(a), Vector(b); n = (b - a); q = n.to_track_quat("Z", "Y"); N = turns * 16; return tube([a + n * (i / N) + q @ Vector((r * math.cos(i / 16 * math.tau), r * math.sin(i / 16 * math.tau), 0)) for i in range(N + 1)], wire, mat, "spring", res=5)
def chain(pts, r=.03, mat=None, gap=1.28):
    """A ball chain on a smooth curve through the points: one ball, copied, and the short links between."""
    P = np.array([tuple(p) for p in pts], float); E = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); u = np.linspace(0, 1, 60, endpoint=False)[:, None]
    Q = np.concatenate([.5 * (2 * E[i] + (E[i + 1] - E[i - 1]) * u + (2 * E[i - 1] - 5 * E[i] + 4 * E[i + 1] - E[i + 2]) * u ** 2 + (3 * E[i] - E[i - 1] - 3 * E[i + 1] + E[i + 2]) * u ** 3) for i in range(1, len(P))] + [P[-1:]])
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); at = lambda s: np.stack([np.interp(s, d, Q[:, i]) for i in range(3)], 1); n = max(1, int(d[-1] / (2 * r * gap))); s = np.linspace(0, d[-1], n + 1); c = tube(at(np.linspace(0, d[-1], n * 4 + 1)), r * .28, mat, "links", res=3, smooth=False)
    me = bpy.data.meshes.new("ball"); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r); bm.to_mesh(me); bm.free(); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.materials.append(mat) if mat else None
    for v in at(s): o = bpy.data.objects.new("ball", me); bpy.context.collection.objects.link(o); o.location = v
    return c

# ---- Words -----------------------------------------------------------------------------
_METRICS, _GLYPHS, _FACES, _IDS = {}, {}, {}, [1]
def _glyph(font, ch, depth, chamfer):
    k = (font, ch, round(depth, 5), round(chamfer, 5))
    if k in _GLYPHS: return _GLYPHS[k]
    if font not in _FACES:
        f = bpy.data.fonts.load(FONTS + font + ".ttf"); c = bpy.data.curves.new("cal", "FONT"); c.font = f; c.body = "H"; o = bpy.data.objects.new("cal", c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); _FACES[font] = (f, _METRICS[font]["cap"] / o.dimensions.y); bpy.data.objects.remove(o)
    f, em = _FACES[font]; c = bpy.data.curves.new("g", "FONT"); c.font = f; c.body = ch; c.size = em; c.resolution_u = 10; c.extrude = depth / 2; c.bevel_depth = chamfer; c.bevel_resolution = 0; c.fill_mode = "BOTH"; o = bpy.data.objects.new("g", c); bpy.context.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.verts.index_update(); V, F = np.array([v.co[:] for v in bm.verts], float).reshape(-1, 3), [[v.index for v in p.verts] for p in bm.faces]
    _GLYPHS[k] = (V, F, _narrow(V, F, depth / 2) if chamfer else None); bm.free(); bpy.data.meshes.remove(me); bpy.data.objects.remove(o); return _GLYPHS[k]
def _wide(V, F, half):
    """The widest outline of chamfered letters: (its corners' numbers above and below, which corner of the cap each belongs to, its sides)."""
    top, low = np.abs(V[:, 2] - half) < half * .02 + 1e-6, np.abs(V[:, 2] + half) < half * .02 + 1e-6; cap, foot = V[:, 2] > half * 1.02 + 1e-6, V[:, 2] < -half * 1.02 - 1e-6; own, twin, side = {}, {}, set()
    for f in F:
        if len(f) != 4: continue
        for x, y in zip(f, f[1:] + f[:1]):
            for i, j in ((x, y), (y, x)):
                if (top[i] and cap[j]) or (low[i] and foot[j]): own[i] = j
                if top[i] and low[j]: twin[i] = j
            if top[x] and top[y]: side.add((min(x, y), max(x, y)))
    return own, twin, np.array(sorted(side), int).reshape(-1, 2)
def _crossing(P, E):
    """Which sides cross another one."""
    A, B = P[E[:, 0]], P[E[:, 1]]; lo, hi = np.minimum(A, B), np.maximum(A, B); hit = np.zeros(len(E), bool); turn = lambda a, b, c: (b[..., 0] - a[..., 0]) * (c[..., 1] - a[..., 1]) - (b[..., 1] - a[..., 1]) * (c[..., 0] - a[..., 0])
    for k in range(0, len(E), 256):
        q = slice(k, k + 256); near = ((lo[q, None] <= hi[None]) & (hi[q, None] >= lo[None])).all(2) & ~(E[q, None, :, None] == E[None, :, None, :]).any((2, 3)); i, j = np.nonzero(near); i += k
        x = (turn(A[i], B[i], A[j]) * turn(A[i], B[i], B[j]) <= 0) & (turn(A[j], B[j], A[i]) * turn(A[j], B[j], B[i]) <= 0); hit[i[x]] = True; hit[j[x]] = True
    return hit
def _narrow(V, F, half, rounds=200, s0=None):
    """Where a bowl meets a stem, or two letters stand close, the outline widened by the chamfer crosses itself. That does not matter for raised letters, but nothing can be cut cleanly with them.
    So for each corner: how much of its chamfer is left (1: all) until the outline is clear, its corner of the cap, and its twin at the other end of the wall."""
    own, twin, E = _wide(V, F, half); S1, O, W2 = np.ones(len(V)), np.full(len(V), -1), np.full(len(V), -1); i = np.array([a for a in twin if a in own and twin[a] in own], int)
    if not len(i) or not len(E): return S1, O, W2
    c, t = np.array([own[a] for a in i]), np.array([twin[a] for a in i]); O[i], O[t], W2[i], W2[t] = c, [own[a] for a in t], t, i
    P, W = V[c, :2].copy(), V[i, :2].copy(); s = np.ones(len(i)) if s0 is None else s0[i].copy(); at = np.full(len(V), -1); at[i] = np.arange(len(i)); X = V[:, :2].copy(); ea, eb = at[E[:, 0]], at[E[:, 1]]; ok = (ea >= 0) & (eb >= 0); ea, eb = ea[ok], eb[ok]
    for n in range(rounds):      # the font's own outline is clean, so this always comes to an end
        X[i] = P + (W - P) * s[:, None]; hit = _crossing(X, E)
        if not hit.any(): break
        k = at[np.unique(E[hit])]; k = k[k >= 0]; s[k] = s[k] * .6 if n < 10 else 0
        np.minimum.at(s, ea, s[eb] * 2 + .15); np.minimum.at(s, eb, s[ea] * 2 + .15)      # no jumps from one corner to the next
    S1[i] = S1[t] = s; return S1, O, W2
def _ids(me, own=None, twin=None):
    """Numbers for corners that no other letter has (0: none), so that they find each other again after bending, turning and joining."""
    A = me.attributes; n = len(me.vertices)
    if own is None:
        if not A.get("clear"): return
        q = [np.empty(n, np.int32) for _ in range(3)]
        for a, k in zip(q, ("clear_id", "clear_own", "clear_twin")): A[k].data.foreach_get("value", a)
        d = _IDS[0] - q[0][q[0] > 0].min(); q = [np.where(a > 0, a + d, 0) for a in q]
    else: q = [np.arange(n) + _IDS[0], np.where(own < 0, 0, own + _IDS[0]), np.where(twin < 0, 0, twin + _IDS[0])]
    _IDS[0] = int(q[0].max()) + 1
    for k, a in zip(("clear_id", "clear_own", "clear_twin"), q): (A.get(k) or A.new(k, "INT", "POINT")).data.foreach_set("value", a.astype(np.int32))
def _clear(t):
    """Makes letters fit for cutting: see _narrow."""
    me = t.data; A = me.attributes; k = A.get("clear")
    if not k: return
    n = len(me.vertices); less = np.empty(n, np.float32); k.data.foreach_get("value", less); q = [np.empty(n, np.int32) for _ in range(3)]
    for a, x in zip(q, ("clear_id", "clear_own", "clear_twin")): A[x].data.foreach_get("value", a)
    num = np.argsort(q[0], kind="stable"); ids = q[0][num]; i = np.flatnonzero((less > 1e-6) & (q[1] > 0) & (q[2] > 0)); known = ids[ids > 0]
    if len(i) and (np.diff(known) > 0).all():
        find = lambda v: num[np.clip(np.searchsorted(ids, v), 0, n - 1)]; o, w = find(q[1][i]), find(q[2][i])
        def f(p):
            up = p[i] - p[w]; up /= np.maximum(np.linalg.norm(up, axis=1), 1e-12)[:, None]; d = p[i] - p[o]; v = (d * up).sum(1)[:, None] * up; r = p.copy(); r[i] = p[o] + v + (d - v) * (1 - less[i])[:, None]; return r
        bend(t, f)
    A.remove(A["clear"])
def words(s, font="inter-500", cap=.2, depth=.02, chamfer=0.0, track=0.0, align="left", mat=None, name="words"):
    """Solid letters with the site's own fonts and their real kerning, lying in XY: baseline on y = 0, from z = -depth to 0. cap: height of a capital. chamfer: slanted walls, for engraving.
    Fonts: inter-400 500 600 700, inter-text-500 600 (for small sizes), mono-400 500 600, news-300 400 500, news-text-400 500, news-italic-400."""
    if not _METRICS: _METRICS.update(json.load(open(FONTS + "metrics.json")))
    M = _METRICS[font]; em = cap / M["cap"]; V, F, C, x, n = [], [], [], 0.0, 0
    for i, ch in enumerate(s):
        if i: x += M["kern"].get(s[i - 1] + ch, 0) + track
        if ch != " ":
            v, f, c = _glyph(font, ch, depth / em, chamfer / em); v = v.copy(); v[:, 0] += x; V.append(v); F += [[a + n for a in p] for p in f]; C.append(c and (c[0], np.where(c[1] < 0, -1, c[1] + n), np.where(c[2] < 0, -1, c[2] + n))); n += len(v)
        x += M["adv"][ch]
    ends = [(v[:, 0].min(), v[:, 0].max()) for v in V]; V = np.concatenate(V)
    if chamfer:
        C = [np.concatenate(c) for c in zip(*C)]; X = V[:, :2].copy(); i = np.flatnonzero(C[1] >= 0); X[i] = V[C[1][i], :2] + (V[i, :2] - V[C[1][i], :2]) * C[0][i][:, None]
        if any(p[1] > q[0] for p, q in zip(ends, ends[1:])) and _crossing(X, _wide(V, F, depth / em / 2)[2]).any(): C = _narrow(V, F, depth / em / 2, 24, C[0])      # letters that touch their neighbors
    V = V * em; w = x * em; V[:, 0] -= {"left": 0, "center": w / 2, "right": w}[align]; V[:, 2] -= depth / 2 + chamfer; o = mesh(V, F, mat, name, sharp=25); o["width"] = w; me = o.data; n = len(me.polygons); c = np.empty(n * 3, np.float32); me.polygons.foreach_get("center", c); q = np.empty(n * 3, np.float32); me.polygons.foreach_get("normal", q)
    me.attributes.new("cap", "INT", "FACE").data.foreach_set("value", ((q.reshape(-1, 3)[:, 2] > .99) & (c.reshape(-1, 3)[:, 2] > -1e-4 * cap)).astype(np.int32)); o["rise"] = cap * .06
    if chamfer and (C[0] < 1).any(): me.attributes.new("clear", "FLOAT", "POINT").data.foreach_set("value", (1 - C[0]).astype(np.float32)); _ids(me, C[1], C[2])
    return o
def _proud(t):
    """Letters lie flush with the face they are cut into; a flush cut leaves a skin. Their upper caps are pushed out of the face first."""
    me = t.data; up = t.get("rise", 0); at = me.attributes.get("cap")
    if not up or not at: return
    n = len(me.polygons); cap = np.empty(n, np.int32); at.data.foreach_get("value", cap); fn = np.empty(n * 3, np.float32); me.polygons.foreach_get("normal", fn); tot = np.empty(n, np.int32); me.polygons.foreach_get("loop_total", tot); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", vi)
    own = np.repeat(cap > 0, tot); d = np.zeros((len(me.vertices), 3)); np.add.at(d, vi[own], np.repeat(fn.reshape(-1, 3), tot, 0)[own]); q = np.linalg.norm(d, axis=1); d = np.where(q[:, None] > 0, d / np.maximum(q, 1e-9)[:, None], 0); bend(t, lambda a: a + d * up); t["rise"] = 0
def _mend(me):
    """The solver joins the rest of a cut face to polygons with hundreds of corners, and gets some of them wrong: a skin lies over letters. So every flat face with such corners is filled anew:
    the outlines of all its pieces are added up, what remains is the true edge (outside and holes); that is triangulated, and a triangle stays where the edge runs around it once."""
    from mathutils.geometry import delaunay_2d_cdt
    n = len(me.polygons); tot, mi = np.empty(n, np.int32), np.empty(n, np.int32); no, ce = np.empty(n * 3, np.float32), np.empty(n * 3, np.float32); me.polygons.foreach_get("loop_total", tot); me.polygons.foreach_get("material_index", mi); me.polygons.foreach_get("normal", no); me.polygons.foreach_get("center", ce); no, ce = no.reshape(-1, 3), ce.reshape(-1, 3); ar = np.empty(n, np.float32); me.polygons.foreach_get("area", ar); start = np.empty(n, np.int32); me.polygons.foreach_get("loop_start", start); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", vi); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    big = np.flatnonzero(tot > 7); done = np.zeros(n, bool); groups = []
    for i in big[np.argsort(-tot[big])]:
        if done[i]: continue
        face = no @ no[i]; g = np.flatnonzero(~done & (mi == mi[i]) & np.minimum.reduceat(np.abs((co - ce[i]) @ no[i])[vi] < 2e-5, start))
        if not len(g): continue      # not flat
        done[g] = True; way = 1 if (ar[g] * face[g]).sum() > 0 else -1; groups.append((g[np.argmax(ar[g] * face[g] * way)], g))      # some pieces come out upside down: they count against the others
    if not groups: return 0
    bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); F = list(bm.faces); count = 0
    for i, g in groups:
        nor = Vector(no[i]); u = nor.orthogonal().normalized(); v = nor.cross(u); net, loop = {}, {}
        for k in g:
            for l in F[k].loops:
                x, y = l.vert, l.link_loop_next.vert; loop.setdefault(x, l)
                if net.get((y, x), 0) > 0: net[y, x] -= 1
                else: net[x, y] = net.get((x, y), 0) + 1
        edge = [e for e, c in net.items() for _ in range(c)]; vs = list({x: 0 for e in edge for x in e}); idx = {x: k for k, x in enumerate(vs)}
        if len(vs) < 3: continue
        c = vs[0].co.copy(); q = np.array([((x.co - c).dot(u), (x.co - c).dot(v)) for x in vs]); size = np.abs(q).max() or 1; q = q / size; E = np.array([(idx[x], idx[y]) for x, y in edge])
        co, _, tri, ov, _, _ = delaunay_2d_cdt([Vector(w) for w in q], [tuple(map(int, e)) for e in E], [], 0, 1e-8, True); P = np.array([tuple(w) for w in co]); T3 = np.array([t for t in tri if len(t) == 3]); mid = P[T3].mean(1); A, B = q[E[:, 0]], q[E[:, 1]]; wind = np.zeros(len(mid), int)
        for k in range(0, len(mid), 512):
            x, y = mid[k:k + 512, :1], mid[k:k + 512, 1:]; side = (B[:, 0] - A[:, 0]) * (y - A[:, 1]) - (x - A[:, 0]) * (B[:, 1] - A[:, 1]); wind[k:k + 512] = ((A[:, 1] <= y) & (B[:, 1] > y) & (side > 0)).sum(1) - ((A[:, 1] > y) & (B[:, 1] <= y) & (side < 0)).sum(1)
        at = [vs[o[0]] if o else bm.verts.new(c + (u * float(w[0]) + v * float(w[1])) * float(size)) for w, o in zip(P, ov)]; old = F[i]; new = []
        for t in T3[wind > 0]:
            w = [at[k] for k in t]
            if len(set(w)) == 3: new.append(w)
        made = set()
        for w in new:
            h = bm.faces.get(w)
            if h:      # it was there before: it stays
                if h.normal.dot(nor) < 0: h.normal_flip()
            else:
                h = bm.faces.new(w, old)
                for l in h.loops:
                    if l.vert in loop: l.copy_from(loop[l.vert])
            made.add(h)
        for k in g:
            if F[k] not in made: bm.faces.remove(F[k])
        count += 1
    bm.to_mesh(me); bm.free(); me.update(); return count
def solid(o):
    """A tube, a spring or a chain as a closed mesh, so that it can cut or be cut."""
    if o.type == "MESH": return o
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    q = bpy.data.objects.new(o.name, me); bpy.context.collection.objects.link(q); q.matrix_world = o.matrix_world.copy(); bpy.data.objects.remove(o); return q
def cut(o, tools, keep=False, solver="MANIFOLD"):
    """Cuts solids out of an object; the cut faces take the tool's material. Both must be closed: lathe, words, bars, tube, S.rounded_slab, the floor; not sheet(). A turned tool (lathe) in the floor, or in a flat-faced thing with o["flat"] = True, leaves perfectly smooth walls; move such a tool by its matrix, not by its mesh."""
    w = o.modifiers.get("weighted"); raw = RAW.pop(o.name, None)
    if w: o.modifiers.remove(w)
    if raw:   # cut before, and mended for the eye: go on from the closed solid
        a, b = np.empty(len(o.data.vertices) * 3, np.float32), np.empty(len(raw.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", a); raw.vertices.foreach_get("co", b)
        if len(a) >= len(b) and np.abs(a[:len(b)] - b).max() < 1e-6: o.data = raw
    for t in (tools if isinstance(tools, (list, tuple)) else [tools]):
        t = solid(t); _clear(t); _proud(t); before = len(o.data.polygons); bpy.context.view_layer.update()
        if t.name in PROFILES: CUTS.setdefault(o.name, []).append((*PROFILES[t.name], (o.matrix_world.inverted() @ t.matrix_world).copy()))
        m = o.modifiers.new("cut", "BOOLEAN"); m.operation = "DIFFERENCE"; m.solver = solver; m.material_mode = "TRANSFER"; m.object = t; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); old = o.data; o.data = me; bpy.data.meshes.remove(old)      # the plate's own bevel is in the mesh now: a second time it would melt the letters' edges
        if len(me.polygons) == before: print("  cut: %s left no mark on %s (is one of them open, or do they not touch?)" % (t.name, o.name))
        if not keep: bpy.data.objects.remove(t)
    raw = o.data.copy()
    if _mend(o.data): RAW[o.name] = raw
    if o.name in PROFILES or (o.get("flat") and CUTS.get(o.name)): return renormal(o)
    k = o.data.attributes.get("custom_normal")
    if k: o.data.attributes.remove(k)      # normals from before the cut would bend the letters' floors
    dress(o); m = o.modifiers.new("weighted", "WEIGHTED_NORMAL"); m.keep_sharp = True; m.weight = 100; return o   # large flat faces stay flat
def engrave(o, tool, depth):
    """Presses words() or bars() made with a chamfer into the face they lie on: their widest outline comes to lie on z = 0."""
    return cut(o, tool)
def bars(items, depth, slope=.5, mat=None, name="bars"):
    """Many small grooves as one tool. items: (matrix, width, length): each lies in XY of its matrix, centered in x, from y = 0 to length; the floor is narrower by slope."""
    V, F = [], []
    for M, w, l in items:
        n = len(V); e = depth * slope; up = depth * .5
        for z, g in ((up, -e * .5), (-depth, e)):
            for x, y in ((-w / 2 + g, g), (w / 2 - g, g), (w / 2 - g, l - g), (-w / 2 + g, l - g)): V.append(tuple(M @ Vector((x, y, z))))
        F += [[n, n + 1, n + 2, n + 3], [n + 7, n + 6, n + 5, n + 4]] + [[n + k, n + 4 + k, n + 4 + (k + 1) % 4, n + (k + 1) % 4] for k in range(4)]
    o = mesh(V, F, mat, name); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o

# ---- Finishing ------------------------------------------------------------------------------
def finish(path, st, render=True):
    """Renders, saves, and says whether the picture meets the page: every stretch of the edges against the ground, and how calm the headline's side is."""
    from PIL import Image
    t = time.time(); s = st.s; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGB"; s.render.image_settings.color_depth = "8"
    if render: S.render(path)
    print(f"saved {path}  {time.time() - t:.0f} s")
    if st.crop: return
    a = np.asarray(Image.open(path).convert("RGB")).astype(float); H, W = a.shape[:2]; g = np.array(GROUND[st.name], float); e = max(2, H // 300)
    def say(name, parts):
        o = []
        for p in parts: m = p.reshape(-1, 3).mean(0); d = np.abs(p.reshape(-1, 3) - g).max(1); o.append("%d,%d,%d%s" % (*np.round(m), "" if np.abs(m - g).max() <= 3 and np.percentile(d, 95) <= 4 else " <- not the ground"))
        print(f"  {name:12}", " | ".join(o))
    print("  ground      ", GROUND[st.name]);
    if st.tall: say("top edge", [a[:e, int(W * i / 5):int(W * (i + 1) / 5)] for i in range(5)]); say("top fifth", [a[int(H * i / 25):int(H * (i + 1) / 25)] for i in range(5)])
    else: say("left edge", [a[int(H * i / 5):int(H * (i + 1) / 5), :e] for i in range(5)]); say("lower edge", [a[-e:, int(W * i / 10):int(W * (i + 1) / 10)] for i in range(10)])
    c = a[:int(H / 5)] if st.tall else a[:, :int(W * .38)]; l = c @ np.array((.2126, .7152, .0722)); print("   calm side   %.0f to %.0f, mean %.0f" % (np.percentile(l, 1), np.percentile(l, 99), l.mean()))
def alone(path, st, objs):
    """The same picture with these objects only, on nothing: for a part that moves on the page. Everything else still lights it and is still reflected in it."""
    s = st.s; objs = set(objs); hide = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE") and o not in objs and o.visible_camera]
    for o in hide: o.visible_camera = False
    s.render.film_transparent = True; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.image_settings.color_depth = "8"; S.render(path); s.render.film_transparent = False
    for o in hide: o.visible_camera = True
    print("saved", path)
