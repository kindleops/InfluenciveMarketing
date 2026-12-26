"""The seal's picture as a height map: hand, letter, calendar leaf, the company's name along the foot. Written once to tex/still/case-post-funding-growth/motif.npy (0 to 1, rows = across the strip from the foot up, columns = along)."""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFont
def edt(m, R=22):      # distance to the nearest empty pixel, up to R
    m = np.pad(m, R); d = np.where(m, float(R), 0.0); q = sorted((a * a + b * b, a, b) for a in range(-R, R + 1) for b in range(-R, R + 1) if 0 < a * a + b * b <= R * R)
    ys, xs = np.nonzero(m); left = np.ones(len(ys), bool)
    for r2, a, b in q:
        hit = ~m[ys + a, xs + b]; d[ys[hit], xs[hit]] = r2 ** .5; ys, xs = ys[~hit], xs[~hit]
        if not len(ys): break
    return d[R:-R, R:-R]
def gf(a, s, mode=None):
    n = int(4 * s); w = np.exp(-(np.arange(-n, n + 1) / s) ** 2 / 2); w /= w.sum(); b = sum(np.roll(a, i, 1) * v for i, v in zip(range(-n, n + 1), w)); b = np.pad(b, ((n, n), (0, 0)), mode="edge"); return sum(np.roll(b, i, 0) * v for i, v in zip(range(-n, n + 1), w))[n:-n]
D = "/work/ascervon/render/tex/still/"
P, B = 1.95, .84; k = 1200; W, H = int(P * k), int(B * k); X, Y = np.meshgrid((np.arange(W) + .5) / k, (np.arange(H) + .5) / k)
def cap(ax, ay, bx, by, r0, r1=None):
    r1 = r0 if r1 is None else r1; dx, dy = bx - ax, by - ay; t = np.clip(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return np.hypot(X - ax - t * dx, Y - ay - t * dy) - (r0 + (r1 - r0) * t)
def box(cx, cy, w, h, r): a, b = np.abs(X - cx) - w / 2 + r, np.abs(Y - cy) - h / 2 + r; return np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - r
def smin(a, b, q): h = np.clip(.5 + .5 * (b - a) / q, 0, 1); return b + (a - b) * h - q * h * (1 - h)
def pillow(d, r, flat=0.0):      # inside: rises like a round stick over the width r; steep at the foot
    t = np.clip(-d / r, 0, 1); return np.where(d < 0, flat + (1 - flat) * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)), 0)
def text(s, font, px, cx, foot, track=0):
    f = ImageFont.truetype(D + "fonts/" + font + ".ttf", px * 2); im = Image.new("L", (W * 2, H * 2)); d = ImageDraw.Draw(im); w = sum(d.textlength(c, font=f) + track * 2 for c in s) - track * 2; x = cx * k * 2 - w / 2
    for c in s: d.text((x, H * 2 - foot * k * 2), c, font=f, fill=255, anchor="ls"); x += d.textlength(c, font=f) + track * 2
    m = np.asarray(im)[::-1] > 127; m = m[::2, ::2]; return np.where(m, -edt(m), 1.0) / k
h = np.zeros((H, W)); add = lambda a, s=1.0: np.maximum(h, a * s)
for y, r in ((.050, .011), (.196, .007), (.790, .011)): h = add(pillow(np.abs(Y - y) - r, r), .55)
# the hand, open, seen from its palm
hx, hy = .33, .235; g = .006
palm = smin(box(hx, hy + .135, .215, .215, .07), box(hx - .005, hy + .045, .150, .13, .05), .04)
fing = [(-.082, .215, -.112, .355, .0265, .0225), (-.029, .235, -.040, .412, .0280, .0235), (.027, .238, .032, .430, .0285, .0240), (.081, .222, .100, .392, .0275, .0230)]      # little finger on the left: a right hand, palm to us
hand = palm
for a, b, c, d, r, s in fing: hand = smin(hand, cap(hx + a, hy + b, hx + c, hy + d, r, s), .012)
th = smin(cap(hx + .070, hy + .075, hx + .150, hy + .165, .046, .034), cap(hx + .150, hy + .165, hx + .200, hy + .250, .033, .024), .02); hand = smin(hand, th, .022)
z = pillow(hand, .034, .15); 
for a in ((-.082, .118, .020, .165, 0), (-.066, .078, .045, .108, 0)): z -= .14 * np.exp(-(np.maximum(cap(hx + a[0], hy + a[1], hx + a[2], hy + a[3], .001), 0) / .0055) ** 2) * (hand < -.012)      # the lines of the palm
for f in fing:      # joints
    for t in (.40, .72): x, y = hx + f[0] + (f[2] - f[0]) * t, hy + f[1] + (f[3] - f[1]) * t; z -= .16 * np.exp(-(((Y - y) - .1 * (X - x)) / .0045) ** 2) * (np.abs(X - x) < .024) * (hand < -.004)
