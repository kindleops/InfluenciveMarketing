"""pv.py <slug> : the three previews of a city on one sheet, out/view/<slug>.png"""
import sys
from PIL import Image
c=sys.argv[1]; a=[Image.open(f"out/{c}/{k}1.png").convert("RGB") for k in "ptd"]; w,t,d=a; t=t.resize((413,600)); d=d.resize((480,600)); w=w.resize((1067,600),Image.LANCZOS)
S=Image.new("RGB",(1067+413+480+16,600),(90,90,90)); S.paste(w,(0,0)); S.paste(t,(1075,0)); S.paste(d,(1496,0)); S.save(f"out/view/{c}.png")
