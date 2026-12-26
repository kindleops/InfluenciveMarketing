"""One city's vector and raster ground from the downloaded files.  prep.py <slug>
roads.npz: seg (lon0 lat0 lon1 lat1), cls 1 interstate, 2 other primary, 3 secondary, 4 local, 5 ramp, 6 service, 7 private; hot = the peach road
water{12,10}.npz: share of water per cell on the grids of dem12 and dem10; the elevation is set flat on open water."""
import glob, collections, time
from multiprocessing import Pool
from city import *
from PIL import Image, ImageDraw
import shapefile
CLS = {"S1100": 2, "S1200": 3, "S1400": 4, "S1630": 5, "S1640": 6, "S1740": 7, "S1780": 7, "S1730": 7}
def county(a):
    f, c = a; segs, cls, hot = [], [], []; r = shapefile.Reader(f); fl = [x[0] for x in r.fields[1:]]; iN, iR, iM = fl.index("FULLNAME"), fl.index("RTTYP"), fl.index("MTFCC"); seen_ = {}; keep = c["road"].get("clip"); join = {k.replace(" ", "").upper(): b for k, b in c["road"].get("join", {}).items()}
    for sr in r.iterShapeRecords():
        m = sr.record[iM]; k = CLS.get(m, 9)
        if k == 9: continue
        p = np.asarray(sr.shape.points); nm = sr.record[iN] or ""; h = 1 if k in (2, 3) and isroad(c, nm) else 0
        if h and keep and not (keep[0] <= p[:, 0].mean() <= keep[1] and keep[2] <= p[:, 1].mean() <= keep[3]): h = 0
        q0, q1 = tuple(np.round(p[0], 5)), tuple(np.round(p[-1], 5)); key = (min(q0, q1), max(q0, q1), len(p))
        if key in seen_ and not (h and not seen_[key]): continue
        seen_[key] = h
        if h or (k == 2 and sr.record[iR] == "I"): k = 1
        parts = list(sr.shape.parts) + [len(p)]
        for s, e in zip(parts[:-1], parts[1:]):
            q = p[s:e]
            if len(q) > 1: segs.append(np.hstack([q[:-1], q[1:]]).astype(np.float32)); n = len(q) - 1; cls.append(np.full(n, k, np.uint8)); u = np.full(n, h, np.uint8); b = join.get(nm.replace(" ", "").upper()) if k in (1, 2, 3) else None; hot.append(u if b is None else (u | ((lambda m: (m[:, 0] > b[0]) & (m[:, 0] < b[1]) & (m[:, 1] > b[2]) & (m[:, 1] < b[3]))((q[:-1] + q[1:]) / 2)).astype(np.uint8)))
    if not segs: return None
    S_, C, H = np.vstack(segs), np.concatenate(cls), np.concatenate(hot); mx_, my_ = (S_[:, 0] + S_[:, 2]) / 2, (S_[:, 1] + S_[:, 3]) / 2
    for b in c["road"].get("cut", []): H[(mx_ > b[0]) & (mx_ < b[1]) & (my_ > b[2]) & (my_ < b[3])] = 0  # a spur that is not the road itself
    return S_, C, H
def roads(c):
    t0 = time.time(); fs = sorted(glob.glob(c["dir"] + "/tl/*_roads.zip"))
    with Pool(2) as p: R_ = [x for x in p.imap(county, [(f, c) for f in fs]) if x is not None]
    S_ = np.vstack([x[0] for x in R_]); C = np.concatenate([x[1] for x in R_]); H = np.concatenate([x[2] for x in R_]); np.savez(c["dir"] + "/roads.npz", seg=S_, cls=C, hot=H); say("roads", S_.shape, "peach pieces", int(H.sum()), round(time.time() - t0, 1))
def water(c):
    t0 = time.time(); W = []
    for f in sorted(glob.glob(c["dir"] + "/tl/*_areawater.zip")):
        for r, g in shapes(f):
            if int(r["AWATER"]) >= 12000: W.append((int(r["AWATER"]), r["FULLNAME"], g))
    W.sort(key=lambda w: -w[0]); say([(w[1], round(w[0] / 1e6)) for w in W[:12]]); pl = json.load(open(c["dir"] + "/plan.json")); land = [g for _, g in shapes(D + "/nat/cb_2024_us_county_500k.zip", pl["far"])]
    for z in (12, 10):
        a = np.load(f"{c['dir']}/dem{z}.npz"); H = a["A"]; x0, y0 = float(a["x0"]), float(a["y0"]); o = 1 if z == 12 else 2; n = 256. * 2 ** z * o; hh, ww = H.shape
        def ras(rows):
            im = Image.new("L", (ww * o, hh * o), 0); d = ImageDraw.Draw(im)
            for g in rows:
                for q in g:
                    x = mx(q[:, 0]) * n - x0 * o; y = my(q[:, 1]) * n - y0 * o
                    if x.max() < 0 or y.max() < 0 or x.min() > ww * o or y.min() > hh * o or len(x) < 3: continue
                    s = np.sum(q[:-1, 0] * q[1:, 1] - q[1:, 0] * q[:-1, 1]); d.polygon(np.column_stack([x, y]).ravel().tolist(), fill=255 if s <= 0 else 0)
            a_ = np.asarray(im); return a_ if o == 1 else a_.reshape(hh, o, ww, o).mean((1, 3)).astype(np.uint8)
        w = ras(w[2] for w in W).copy(); dry = ras(land) < 128
        sea = dry & (H <= .5); w[sea] = 255
        from scipy import ndimage as ndi  # specks in the sea that no county knows are noise in the soundings, not islands
        lab, n_ = ndi.label(w < 128); size = np.bincount(lab.ravel(), minlength=n_ + 1); own = np.bincount(lab[~dry], minlength=n_ + 1); bad = (own == 0) & (size * (40075. * .8 / 2 ** z / 256) ** 2 < 4.); bad[0] = False; w[bad[lab]] = 255; del lab
        for la0, lo0, la1, lo1, lev in c.get("levels", []):
            i0, i1 = int(mx(lo0) * 256 * 2 ** z - x0), int(mx(lo1) * 256 * 2 ** z - x0); j0, j1 = int(my(la1) * 256 * 2 ** z - y0), int(my(la0) * 256 * 2 ** z - y0); s = np.s_[max(j0, 0):max(j1, 0), max(i0, 0):max(i1, 0)]; q = w[s]; q[dry[s] & (H[s] < lev + 4)] = 255; h = H[s]; h[(q > 127) & (h < lev + 4)] = lev
        H = np.maximum(H, c.get("floor", 0.)); H = np.where(H > c["dem_max"], 0, H) if "dem_max" in c else H; np.savez(f"{c['dir']}/dem{z}.npz", A=H, x0=a["x0"], y0=a["y0"]); np.savez(f"{c['dir']}/water{z}.npz", A=w, x0=a["x0"], y0=a["y0"]); say("water", z, w.shape, round(float((w > 127).mean()), 3), "height", H.min(), H.max(), round(time.time() - t0, 1))
if __name__ == "__main__":
    c = city(sys.argv[1])
    if sys.argv[2:] != ["roads"]: water(c)  # prep.py <slug> roads: only the roads, from the street files that stay
    roads(c)
