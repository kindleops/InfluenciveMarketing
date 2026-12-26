#!/bin/bash
# sketches.sh scene kind "a=1 b=2" "a=3" … : one small render per set of values, then a contact sheet
cd /work/ascervon/render; id=$1; kind=$2; shift 2; i=0; f=()
for v in "$@"; do ./run.sh scenes/still_$id.py $kind sketch tag=s$i $v 2>&1 | grep -E "Error|error|Trace|saved|index" | head -5; f+=("out/still/$id-$kind.sketch.s$i.png"); i=$((i+1)); done
venv/bin/python -I - "${f[@]}" "out/still/$id-$kind.sheet.png" "$@" <<'P'
import sys; from PIL import Image, ImageDraw
n=[a for a in sys.argv[1:] if a.endswith(".png")]; out=n[-1]; n=n[:-1]; lab=sys.argv[1+len(n)+1:]
im=[Image.open(x) for x in n]; w,h=im[0].size; c=2 if w>h else 4; r=-(-len(im)//c); s=Image.new("RGB",(c*w+(c-1)*6,r*(h+18)),(70,70,70)); d=ImageDraw.Draw(s)
for k,(x,l) in enumerate(zip(im,lab)): p=((k%c)*(w+6),(k//c)*(h+18)); s.paste(x,(p[0],p[1]+16)); d.text((p[0]+4,p[1]+2),f"{k}: {l}",fill=(255,255,255))
s.save(out); print(out,s.size)
P
