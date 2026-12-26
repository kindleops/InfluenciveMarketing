"""Where everything stands in the three pictures, for the page's lettering.  places.py <slug>  ->  work/cities/<slug>.json
All x and y are percent of the picture. in: inside the frame with a margin; free: its name can stand beside the dot (side: which) without
touching a name that comes earlier in the table; km: distance from the camera."""
from city import *
def main():
    c = city(sys.argv[1]); f_ = c["dir"] + "/dem10.npz"; have = os.path.exists(f_); n = 256. * 2 ** 10
    if have: A = np.load(f_); H = A["A"]
    else: say("no elevation left: all places at", c.get("level", 0.), "km (table: level)")  # good enough by the sea; prepare.sh again for mountains
    def ground(la, lo):
        if not have: return c.get("level", 0.)
        j, i = int(my(la) * n - A["y0"]), int(mx(lo) * n - A["x0"]); return float(H[j, i]) / 1000 if 0 <= j < H.shape[0] and 0 <= i < H.shape[1] else 0.
    b = daybox(c); r = np.load(c["dir"] + "/roads.npz"); hot = r["seg"][r["hot"] == 1].astype(np.float64); hot = hot[np.arange(0, len(hot))]; hl, ho = (hot[:, 1] + hot[:, 3]) / 2, (hot[:, 0] + hot[:, 2]) / 2; out = dict(slug=c["slug"], name=c["name"], road=c["road"]["label"], source="U.S. Census Bureau TIGER/Line 2025; USGS elevation and orthoimagery"); ww, wh = {"wide": (1440, 810), "tall": (390, 567), "day": (800, 1000)}, 13
    for kind in ("wide", "tall", "day"):
        if kind == "day":
            k = 1 / (mx(b[1]) - mx(b[0])); pr = lambda la, lo: (float((mx(lo) - mx(b[0])) * k), float((my(la) - my(b[3])) * k * .8), None)
            allx, ally = (mx(ho) - mx(b[0])) * k, (my(hl) - my(b[3])) * k * .8; dist = np.zeros(len(ho)); vis = np.ones(len(ho), bool)
        else:
            W, Hh = SIZE[kind]; cam = camera(c[kind], W, Hh)
            def pr(la, lo): x, y, z, d, v = cam.project(la, lo, ground(la, lo)); return (float(x) / W, float(y) / Hh, float(d)) if v else (None, None, float(d))
            X, Y, z, dist, vis = cam.project(hl, ho, .15); allx, ally = X / W, Y / Hh
        w, h = ww[kind]; boxes_, towns = [], []; r_ = 5
        def put(t, x, y, name, size=13, wish=None):
            tw = len(name) * size * .56 + 10; px, py = x * w, y * h; t["free"] = False
            S4 = (("right", (px + r_, py - 9, px + r_ + tw, py + 9)), ("left", (px - r_ - tw, py - 9, px - r_, py + 9)), ("above", (px - tw / 2, py - 26, px + tw / 2, py - r_)), ("below", (px - tw / 2, py + r_, px + tw / 2, py + 26)))
            for side, q in sorted(S4, key=lambda e: e[0] != wish):
                if q[0] < 6 or q[2] > w - 6 or q[1] < 6 or q[3] > h - 6: continue
                if all(q[2] < o[0] or q[0] > o[2] or q[3] < o[1] or q[1] > o[3] for o in boxes_): boxes_.append(q); t["free"] = True; t["side"] = side; return
        for name, p in c["towns"].items():
            x, y, d = pr(*p); t = dict(name=name); 
            if x is not None: t.update(x=round(100 * x, 2), y=round(100 * y, 2)) if -.5 < x < 1.5 and -.5 < y < 1.5 else None
            t["in"] = bool(x is not None and .015 < x < .985 and .015 < y < .985); t["free"] = False
            if d is not None: t["km"] = round(d)
            if t["in"]: boxes_.append((x * w - 5, y * h - 5, x * w + 5, y * h + 5)); put_ = boxes_.pop(); put(t, x, y, name); boxes_.append(put_)
            towns.append(t)
        # the road's label: on a lit, nearly straight stretch, away from the towns, in the near half of its run
        ok = vis & (allx > .06) & (allx < .94) & (ally > .05) & (ally < .93); road = None
        if kind == "wide": ok &= allx > .45
        want = c["road"].get("at", {}).get(kind)
        side = None
        if want: side = want[2] if len(want) > 2 else None; i = int(np.argmin((hl - want[0]) ** 2 + ((ho - want[1]) * .8) ** 2))
        elif ok.any():
            ix = np.nonzero(ok)[0]; ix = ix[:: max(1, len(ix) // 1500)]; T_ = np.array([((q[0] + q[2]) / 2, (q[1] + q[3]) / 2) for q in boxes_] or [(-999, -999)]); dd = np.min(np.hypot(allx[ix][:, None] * w - T_[:, 0], ally[ix][:, None] * h - T_[:, 1]), 1); i = int(ix[np.argmax(np.minimum(dd, 110) - (400 * np.abs(ally[ix] - .70) if kind != "day" else 100 * np.abs(ally[ix] - .4)))])
        else: i = None
        if i is not None:
            x, y = float(allx[i]), float(ally[i]); road = dict(name=c["road"]["label"], x=round(100 * x, 2), y=round(100 * y, 2)); boxes_.append((x * w - 5, y * h - 5, x * w + 5, y * h + 5)); q = boxes_.pop(); put(road, x, y, c["road"]["label"], wish=side); boxes_.append(q)
        waters = []
        for name, p in c.get("waters", {}).items():
            p = p.get(kind) if isinstance(p, dict) else p
            if p is None: continue
            x, y = (p["pct"][0] / 100, p["pct"][1] / 100) if isinstance(p, dict) else pr(*p)[:2]
            if x is not None and -.2 < x < 1.2 and -.2 < y < 1.2: waters.append({"name": name, "x": round(100 * x, 2), "y": round(100 * y, 2), "in": bool(.05 < x < .95 and .03 < y < .97), "anchor": "center"})
        areas = []
        for name, p in c.get("areas", {}).items():
            x, y, d = pr(*p)
            if x is not None: areas.append({"name": name, "x": round(100 * x, 2), "y": round(100 * y, 2), "in": bool(.03 < x < .97 and .03 < y < .97)})
        o = dict(src=f"/optic/cities/{c['slug']}/{'day' if kind == 'day' else 'dusk-' + kind}", width=dict(wide=2400, tall=1100, day=1600)[kind], height=dict(wide=1350, tall=1600, day=2000)[kind])
        if kind != "day": v = c[kind]; o.update(horizon=round(100 * cam.horizon_y() / Hh, 2), camera=dict(lat=v[0], lon=v[1], altitudeKm=v[2], azimuth=v[3], pitch=v[4], verticalFov=v[5]))
        else: o["bounds"] = dict(west=b[0], east=b[1], south=round(b[2], 4), north=round(b[3], 4))
        o.update(alt=c.get("alt", {}).get(kind) or say("ALT TEXT MISSING", kind) or "", road=road, towns=towns, waters=waters, areas=areas); out[kind] = o
        say(kind, "towns", [(t["name"], t.get("x"), t.get("y"), t["in"], t.get("side")) for t in towns], "road", road, "waters", [(q["name"], q["x"], q["y"], q["in"]) for q in waters])
    f = f"{S}/work/cities/{c['slug']}.json"; json.dump(out, open(f, "w"), ensure_ascii=False, indent=1); say(f)
main()
