"""A plain diagram of a view, from the nation-wide files only (no download per city): urban areas as gray, water as
blue, motorways, the peach road, the towns with their distance in km. For choosing the camera.
layout.py <slug> wide|tall <out.png> [camera ...]   camera: lat,lon,alt,az,pitch,vfov[,sx,sy]; none = the one in the table"""
import pickle
from city import *
from PIL import Image, ImageDraw, ImageFont
def main():
    c = city(sys.argv[1]); kind = sys.argv[2]; out = sys.argv[3]; cams = [list(map(float, a.split(","))) for a in sys.argv[4:]] or [c[kind]]; W, H = SIZE[kind]; w = 800 if kind == "wide" else 480; h = w * H // W
    la0, lo0 = c["center"]; box = [lo0 - 3.4, lo0 + 3.4, la0 - 2.6, la0 + 2.6]; cell = .003; f = f"{c['dir']}/layout.pkl"
    if os.path.exists(f): land, urb, PR = pickle.load(open(f, "rb"))
    else:
        land = np.asarray(paint([g for _, g in shapes(D + "/nat/cb_2024_us_county_500k.zip", box)], box, cell)); urb = np.asarray(paint([g for _, g in shapes(D + "/nat/cb_2020_us_ua20_500k.zip", box)], box, cell))
        PR = [(r["FULLNAME"], g) for r, g in shapes(D + "/nat/tl_2025_us_primaryroads.zip", box)]; pickle.dump((land, urb, PR), open(f, "wb"))
    ft = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11); ims = []
    for v in cams:
        cam = camera(v, w, h); la, lo, t = seen(cam, 9e9, 1); la, lo, t = la[:h, :w], lo[:h, :w], t[:h, :w]; ok = np.isfinite(t); a = np.zeros((h, w, 3), np.uint8); a[:] = (70, 50, 90)
        x = np.where(ok, (lo - box[0]) / cell, 0).astype(int); y = np.where(ok, (box[3] - la) / cell, 0).astype(int); ins = ok & (x >= 0) & (y >= 0) & (x < land.shape[1]) & (y < land.shape[0]); x = np.where(ins, x, 0); y = np.where(ins, y, 0)
        a[ok] = (20, 20, 30); L = land[y, x] > 0; U = urb[y, x] > 0; a[ins & ~L] = (40, 60, 140); a[ins & L] = (28, 28, 36); a[ins & U] = (120, 120, 130); im = Image.fromarray(a); d = ImageDraw.Draw(im)
        for pas in (0, 1):
            for nm, g in PR:
                if isroad(c, nm) != (pas == 1): continue
                for q in g:
                    X, Y, z, ds, vis = cam.project(q[:, 1], q[:, 0]); 
                    for i in np.nonzero(vis[:-1] & vis[1:] & (X[:-1] > -300) & (X[:-1] < w + 300) & (Y[:-1] < h + 300))[0]: d.line((X[i], Y[i], X[i + 1], Y[i + 1]), fill=(255, 160, 110) if pas else (190, 190, 230), width=3 if pas else 1)
        for n, p in c["towns"].items():
            X, Y, z, ds, vis = cam.project(*p, .1)
            if vis and 0 < X < w and 0 < Y < h: d.ellipse((X - 2, Y - 2, X + 2, Y + 2), fill=(255, 255, 0)); d.text((X + 4, Y - 6), f"{n} {ds:.0f}", fill=(255, 255, 0), font=ft)
        d.line((w * .4, 0, w * .4, h), fill=(90, 90, 90)); d.text((5, 5), f"{v} hor {cam.horizon_y() / h:.2f}", fill=(255, 255, 255), font=ft); ims.append(im)
    n = len(ims); cols = 2 if kind == "wide" else 4; cols = min(cols, n); rows = -(-n // cols); sh = Image.new("RGB", (cols * w, rows * h))
    for i, im in enumerate(ims): sh.paste(im, (i % cols * w, i // cols * h))
    sh.save(out)
main()
