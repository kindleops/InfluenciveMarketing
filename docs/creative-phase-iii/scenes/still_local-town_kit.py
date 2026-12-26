"""Plaster model making for local-town and multi-location-street: walls with real openings, slabs, roofs, trees. exec() this file after `from lib import sky as S, still as T`."""
import math, bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
class Geo:
    """Collects flat faces per material; one mesh each at the end. Everything goes through a matrix, so that a house is built once in its own corner."""
    def __init__(g): g.v, g.f, g.M = {}, {}, Matrix.Identity(4)
    def poly(g, pts, faces, mat):
        v = g.v.setdefault(mat, []); f = g.f.setdefault(mat, []); n = len(v); v += [tuple(g.M @ Vector(p)) for p in pts]; f += [tuple(n + i for i in q) for q in faces]
    def quad(g, a, b, c, d, mat): g.poly([a, b, c, d], [(0, 1, 2, 3)], mat)
    def prism(g, P, z0, z1, mat, top=None):
        """P: counterclockwise outline."""
        n = len(P); g.poly([(x, y, z0) for x, y in P] + [(x, y, z1) for x, y in P], [tuple(range(n - 1, -1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + ([] if top else [tuple(range(n, 2 * n))]), mat)
        if top: g.poly([(x, y, z1) for x, y in P], [tuple(range(n))], top)
    def box(g, x0, x1, y0, y1, z0, z1, mat): g.prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, mat)
    def wall(g, a, b, z0, z1, holes, mat, back=None):
        """A facade from a to b (outside on the right hand). holes: (u0, u1, z0, z1, depth, open): a recess, or an opening through a wall of that depth."""
        a, b = Vector((*a, 0)), Vector((*b, 0)); L = (b - a).length; u = (b - a) / L; n = Vector((u.y, -u.x, 0)); at = lambda s, z, d=0: a + u * s - n * d + Vector((0, 0, z))
        U = sorted({0, L, *[round(h[k], 6) for h in holes for k in (0, 1)]}); Z = sorted({z0, z1, *[round(h[k], 6) for h in holes for k in (2, 3)]})
        for i in range(len(U) - 1):
            for k in range(len(Z) - 1):
                m, q = (U[i] + U[i + 1]) / 2, (Z[k] + Z[k + 1]) / 2
                if not any(h[0] < m < h[1] and h[2] < q < h[3] for h in holes): g.quad(at(U[i], Z[k]), at(U[i + 1], Z[k]), at(U[i + 1], Z[k + 1]), at(U[i], Z[k + 1]), mat)
        for u0, u1, w0, w1, d, op in holes:
            p, q = [at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)], [at(u0, w0, d), at(u1, w0, d), at(u1, w1, d), at(u0, w1, d)]
            for i in range(4): k = (i + 1) % 4; g.quad(p[i], p[k], q[k], q[i], mat)
            if not op: g.quad(*q, back or mat)
        return at, n, L
    def on(g, a, b, s0, s1, z0, z1, d0, d1, mat):
        """A bar on a facade: from s0 to s1 along it, d0 to d1 outwards."""
        a, b = Vector((*a, 0)), Vector((*b, 0)); u = (b - a).normalized(); n = Vector((u.y, -u.x, 0)); c = lambda s, d: tuple((a + u * s + n * d)[:2]); g.prism([c(s0, d1), c(s1, d1), c(s1, d0), c(s0, d0)], z0, z1, mat)
    def build(g, name="model"):
        out = []
        for m, v in g.v.items(): out.append(T.mesh(v, g.f[m], m, name, smooth=False))
        return out
def grow(P, d):
    """An outline, d wider all around."""
    n = len(P); o = []
    for i in range(n):
        a, b, c = (np.array(P[k % n], float) for k in (i - 1, i, i + 1)); u, v = (b - a) / np.hypot(*(b - a)), (c - b) / np.hypot(*(c - b)); n0, n1 = np.array((u[1], -u[0])), np.array((v[1], -v[0])); m = n0 + n1; o.append(tuple(b + m * d / (1 + n0 @ n1)))
    return o
def plaster(name="plaster", color=(.62, .61, .63), edge=.004, rough=.82, rim=None, grain=1.0, st=None):
    """Cast plaster, sanded by hand: matt, a few air bubbles, edges a little worn."""
    h = T.Hand(name, spec=.22, rough=rough); pit = h.range(h.node("TexVoronoi", Vector=h.at(), Scale=26), .05, .12, 0, 1); f = h.noise(95, 4, .6); big = h.noise(3.2, 4, .55)
    h.set(color=h.mix(h.range(big, .3, .7, 0, 1), tuple(c * .93 for c in color), tuple(min(1, c * 1.04) for c in color)), normal=h.bump(h.math("ADD", h.math("MULTIPLY", f, .35), h.math("MULTIPLY", pit, .5)), .0022 * grain, .6, h.soft_edge(edge) if edge else None))
    if rim: T._rim(h, st.ground, *rim)
    return h.m
def trees(places, foam, wire, seed=3):
    """Foam balls on steel wire, as model makers cut them: no two alike. places: (x, y, z of the ground, radius, height of the crown)."""
    from mathutils import noise as N
    rng = np.random.default_rng(seed); kinds = []
    for k in range(5):
        me = bpy.data.meshes.new("foam"); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1)
        for v in bm.verts: p = v.co.copy(); v.co = p * (1 + .12 * N.noise(p * 1.4 + Vector((k * 7, 0, 0))) + .05 * N.noise(p * 5 + Vector((0, k * 5, 0))) + .10 * N.noise(p * 17) + .09 * N.noise(p * 34))
        bm.to_mesh(me); bm.free(); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.materials.append(foam); kinds.append(me)
    for x, y, z, r, up in places:
        o = bpy.data.objects.new("tree", kinds[rng.integers(5)]); bpy.context.collection.objects.link(o); o.location = (x, y, z + up); o.scale = Vector((r, r, r * rng.uniform(.95, 1.2))); o.rotation_euler = (rng.uniform(-.3, .3), rng.uniform(-.3, .3), rng.uniform(0, 6.28)); T.tube([(x + rng.uniform(-.006, .006), y, z - .01), (x, y, z + up * .5), (x, y, z + up)], .0045, wire, "trunk", res=3)
