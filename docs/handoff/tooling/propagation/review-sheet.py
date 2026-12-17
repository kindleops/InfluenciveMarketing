import sys,glob
from PIL import Image, ImageDraw
# python3 sheet.py out.png cols scale files...
out=sys.argv[1]; cols=int(sys.argv[2]); sc=float(sys.argv[3]); files=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in files]
ims=[i.resize((int(i.width*sc),int(i.height*sc))) for i in ims]
w=max(i.width for i in ims); h=max(i.height for i in ims)+18
rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*w+(cols-1)*6,rows*h),(255,0,255))
d=ImageDraw.Draw(S)
for k,(i,f) in enumerate(zip(ims,files)):
  x=(k%cols)*(w+6); y=(k//cols)*h
  S.paste(i,(x,y+18)); d.text((x+2,y+2),f.split('/')[-1],fill=(255,255,255))
S.save(out)
