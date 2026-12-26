"""Everything one city needs, public domain only: Census TIGER/Line 2025 roads and waters of every county in view,
elevation tiles (USGS 3DEP and others), USGS orthoimagery.  fetch.py <slug>   (runs again without loading twice)"""
import time, urllib.request, concurrent.futures as cf
from city import *
from PIL import Image
B = "https://www2.census.gov/geo/tiger/TIGER2025"; WORKERS = 8
def load(url, f):
    if os.path.exists(f): return True
    for k in range(5):
        try:
            with urllib.request.urlopen(url, timeout=90) as r: b = r.read()
            open(f + ".part", "wb").write(b); os.replace(f + ".part", f); return True
        except Exception as e:
            code = getattr(e, "code", None)
            if code == 404: say("not there", url); return False
            if code in (401, 403, 429) and k >= 1: say("REFUSED", code, url); return False
            time.sleep(2 + 4 * k)
    say("miss", url); return False
def counties(c, far):
    """GEOIDs of the counties that hold any ground the pictures show."""
    b = [far[0], far[1], far[2], far[3]]; cell = .01; im = Image.new("I", (int((b[1] - b[0]) / cell), int((b[3] - b[2]) / cell)), 0); ids = [None]
    from PIL import ImageDraw
    d = ImageDraw.Draw(im)
    for r, g in shapes(D + "/nat/cb_2024_us_county_500k.zip", b):
        ids.append(r["GEOID"])
        for q in g: d.polygon(np.column_stack([(q[:, 0] - b[0]) / cell, (b[3] - q[:, 1]) / cell]).ravel().tolist(), fill=len(ids) - 1, outline=len(ids) - 1)
    a = np.asarray(im); la, lo = [], []
    for k in ("wide", "tall"): x, y, t = seen(camera(c[k], *SIZE[k]), c.get("far_km", 240.), 12); la.append(x[np.isfinite(t)]); lo.append(y[np.isfinite(t)])
    e = daybox(c); gy, gx = np.mgrid[e[2]:e[3]:.01, e[0]:e[1]:.01]; la = np.concatenate(la + [gy.ravel()]); lo = np.concatenate(lo + [gx.ravel()])
    i = np.clip(((lo - b[0]) / cell).astype(int), 0, a.shape[1] - 1); j = np.clip(((b[3] - la) / cell).astype(int), 0, a.shape[0] - 1); n = np.bincount(a[j, i], minlength=len(ids)); return sorted(ids[k] for k in range(1, len(ids)) if n[k] > 0)
def tiles(c, kind, z, box):
    n = 2 ** z; x0, x1, y0, y1 = int(mx(box[0]) * n), int(mx(box[1]) * n), int(my(box[3]) * n), int(my(box[2]) * n); out = f"{c['dir']}/{kind}{z}.npz"
    if os.path.exists(out): return
    d = f"{c['dir']}/tiles"; os.makedirs(d, exist_ok=True); A = np.full(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), 0 if kind == "dem" else -1, np.float32 if kind == "dem" else np.float16); todo = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]; say(kind, z, len(todo), "tiles", A.shape)
    def one(t):
        x, y = t; f = f"{d}/{kind}-{z}-{x}-{y}"; u = f"https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png" if kind == "dem" else f"https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}"
        if not load(u, f): return None
        try: im = Image.open(f).convert("RGB"); a = np.asarray(im).astype(np.float32)
        except Exception as e: say("bad", f, e); return None
        if kind == "dem": return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        if a.min() > 235 or (a.std() < 1.0 and a.mean() > 190): return None  # an empty sheet, not ground
        return ((a / 255) ** 2.2) @ np.array([.30, .59, .11], np.float32)
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        for (x, y), a in zip(todo, ex.map(one, todo)):
            if a is not None: A[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
    np.savez(out, A=A, x0=x0 * 256, y0=y0 * 256); say("saved", out)
def main():
    c = city(sys.argv[1]); near, far = boxes(c); L = counties(c, far); say(c["slug"], "near", np.round(near, 2), "far", np.round(far, 2), len(L), "counties"); json.dump(dict(near=near, far=far, counties=L), open(c["dir"] + "/plan.json", "w")); os.makedirs(c["dir"] + "/tl", exist_ok=True)
    with cf.ThreadPoolExecutor(WORKERS) as ex: ok = list(ex.map(lambda t: load(f"{B}/{t[0]}/tl_2025_{t[1]}_{t[2]}.zip", f"{c['dir']}/tl/{t[1]}_{t[2]}.zip"), [(a, g, b) for g in L for a, b in (("ROADS", "roads"), ("AREAWATER", "areawater"))]))
    say(sum(ok), "of", len(ok), "county files")
    # closest ground (the lower part of the pictures) has the finest texture
    la, lo = [], []
    for k in ("wide", "tall"): x, y, t = seen(camera(c[k], *SIZE[k]), 45., 12); g = np.isfinite(t); la.append(x[g]); lo.append(y[g])
    la, lo = np.concatenate(la), np.concatenate(lo); fine = [lo.min(), lo.max(), la.min(), la.max()] if len(la) else near
    tiles(c, "dem", 10, far); tiles(c, "dem", 12, near); tiles(c, "lum", 10, far); tiles(c, "lum", 12, near); tiles(c, "lum", 13, fine)
    import shutil; shutil.rmtree(c["dir"] + "/tiles", ignore_errors=True); say("done")
if __name__ == "__main__": main()
