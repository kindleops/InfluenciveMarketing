"""Ascervon final identity: builds every master and export from the approved geometry.

Approved 16 Dec 2026 by the founder: Lumen Ray symbol, Axis wordmark, Axis Text small-size cut.
Run:  python3 build_identity.py <out_dir>
Needs: python3, rsvg-convert (librsvg), Pillow. Inputs live next to this file:
  symbol.json     the Lumen Ray outline (single closed path, y down)
  wordmarks.json  Axis / Axis Text / LABS outlines (from wordmark_axis.py)
  tagline.json    outlined BUILD. AUTOMATE. GROW. (Inter, OFL), used on social images only
"""
import json, os, re, subprocess, sys, shutil
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'out')

COL = {'black': '#000000', 'white': '#FFFFFF', 'obsidian': '#08090A', 'ivory': '#F4F5F7'}
OBS, IVO = COL['obsidian'], COL['ivory']

# ---------------------------------------------------------------- geometry
def rings(d):
    out = []
    for seg in re.findall(r'M[^M]+', d):
        nums = list(map(float, re.findall(r'-?\d+(?:\.\d+)?', seg)))
        out.append([(nums[i], nums[i + 1]) for i in range(0, len(nums), 2)])
    return out
def bbox(rs):
    xs = [x for r in rs for x, y in r]; ys = [y for r in rs for x, y in r]
    return min(xs), min(ys), max(xs), max(ys)
def tf(rs, s, dx, dy): return [[(x * s + dx, y * s + dy) for x, y in r] for r in rs]
def fmt(v): s = f'{v:.3f}'.rstrip('0').rstrip('.'); return '0' if s == '-0' else s
def dpath(rs): return ' '.join('M' + ' L'.join(f'{fmt(x)} {fmt(y)}' for x, y in r) + ' Z' for r in rs)

SYM = json.load(open(os.path.join(HERE, 'symbol.json')))
WM = json.load(open(os.path.join(HERE, 'wordmarks.json')))
TAG = json.load(open(os.path.join(HERE, 'tagline.json')))

# Symbol, moved to its own origin. Height 1 unit = symbol height.
sr = rings(SYM['d']); x0, y0, x1, y1 = bbox(sr); SH = y1 - y0
SYMBOL = tf(sr, 1 / SH, -x0 / SH, -y0 / SH)                     # 0..W x 0..1
SW = (x1 - x0) / SH
def word(key):
    """Wordmark scaled so CAP HEIGHT = 1 (flat letters 0..100 in source); rounds overshoot slightly."""
    r = rings(WM[key]['d']); bx0 = bbox(r)[0]
    return tf(r, 1 / 100, -bx0 / 100, 0), (WM[key]['x1'] - WM[key]['x0']) / 100
AXIS, AXIS_W = word('axis'); AXIST, AXIST_W = word('axis-text')
LABS, LABS_W = word('axis-labs'); LABST, LABST_W = word('axis-text-labs')

# Lockup proportions (approved Round III, symbol height = 1):
CAP_H = 0.36      # wordmark cap height in the horizontal lockup
GAP_H = 0.30      # symbol to wordmark
OPT_DROP = 0.02   # optical correction: the triangle's mass sits low, so the caps sit 2% below geometric centre
CAP_V = 0.227     # wordmark cap height in the stacked lockup
GAP_V = 0.394
RULE_GAP = 0.95   # Labs: space either side of the division rule, in cap heights
RULE_EXT = 0.32   # Labs: the rule runs past cap height and baseline so it can never read as a letter I
RULE_W = 0.056    # Labs: rule weight, in cap heights (= Axis hairline)

def horizontal(wm, wmw, labs=None):
    parts = [tf(SYMBOL, 1, 0, 0)]
    xw = SW + GAP_H; yw = 0.5 - CAP_H / 2 + OPT_DROP
    parts.append(tf(wm, CAP_H, xw, yw)); x = xw + wmw * CAP_H
    if labs:
        lr, lw = labs; g = RULE_GAP * CAP_H; rx = x + g
        e = RULE_EXT * CAP_H; parts.append([[(rx, yw - e), (rx + RULE_W * CAP_H, yw - e), (rx + RULE_W * CAP_H, yw + CAP_H + e), (rx, yw + CAP_H + e)]])
        lx = rx + RULE_W * CAP_H + g; parts.append(tf(lr, CAP_H, lx, yw)); x = lx + lw * CAP_H
    return [r for p in parts for r in p], x, 1.0
