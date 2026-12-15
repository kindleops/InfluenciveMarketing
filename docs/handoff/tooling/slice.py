# Slice full-page captures into readable segments: desktop 1440x1350 -> 1080 wide; mobile 780xN -> 1688-tall slices at 390 wide.
import sys, os, glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
n = 0
for f in sorted(glob.glob(os.path.join(src, '*.full.jpg'))):
    base = os.path.basename(f)[:-9]
    im = Image.open(f).convert('RGB')
    w, h = im.size
    desk = '__desktop' in base
    seg = 1350 if desk else 1688  # mobile captured at DPR 2 (844 css px)
    scale = 1080 / w if desk else 390 / w
    for i, y in enumerate(range(0, h, seg)):
        part = im.crop((0, y, w, min(h, y + seg)))
        part = part.resize((round(part.width * scale), round(part.height * scale)))
        part.save(os.path.join(out, f'{base}.s{i:02d}.jpg'), quality=78)
        n += 1
print(n, 'segments')
