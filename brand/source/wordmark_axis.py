"""Ascervon wordmark generator: Axis and Axis Text. Every letter is constructed geometry; no font is used."""
"""Round III wordmarks: every letter is constructed here from geometry. No font outlines are used."""
import json, math, subprocess
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity
H = 100.0
def fnum(v): return f"{v:.2f}".rstrip('0').rstrip('.')
def sarc(cx, cy, rx, ry, a0, a1, n=2.0, k=72):
    out = []
    for i in range(k+1):
        a = math.radians(a0 + (a1-a0)*i/k); c, s = math.cos(a), math.sin(a)
        out.append((cx + rx*math.copysign(abs(c)**(2/n), c), cy - ry*math.copysign(abs(s)**(2/n), s)))
    return out
def st(pts, t): return LineString(pts).buffer(t/2, cap_style=2, join_style=2, mitre_limit=8, resolution=48)
def bez(p0, p1, p2, p3, k=28):
    return [tuple((1-u)**3*a + 3*(1-u)**2*u*b + 3*(1-u)*u*u*c + u**3*d for a, b, c, d in zip(p0, p1, p2, p3)) for u in [i/k for i in range(k+1)]]
def vstroke(pts, wf):
    L = [0.0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(b[0]-a[0], b[1]-a[1]))
    left, right = [], []
    for i, p in enumerate(pts):
        a = pts[max(i-1, 0)]; b = pts[min(i+1, len(pts)-1)]
        dx, dy = b[0]-a[0], b[1]-a[1]; d = math.hypot(dx, dy); nx, ny = -dy/d, dx/d; w = wf(L[i]/L[-1])/2
        left.append((p[0]+nx*w, p[1]+ny*w)); right.append((p[0]-nx*w, p[1]-ny*w))
    return Polygon(left + right[::-1]).buffer(0)
def S_glyph(w, t, th, xh=H, lean=1.0):
    y = lambda v: v*xh/100
    a = th/2
    segs = [((w*0.95, y(24)), (w*0.90, y(7)), (w*0.72, a), (w*0.5, a)),
            ((w*0.5, a), (w*0.22, a), (t*0.5, y(9)), (t*0.5, y(27))),
            ((t*0.5, y(27)), (t*0.5, y(43)), (w*0.30, y(45.5)), (w*0.5, y(50))),
            ((w*0.5, y(50)), (w*0.70, y(54.5)), (w-t*0.5, y(57)), (w-t*0.5, y(73))),
            ((w-t*0.5, y(73)), (w-t*0.5, y(91)), (w*0.78, xh-a), (w*0.5, xh-a)),
            ((w*0.5, xh-a), (w*0.28, xh-a), (w*0.10, y(93)), (w*0.05, y(76)))]
    pts = []
    for s in segs: pts += bez(*s)[(1 if pts else 0):]
    if t/th < 1.3: g = LineString(pts).buffer((t+th)/4, cap_style=2, join_style=1, resolution=48)
    else:
        def wf(u):
            side = math.exp(-((u-0.27)/0.07)**2) + math.exp(-((u-0.73)/0.07)**2)
            return th + (t*1.04-th)*math.exp(-((u-0.5)/0.13)**2) + (t*0.82-th)*side
        g = vstroke(pts, wf)
    # horizontal terminals
    g = g.difference(box(w*0.5, y(21), w+50, y(40))).difference(box(-50, y(60), w*0.5, y(79)))
    return g
def AV(w, tl, tr, bw, bar=None, bt=None, flip=False, hh=H):
    c = w/2
    Lg = Polygon([(0, hh), (tl, hh), (c - bw/2 + tl, 0), (c - bw/2, 0)])
    Rg = Polygon([(w - tr, hh), (w, hh), (c + bw/2, 0), (c + bw/2 - tr, 0)])
    g = unary_union([Lg, Rg])
    hull = Polygon([(0, hh), (w, hh), (c + bw/2, 0), (c - bw/2, 0)])
    # close the tiny notch at the apex
    g = unary_union([g, Polygon([(c - bw/2, 0), (c + bw/2, 0), (c + bw/2 + (w/2 - bw/2)*0.02, hh*0.02), (c - bw/2 - (w/2-bw/2)*0.02, hh*0.02)]).intersection(hull)])
    g = g.intersection(hull)
    if bar is not None: g = unary_union([g, box(0, bar, w, bar + bt).intersection(hull)])
    if flip: g = affinity.scale(g, 1, -1, origin=(0, hh/2))
    return g
def ring(w, t, th, n, hh=H):
    o = Polygon(sarc(w/2, hh/2, w/2, hh/2, 0, 360, n, 160)); i = Polygon(sarc(w/2, hh/2, w/2 - t, hh/2 - th, 0, 360, n if n == 2 else n*1.08, 160))
    return o.difference(i)