def stacked(wm, wmw, labs=None):
    total = wmw * CAP_V
    if labs: total += (2 * RULE_GAP + RULE_W) * CAP_V + labs[1] * CAP_V
    W = max(SW, total); parts = [tf(SYMBOL, 1, (W - SW) / 2, 0)]
    yw = 1 + GAP_V; xw = (W - total) / 2; parts.append(tf(wm, CAP_V, xw, yw)); x = xw + wmw * CAP_V
    if labs:
        g = RULE_GAP * CAP_V; rx = x + g
        e = RULE_EXT * CAP_V; parts.append([[(rx, yw - e), (rx + RULE_W * CAP_V, yw - e), (rx + RULE_W * CAP_V, yw + CAP_V + e), (rx, yw + CAP_V + e)]])
        parts.append(tf(labs[0], CAP_V, rx + RULE_W * CAP_V + g, yw))
    return [r for p in parts for r in p], W, yw + CAP_V

CONFIGS = {
    'symbol': (SYMBOL, SW, 1.0),
    'wordmark': (AXIS, AXIS_W, 1.0),
    'wordmark-small': (AXIST, AXIST_W, 1.0),
    'horizontal': horizontal(AXIS, AXIS_W),
    'horizontal-small': horizontal(AXIST, AXIST_W),
    'stacked': stacked(AXIS, AXIS_W),
    'labs-horizontal': horizontal(AXIS, AXIS_W, (LABS, LABS_W)),
    'labs-horizontal-small': horizontal(AXIST, AXIST_W, (LABST, LABST_W)),
    'labs-stacked': stacked(AXIS, AXIS_W, (LABS, LABS_W)),
}
TITLE = {'symbol': 'Ascervon symbol', 'wordmark': 'Ascervon wordmark (Axis)', 'wordmark-small': 'Ascervon wordmark (Axis Text)',
         'horizontal': 'Ascervon horizontal lockup', 'horizontal-small': 'Ascervon horizontal lockup, small-size cut',
         'stacked': 'Ascervon stacked lockup', 'labs-horizontal': 'Ascervon Labs horizontal lockup',
         'labs-horizontal-small': 'Ascervon Labs horizontal lockup, small-size cut', 'labs-stacked': 'Ascervon Labs stacked lockup'}

def tight(rs, w, h):
    """Trim the artboard to the actual ink, so overshoots are never clipped."""
    bx0, by0, bx1, by1 = bbox(rs); return min(0, bx0), min(0, by0), max(w, bx1), max(h, by1)
def svg(cfg, fill, bg=None, unit=1000, pad=0.0):
    rs, w, h = CONFIGS[cfg]; bx0, by0, bx1, by1 = tight(rs, w, h)
    p = pad; W = (bx1 - bx0 + 2 * p) * unit; H = (by1 - by0 + 2 * p) * unit
    d = dpath(tf(rs, unit, (p - bx0) * unit, (p - by0) * unit))
    r = f'<rect width="{fmt(W)}" height="{fmt(H)}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {fmt(W)} {fmt(H)}" width="{fmt(W)}" height="{fmt(H)}" role="img">'
            f'<title>{TITLE[cfg]}</title>{r}<path fill="{fill}" fill-rule="evenodd" d="{d}"/></svg>\n'), W, H

def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'w').write(text)
def png(svg_path, out, w=None, h=None):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    a = ['rsvg-convert', svg_path, '-o', out] + (['-w', str(w)] if w else []) + (['-h', str(h)] if h else [])
    subprocess.run(a, check=True)
def pdf(svg_path, out):
    os.makedirs(os.path.dirname(out), exist_ok=True); subprocess.run(['rsvg-convert', '-f', 'pdf', svg_path, '-o', out], check=True)

