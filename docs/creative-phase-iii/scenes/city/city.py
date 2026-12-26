"""What every step shares: the table of cities, the folders, the projections."""
import os, sys, json, math, zipfile, io, csv
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from cam import Cam, R
S = "/work/ascervon"
SIZE = {"wide": (2400, 1350), "tall": (1100, 1600)}

def city(slug):
    c = json.load(open(D + "/cities.json"))[slug]; c["slug"] = slug; c["dir"] = f"{D}/data/{slug}"; os.makedirs(c["dir"], exist_ok=True); os.makedirs(f"{D}/out/{slug}", exist_ok=True); return c
def camera(v, w, h):
    """v: lat, lon, alt km, azimuth, pitch, vertical field of view[, shift x, shift y (parts of the frame)]"""
    return Cam(*v[:6], w, h, tuple(v[6:8]) if len(v) > 6 else (0., 0.))
def mx(lon): return (np.asarray(lon) + 180) / 360
def my(lat): s = np.sin(np.radians(lat)); return .5 - np.log((1 + s) / (1 - s)) / (4 * math.pi)
def unmy(v): return np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * np.asarray(v)))))

def seen(cam, far=230., step=16):
    """Where the rays of the picture land on a smooth Earth: lat, lon, distance (km), nan for sky."""
    jj, ii = np.mgrid[0:cam.h + 1:step, 0:cam.w + 1:step]; sx = (ii - cam.cx) / cam.k; sy = (cam.cy - jj) / cam.k
    d = cam.f + sx[..., None] * cam.r + sy[..., None] * cam.u; d /= np.linalg.norm(d, axis=-1, keepdims=True)
    b = d @ cam.p; disc = b * b - (cam.p @ cam.p - R * R); t = np.where((disc > 0) & (b < 0), -b - np.sqrt(np.maximum(disc, 0)), np.nan); t = np.where(t > far, np.nan, t)
    q = cam.p + d * t[..., None]; return np.degrees(np.arcsin(q[..., 2] / R)), np.degrees(np.arctan2(q[..., 1], q[..., 0])), t
def boxes(c, far=260.):
    """near: what is drawn finely (the day sheet and the picture up to about 75 km); far: all the camera sees."""
    la, lo, t = [], [], []
    for k in ("wide", "tall"):
        if k in c:
            for v in ([c[k]] if not isinstance(c[k][0], list) else c[k]): a, o, q = seen(camera(v, *SIZE[k]), far, 40); la.append(a.ravel()); lo.append(o.ravel()); t.append(q.ravel())
    la, lo, t = map(np.concatenate, (la, lo, t)); ok = np.isfinite(t); la, lo, t = la[ok], lo[ok], t[ok]; b = daybox(c); p = .03
    n = t < c.get("near_km", 75.); near = [min(lo[n].min(), b[0]) - p, max(lo[n].max(), b[1]) + p, min(la[n].min(), b[2]) - p, max(la[n].max(), b[3]) + p]
    return near, [min(lo.min(), near[0]) - .05, max(lo.max(), near[1]) + .05, min(la.min(), near[2]) - .05, max(la.max(), near[3]) + .05]

def shapes(name, box=None):
    """Records of a zipped shapefile (record as dict, list of rings), those that touch the box."""
    import shapefile
    r = shapefile.Reader(name)
    f = [x[0] for x in r.fields[1:]]
    for i in range(len(r)):
        s = r.shape(i)
        if box is not None and len(s.points) and (s.bbox[2] < box[0] or s.bbox[0] > box[1] or s.bbox[3] < box[2] or s.bbox[1] > box[3]): continue
        if not len(s.points): continue
        p = np.asarray(s.points); k = list(s.parts) + [len(p)]; yield dict(zip(f, r.record(i))), [p[a:b] for a, b in zip(k[:-1], k[1:])]
def paint(rows, box, cell, val=1, img=None):
    """Polygons (with holes) on a plain lon/lat grid."""
    from PIL import Image, ImageDraw
    w, h = int((box[1] - box[0]) / cell), int((box[3] - box[2]) / cell); im = Image.new("L", (w, h), 0) if img is None else img; d = ImageDraw.Draw(im)
    for rings in rows:
        for q in rings:
            a = .5 * np.sum(q[:-1, 0] * q[1:, 1] - q[1:, 0] * q[:-1, 1]); pts = np.column_stack([(q[:, 0] - box[0]) / cell, (box[3] - q[:, 1]) / cell])
            if len(pts) > 2: d.polygon(pts.ravel().tolist(), fill=val if a <= 0 else 0)
    return im
def isroad(c, name):
    n = (name or "").replace(" ", "").upper(); return n in {x.replace(" ", "").upper() for x in c["road"]["names"]}
def daybox(c, W=1600, H=2000):
    """The day sheet is 4:5: the longitudes and the middle latitude of the table hold, the height follows."""
    b = c["day"]; k = W / (mx(b[1]) - mx(b[0])); m = my((b[2] + b[3]) / 2); return [b[0], b[1], float(unmy(m + H / 2 / k)), float(unmy(m - H / 2 / k))]
def say(*a): print(*a, flush=True)
