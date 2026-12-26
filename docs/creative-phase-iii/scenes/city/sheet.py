"""sheet.py <out.png> <cell width> <columns> file... : pictures side by side, for judging"""
import sys
from PIL import Image
o,w,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for f in sys.argv[4:]:
    i=Image.open(f).convert("RGB"); I.append(i.resize((w,i.height*w//i.width),Image.LANCZOS))
rows=[I[k:k+n] for k in range(0,len(I),n)]; H=[max(i.height for i in r) for r in rows]; S=Image.new("RGB",(w*n+4*(n-1),sum(H)+4*(len(H)-1)),(90,90,90)); y=0
for r,h in zip(rows,H):
    for k,i in enumerate(r): S.paste(i,(k*(w+4),y))
    y+=h+4
S.save(o)