# ---------------------------------------------------------------- masters
PNGW = {'symbol': (256, 512, 1024, 2048), 'wordmark': (800, 1600, 3200), 'wordmark-small': (400, 800, 1600),
        'horizontal': (800, 1600, 3200), 'horizontal-small': (400, 800, 1600), 'stacked': (600, 1200, 2400),
        'labs-horizontal': (1000, 2000, 4000), 'labs-horizontal-small': (500, 1000, 2000), 'labs-stacked': (800, 1600, 3200)}
def group(cfg): return 'labs' if cfg.startswith('labs') else 'logo'
for cfg in CONFIGS:
    base = f"ascervon-{cfg}"
    for cname, hexv in COL.items():
        s, W, H = svg(cfg, hexv); g = group(cfg)
        sp = f'{OUT}/{g}/svg/{base}-{cname}.svg'; write(sp, s)
        pdf(sp, f'{OUT}/{g}/pdf/{base}-{cname}.pdf')
        for w in PNGW[cfg]: png(sp, f'{OUT}/{g}/png/{base}-{cname}-{w}w.png', w=w)
    # Framed: reversed (ivory on obsidian) and positive (obsidian on white), clear space included.
    if cfg in ('symbol', 'horizontal', 'stacked', 'labs-horizontal', 'labs-stacked'):
        pad = 0.25 if cfg == 'symbol' else CAP_H
        for name, fg, bgc in (('reversed', IVO, OBS), ('positive', OBS, '#FFFFFF')):
            s, W, H = svg(cfg, fg, bgc, pad=pad); g = group(cfg)
            sp = f'{OUT}/{g}/svg/{base}-{name}.svg'; write(sp, s); pdf(sp, f'{OUT}/{g}/pdf/{base}-{name}.pdf')
            png(sp, f'{OUT}/{g}/png/{base}-{name}-{PNGW[cfg][1]}w.png', w=PNGW[cfg][1])

# ---------------------------------------------------------------- tiles (icons, social)
def tile(size, sym_h, fg=IVO, bg=OBS, radius=0.0, lift=0.02, transparent=False):
    """Symbol centred on a square, lifted 2% for optical centre. sym_h = symbol height / tile."""
    rs = tf(SYMBOL, sym_h * size, size * (1 - SW * sym_h) / 2, size * ((1 - sym_h) / 2 - lift))
    r = '' if transparent else f'<rect width="{size}" height="{size}" rx="{fmt(radius * size)}" fill="{bg}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">{r}<path fill="{fg}" fill-rule="evenodd" d="{dpath(rs)}"/></svg>\n'
def banner(W, H, lock_h, cfg='horizontal', tagline=True, fg=IVO, bg=OBS):
    rs, w, h = CONFIGS[cfg]; s = lock_h * H
    x = (W - w * s) / 2; y = (H - h * s) / 2 - (0.06 * H if tagline else 0)
    body = f'<path fill="{fg}" fill-rule="evenodd" d="{dpath(tf(rs, s, x, y))}"/>'
    if tagline:
        tx0, ty0, tx1, ty1 = TAG['bounds']; th = 0.06 * H * 0.5; ts = th / (ty1 - ty0); tw = (tx1 - tx0) * ts
        body += f'<path fill="{fg}" fill-opacity="0.62" transform="translate({fmt((W - tw) / 2 - tx0 * ts)} {fmt(y + h * s + 0.12 * H - ty0 * ts)}) scale({ts:.6f})" d="{TAG["d"]}"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="{bg}"/>{body}</svg>\n'
def emit(name, text, sizes=None, also_svg=True):
    sp = f'{OUT}/{name}.svg'; write(sp, text)
    for w, out in (sizes or []): png(sp, f'{OUT}/{out}', w=w)
    if not also_svg: os.remove(sp)