def style(name, t, th, n, wide, text='ASCERVON', opt=None):
    """returns list of (geom, width, left-class, right-class)"""
    o = opt or {}; G = {}
    k_ = lambda v: v*wide
    # --- capitals
    wA = k_(o.get('wA', 94)); bw = o.get('bw', t*0.92)
    kk = (wA/2 - bw/2)/H; T = t*math.sqrt(1+kk*kk); Tthin = th*math.sqrt(1+kk*kk)*o.get('thinDiag', 1.0)
    contrast = abs(t-th) > 0.01
    tl, tr = (Tthin, T) if contrast else (T, T)
    bar = o.get('bar', 66)
    G['A'] = (AV(wA, tl, tr, bw, bar=None if o.get('nobar') else bar, bt=th*o.get('barw', 0.92)), wA, 'd', 'd')
    G['V'] = (AV(wA, tr, tl, bw, flip=True), wA, 'd', 'd')
    wS = k_(o.get('wS', 62)); G['S'] = (S_glyph(wS, t, th), wS, 'r', 'r')
    wC = k_(o.get('wC', 88))
    G['C'] = (ring(wC, t, th, n).difference(box(wC*o.get('cx', 0.6), o.get('cy', 27), wC+10, H-o.get('cy', 27))), wC*0.97, 'r', 'o')
    wE = k_(o.get('wE', 56)); mid = o.get('mid', 0.88)
    G['E'] = (unary_union([box(0, 0, t, H), box(0, 0, wE, th), box(0, H/2-th/2, wE*mid, H/2+th/2), box(0, H-th, wE, H)]), wE, 's', 'o')
    wR = k_(o.get('wR', 64)); hb = o.get('bowl', 0.56)*H; rb = (hb - th)/2
    if contrast:
        q = th/t; xs = wR*q
        bowl = st([(t*q/2 - 0.01, th/2), (xs - rb*q - 0.01, th/2)] + sarc(xs - rb*q*1.0 - th/2*0 - 0.0, th/2 + rb, rb*q*1.0, rb, 90, -90, n)[1:] + [(t*q/2, th/2 + 2*rb)], th)
        # build bowl in squeezed space so the curve swells where it turns vertical
        xc = wR - t/2 - (rb)*0.9
        sq = st([(0, th/2), (xc*q, th/2)] + sarc(xc*q, th/2 + rb, (wR - t/2 - xc)*q + 0, rb, 90, -90, n)[1:] + [(0, th/2 + 2*rb)], th)
        bowl = affinity.scale(sq, 1/q, 1, origin=(0, 0))
        bowl = unary_union([bowl.intersection(box(t*0.5, -5, wR+20, H))])
    else:
        xc = wR - t/2 - rb*o.get('bowlr', 1.0)
        bowl = st([(t/2, th/2), (xc, th/2)] + sarc(xc, th/2 + rb, wR - t/2 - xc, rb, 90, -90, n)[1:] + [(t/2, th/2 + 2*rb)], t)
    y0 = hb - th*0.5; x0 = wR*o.get('legx', 0.40); kl = o.get('legk', 0.36); Tl = t*math.sqrt(1+kl*kl)
    leg = Polygon([(x0, y0), (x0 + Tl, y0), (x0 + Tl + kl*(H-y0), H), (x0 + kl*(H-y0), H)])
    wRR = max(wR, x0 + Tl + kl*(H-y0))
    G['R'] = (unary_union([box(0, 0, t, H), bowl, leg]), wRR, 's', 'd' if wRR > wR + 1 else 'o')
    def bowlg(wb, hb_):
        rb_ = (hb_ - th)/2
        if contrast:
            q = th/t; xc = wb - t/2 - rb_*0.9
            sq = st([(0, th/2), (xc*q, th/2)] + sarc(xc*q, th/2 + rb_, (wb - t/2 - xc)*q, rb_, 90, -90, n)[1:] + [(0, th/2 + 2*rb_)], th)
            return affinity.scale(sq, 1/q, 1, origin=(0, 0)).intersection(box(t*0.5, -5, wb+20, H))
        xc = wb - t/2 - rb_
        return st([(t/2, th/2), (xc, th/2)] + sarc(xc, th/2 + rb_, wb - t/2 - xc, rb_, 90, -90, n)[1:] + [(t/2, th/2 + 2*rb_)], t)
    wB = k_(o.get('wB', 58)); h1 = 0.5*H + th/2
    G['B'] = (unary_union([box(0, 0, t, H), bowlg(wB*0.92, h1), affinity.translate(bowlg(wB, H - h1 + th), 0, h1 - th)]), wB, 's', 'r')
    wL = k_(o.get('wL', 50)); G['L'] = (unary_union([box(0, 0, t, H), box(0, H - th, wL, H)]), wL, 's', 'o')
    wO = k_(o.get('wO', 100)); G['O'] = (ring(wO, t, th, n), wO, 'r', 'r')
    wN = k_(o.get('wN', 76)); tv = th if contrast else t; td = t*1.22
    G['N'] = (unary_union([box(0, 0, tv, H), box(wN - tv, 0, wN, H), Polygon([(0, 0), (td, 0), (wN, H), (wN - td, H)])]), wN, 's', 's')
    # --- lowercase (x-height letters only: the name has no ascenders or descenders)
    wo = k_(o.get('wo', 96)); r = wo/2
    G['o'] = (ring(wo, t, th, n), wo, 'r', 'r')
    G['a'] = (unary_union([ring(wo, t, th, n), box(wo - t, 0, wo, H)]), wo, 'r', 's')
    G['c'] = (ring(wo, t, th, n).difference(box(wo*0.6, 26, wo+10, H-26)), wo*0.95, 'r', 'o')
    G['e'] = (unary_union([ring(wo, t, th, n), box(t*0.5, H/2 - th/2, wo - t*0.5, H/2 + th/2)]).difference(box(wo*0.52, H/2 + th/2, wo+10, 73)), wo, 'r', 'r')
    ws = k_(o.get('ws', 66)); G['s'] = (S_glyph(ws, t, th), ws, 'r', 'r')
    wr = k_(o.get('wr', 52)); rr = wr - t/2
    sh = st(sarc(t/2 + rr, th/2 + rr*0.92, rr, rr*0.92, 180, 60, n), t).difference(box(-5, 26, wr+30, H+5)) if True else None
    G['r'] = (unary_union([box(0, 0, t, H), sh.intersection(box(0, -5, wr, H))]), wr, 's', 'o')
    wn = k_(o.get('wn', 84)); rn = (wn - t)/2
    arch = st([(t/2, H)] + [(t/2, th/2 + rn*0.95)] + sarc(wn/2, th/2 + rn*0.95, rn, rn*0.95, 180, 0, n)[1:] + [(wn - t/2, H)], t)
    G['n'] = (unary_union([box(0, 0, t, H), arch.intersection(box(0, 0, wn, H))]), wn, 's', 's')
    wv = k_(o.get('wv', 88)); kv = (wv/2 - bw/2)/H; Tv = t*math.sqrt(1+kv*kv)
    G['v'] = (AV(wv, Tv, Tv, bw, flip=True), wv, 'd', 'd')
    sb = o.get('sb', {'s': 13, 'r': 8, 'd': 2.5, 'o': 6})
    pair = o.get('pair', {})
    x = 0; parts = []; prev = None; adv = []
    for i, ch in enumerate(text):
        g, w, lc, rc = G[ch]
        if prev is not None: x += (sb[prev] + sb[lc])*o.get('track', 1.0) + pair.get(text[i-1:i+1], 0)
        parts.append(affinity.translate(g, x, 0)); adv.append((ch, x, w)); x += w; prev = rc
    return unary_union(parts), adv
