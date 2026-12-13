import os, glob, subprocess, json
H=os.path.dirname(os.path.abspath(__file__))
os.makedirs(f"{H}/seg",exist_ok=True)
for f in sorted(glob.glob(f"{H}/shots/*.full.jpg")):
    name=os.path.basename(f)[:-9]; out=f"{H}/seg/{name}"
    if os.path.isdir(out) and os.listdir(out): continue
    os.makedirs(out,exist_ok=True)
    w,h=map(int,subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height","-of","csv=p=0",f]).decode().strip().split(','))
    step=1350 if not name.endswith("mobile") else 1688
    n=0
    for y in range(0,h,step):
        hh=min(step,h-y)
        if hh<40: break
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f,"-vf",f"crop={w}:{hh}:0:{y}","-q:v","4",f"{out}/{n:02d}.jpg"],check=False)
        n+=1
        if n>=40: break
print("ok")
