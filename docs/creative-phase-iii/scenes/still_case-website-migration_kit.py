"""Small helpers for the three case pictures (loaded with exec): solids from polygons, blocks, soft edges, rods between two points."""
def recalc(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def solid(poly, y0, y1, mat=None, name="part", along="y"):
    n = len(poly); f = (lambda a, z, t: (a, t, z)) if along == "y" else (lambda a, z, t: (t, a, z)); V = [f(a, z, y0) for a, z in poly] + [f(a, z, y1) for a, z in poly]
    return recalc(T.mesh(V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, name, smooth=False))
def block(x0, x1, y0, y1, z0, z1, mat=None, name="block"): return solid([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1, mat, name)
def soft(o, w=.01, seg=3, ang=28):
    o.modifiers.clear(); m = o.modifiers.new("b", "BEVEL"); m.width = w; m.segments = seg; m.limit_method = "ANGLE"; m.angle_limit = math.radians(ang); m.use_clamp_overlap = True; m.harden_normals = True
    me = o.data; me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); o.modifiers.new("w", "WEIGHTED_NORMAL").keep_sharp = False; return o
def boxes(items, mat, name="boxes", bev=.004, seg=2):
    """Many bricks as one mesh. items: lists of 8 corners, lower four then upper four, both counterclockwise."""
    V, F = [], []
    for q in items:
        k = len(V); V += [tuple(v) for v in q]; F += [(k + 3, k + 2, k + 1, k), (k + 4, k + 5, k + 6, k + 7)] + [(k + i, k + (i + 1) % 4, k + 4 + (i + 1) % 4, k + 4 + i) for i in range(4)]
    return soft(recalc(T.mesh(V, F, mat, name, smooth=False)), bev, seg)
def rod(a, b, r0, r1, mat, belly=0, name="rod", seg=40):
    """A turned stick from a (radius r0) to b (radius r1), with a belly in the middle."""
    a, b = Vector(a), Vector(b); L = (b - a).length; n = 12; pr = [(0, 0)] + [(r0 + (r1 - r0) * i / n + belly * math.sin(math.pi * i / n), L * i / n, .003 if i in (0, n) else 0) for i in range(n + 1)] + [(0, L)]
    o = T.lathe(pr, mat, bevel=.002, seg=seg, name=name); o.matrix_world = Matrix.Translation(a) @ (b - a).to_track_quat("Z", "Y").to_matrix().to_4x4(); return o