def topath(g):
    d = []
    for poly in (g.geoms if g.geom_type == 'MultiPolygon' else [g]):
        for ring_ in [poly.exterior, *poly.interiors]:
            d.append('M' + ' L'.join(f"{fnum(a)} {fnum(b)}" for a, b in list(ring_.coords)[:-1]) + ' Z')
    b = g.bounds
    return {'d': ' '.join(d), 'x0': round(b[0], 2), 'y0': round(b[1], 2), 'x1': round(b[2], 2), 'y1': round(b[3], 2), 'evenodd': True}

# ---------------------------------------------------------------------------
# ASCERVON FINAL IDENTITY (approved 16 Dec 2026): Axis + Axis Text, plus LABS.
# Parameters are exactly the approved Round III values. Do not edit casually.
AXIS = dict(t=16.0, th=5.6, n=2.15, wide=1.3, opt={'bw': 9.0, 'bar': 67, 'barw': 1.0, 'track': 1.5, 'pair': {'RV': -9, 'VO': -6, 'AS': -3, 'LA': -16, 'BS': -2}, 'wS': 58, 'wE': 52, 'wR': 58, 'wN': 72, 'wC': 82, 'wO': 88, 'wA': 92, 'cy': 30, 'mid': 0.84, 'thinDiag': 1.05, 'legx': 0.47, 'legk': 0.3})
AXIS_TEXT = dict(t=14.5, th=9.0, n=2.15, wide=1.3, opt=dict(AXIS['opt'], bw=10.0, track=1.6))
def build(spec, text):
    g, adv = style('x', spec['t'], spec['th'], spec['n'], spec['wide'], text=text, opt=spec['opt'])
    return g.simplify(0.03)
if __name__ == '__main__':
    import json, sys
    out = {}
    for key, spec, text in (('axis', AXIS, 'ASCERVON'), ('axis-text', AXIS_TEXT, 'ASCERVON'), ('axis-labs', AXIS, 'LABS'), ('axis-text-labs', AXIS_TEXT, 'LABS')):
        g = build(spec, text); out[key] = topath(g)
    json.dump(out, open(sys.argv[1], 'w'), indent=0)
    print({k: (v['x1']-v['x0'], v['y1']-v['y0']) for k, v in out.items()})