# Web: favicon + PWA + navigation/footer
emit('web/favicon', tile(32, 0.62, radius=0.25), [(16, 'web/favicon-16.png'), (32, 'web/favicon-32.png'), (48, 'web/favicon-48.png')])
Image.open(f'{OUT}/web/favicon-48.png').save(f'{OUT}/web/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
emit('web/apple-touch-icon', tile(180, 0.56), [(180, 'web/apple-touch-icon.png')], also_svg=False)
emit('web/icon-pwa', tile(512, 0.56), [(192, 'web/icon-192.png'), (512, 'web/icon-512.png')], also_svg=False)
emit('web/icon-maskable', tile(512, 0.44), [(512, 'web/icon-maskable-512.png')], also_svg=False)
write(f'{OUT}/web/site.webmanifest', json.dumps({'name': 'Ascervon', 'short_name': 'Ascervon', 'theme_color': OBS, 'background_color': OBS, 'display': 'standalone',
      'icons': [{'src': '/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': '/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                {'src': '/icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, indent=2) + '\n')
for cfg, out in (('horizontal-small', 'web/nav-logo'), ('horizontal-small', 'web/footer-logo')):
    for cname in ('ivory', 'obsidian'):
        s, W, H = svg(cfg, COL[cname]); write(f'{OUT}/{out}-{cname}.svg', s)
        png(f'{OUT}/{out}-{cname}.svg', f'{OUT}/{out}-{cname}@2x.png', h=52 if 'nav' in out else 44)
emit('web/og-image', banner(1200, 630, 0.16), [(1200, 'web/og-image-1200x630.png')])

# Application icons
emit('app-icons/ascervon-app-icon-ios', tile(1024, 0.56), [(1024, 'app-icons/ascervon-app-icon-ios-1024.png')])
emit('app-icons/ascervon-app-icon-ios-light', tile(1024, 0.56, fg=OBS, bg='#FFFFFF'), [(1024, 'app-icons/ascervon-app-icon-ios-light-1024.png')], also_svg=False)
emit('app-icons/ascervon-app-icon-android-play', tile(512, 0.56), [(512, 'app-icons/ascervon-app-icon-android-play-512.png')], also_svg=False)
emit('app-icons/ascervon-app-icon-android-adaptive-foreground', tile(432, 0.36, transparent=True), [(432, 'app-icons/ascervon-app-icon-android-adaptive-foreground-432.png')])
emit('app-icons/ascervon-app-icon-macos', tile(1024, 0.5, radius=0.225), [(1024, 'app-icons/ascervon-app-icon-macos-1024.png')], also_svg=False)

# Social
emit('social/ascervon-profile', tile(1080, 0.46), [(1080, 'social/ascervon-profile-1080.png'), (400, 'social/ascervon-profile-400.png')])
emit('social/ascervon-labs-profile', tile(1080, 0.46), [(1080, 'social/ascervon-labs-profile-1080.png')], also_svg=False)
emit('social/ascervon-linkedin-cover', banner(1584, 396, 0.2), [(1584, 'social/ascervon-linkedin-cover-1584x396.png')], also_svg=False)
emit('social/ascervon-x-header', banner(1500, 500, 0.18), [(1500, 'social/ascervon-x-header-1500x500.png')], also_svg=False)
emit('social/ascervon-og', banner(1200, 630, 0.16), [(1200, 'social/ascervon-og-1200x630.png')], also_svg=False)
emit('social/ascervon-labs-og', banner(1200, 630, 0.13, cfg='labs-horizontal', tagline=False), [(1200, 'social/ascervon-labs-og-1200x630.png')], also_svg=False)

# Geometry record for code (the site reads paths from here)
def code_paths(cfg, unit=100):
    rs, w, h = CONFIGS[cfg]; bx0, by0, bx1, by1 = tight(rs, w, h)
    return {'viewBox': f'0 0 {fmt((bx1 - bx0) * unit)} {fmt((by1 - by0) * unit)}', 'd': dpath(tf(rs, unit, -bx0 * unit, -by0 * unit))}
write(f'{OUT}/source/identity.json', json.dumps({'approved': '2026-12-16', 'symbol_height_units': 100,
      'proportions': {'symbol_width_to_height': round(SW, 4), 'horizontal': {'cap_height': CAP_H, 'gap': GAP_H, 'optical_drop': OPT_DROP},
                      'stacked': {'cap_height': CAP_V, 'gap': GAP_V}, 'labs': {'rule_gap_caps': RULE_GAP, 'rule_weight_caps': RULE_W, 'rule_extension_caps': RULE_EXT}},
      'paths': {k: code_paths(k) for k in CONFIGS}}, indent=1) + '\n')
print('ok', sum(len(f) for _, _, f in os.walk(OUT)), 'files')
