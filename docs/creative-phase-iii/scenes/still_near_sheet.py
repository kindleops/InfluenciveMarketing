"""Several second views in one go, on one sheet. run.sh scenes/still_near_sheet.py out=name "id wide sketch a=1 b=2" "id tall sketch ..." ...   The ticks show the line where the words end (45), and the margins the crop may take."""
import sys, runpy, traceback
from PIL import Image, ImageDraw
R = "/work/ascervon/render/"; name = sys.argv[1].split("=")[1]; fs = []
for i, v in enumerate(sys.argv[2:]):
    id, kind, q, *a = v.split(); sys.argv = [R + "scenes/still_%s.py" % id, "near", kind, q, "tag=v%d" % i] + a; print("==", i, v, flush=True)
    try: runpy.run_path(sys.argv[0], run_name="__main__"); fs.append((R + "out/still/%s-near-%s.%s%sv%d.png" % (id, kind, "" if q == "final" and "crop=" not in v else q + ".", "crop." if "crop=" in v else "", i), v))
    except Exception: traceback.print_exc()
    from lib import still; still._FACES.clear(); still._GLYPHS.clear(); still.PROFILES.clear()
if not fs: sys.exit("nothing rendered")
im = [Image.open(f).convert("RGB") for f, _ in fs]; rows, x = [[]], 0; LIM = max(1960, max(a.width for a in im))
for a, (f, v) in zip(im, fs):
    if x and x + a.width > LIM: rows.append([]); x = 0
    rows[-1].append((a, v)); x += a.width + 6
W = max(sum(a.width + 6 for a, _ in r) for r in rows); s = Image.new("RGB", (W, sum(max(a.height for a, _ in r) + 20 for r in rows)), (70, 70, 70)); d = ImageDraw.Draw(s); y = 0
for r in rows:
    x = 0
    for a, v in r:
        s.paste(a, (x, y + 16)); d.text((x + 4, y + 2), v[:a.width // 6], fill=(255, 255, 255))
        for t in ((.45, .96) if a.width > a.height else (.96,)): d.line([(x + a.width * t, y + 12), (x + a.width * t, y + 22)], fill=(255, 0, 160)); d.line([(x + a.width * t, y + 10 + a.height), (x + a.width * t, y + 19 + a.height)], fill=(255, 0, 160))
        x += a.width + 6
    y += max(a.height for a, _ in r) + 20
s.save(R + "out/still/near_%s.png" % name); print("SHEET", s.size)