h = np.maximum(h, z)
# the letter
lx, ly, lw, lh = .955, .470, .500, .335; e = box(lx, ly, lw, lh, .014); z = pillow(e, .012, .1) * .62; tip = ly - .035; tl, tr, tp = (lx - lw / 2 + .012, ly + lh / 2 - .012), (lx + lw / 2 - .012, ly + lh / 2 - .012), (lx, tip)
s1 = lambda ax, ay, bx, by: ((X - ax) * (by - ay) - (Y - ay) * (bx - ax)) / math.hypot(bx - ax, by - ay)
flap = np.maximum(np.maximum(-s1(*tp, *tl), -s1(*tr, *tp)), Y - ly - lh / 2); flap = np.maximum(flap, e); inside = np.maximum(s1(*tl, *tp), s1(*tp, *tr))
fl = np.maximum((ly + lh / 2 - Y) * -1, np.maximum((tip + (np.abs(X - lx) / (lw / 2 - .012)) * (ly + lh / 2 - .012 - tip)) - Y, e)); z = np.maximum(z, pillow(fl, .016, .62) * 1.0 * (fl < 0))
for s in (-1, 1): q = cap(lx + s * (lw / 2 - .012), ly - lh / 2 + .012, lx + s * .075, ly - .005, .0045); z = np.where((e < -.006) & (fl > .006), z - .22 * np.exp(-(np.maximum(q, 0) / .005) ** 2), z)
sealr = np.hypot(X - lx, Y - tip - .012); z = np.maximum(z, np.where(sealr < .046, .92 + .30 * np.sqrt(np.clip(1 - (sealr / .046) ** 2, 0, 1)) - .16 * np.exp(-((sealr - .027) / .005) ** 2), 0)); h = np.maximum(h, z)
# the calendar leaf, one corner turned up
cx, cy, cw, ch = 1.595, .455, .400, .430; e = box(cx, cy, cw, ch, .016); z = pillow(e, .012, .1) * .55; head = box(cx, cy + ch / 2 - .050, cw - .004, .092, .012); z = np.maximum(z, pillow(np.maximum(head, e), .014, .3) * .95)
for s in (-1, 1): r = cap(cx + s * .105, cy + ch / 2 - .045, cx + s * .105, cy + ch / 2 + .040, .017); ho = np.hypot(X - cx - s * .105, Y - cy - ch / 2 + .050) - .026; z = np.where(ho < 0, .12, z); z = np.maximum(z, pillow(r, .017, .2) * 1.12)
z = np.maximum(z, np.where(e < -.01, .55 + .55 * pillow(text("12", "inter-600", int(.262 * k), cx, cy - .155, -int(.004 * k)), .013, .1) * (text("12", "inter-600", int(.262 * k), cx, cy - .155, -int(.004 * k)) < 0), 0)); h = np.maximum(h, z)
t = text("NIMBREL", "inter-600", int(.108 * k), P * .25, .084, int(.016 * k)); t2 = text("NIMBREL", "inter-600", int(.108 * k), P * .75, .084, int(.016 * k)); h = np.maximum(h, pillow(np.minimum(t, t2), .0085, .1) * .62)
for x in (0, P / 2, P): h = np.maximum(h, pillow(np.hypot(X - x, Y - .123) - .020, .020) * .7)
h = gf(np.clip(h, 0, 1.25), 1.6, mode=("nearest", "wrap")) / 1.22; np.save(D + "case-post-funding-growth/motif.npy", h.astype(np.float32))
gy, gx = np.gradient(h * 38); s = np.clip(.5 + .5 * (-gx * .7 + -gy * .7) / np.sqrt(1 + gx * gx + gy * gy) * .9, 0, 1); Image.fromarray((np.concatenate([s, s], 1)[::-1] * 255).astype(np.uint8)).resize((1560, 336)).save(D + "case-post-funding-growth/motif.png")
