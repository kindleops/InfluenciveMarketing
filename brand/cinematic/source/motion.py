import json, subprocess, os, sys
B = '/home/claude/ascervon/build/'; R = '/home/claude/ascervon/r3r/'; O = '/home/claude/ascervon/motion/'; os.makedirs(O, exist_ok=True)
S = json.load(open(B + 'r3_symbols.json')); P = json.load(open(B + 'r3_polys.json')); W = json.load(open(B + 'wordmarks3.json'))
FIN = {'lumen': ('l6', 'z4'), 'bastion': ('b9', 'z2'), 'flare': ('f3', 'z1')}
def endframe(k, out):
    s, w = FIN[k]; xs = [x for e, h in P[s]['parts'] for x, y in e]; ys = [y for e, h in P[s]['parts'] for x, y in e]
    sh = 150; sc = sh/(max(ys)-min(ys)); sw = (max(xs)-min(xs))*sc
    v = W[w]; wh = sh*0.36; wc = wh/(v['y1']-v['y0']); ww = (v['x1']-v['x0'])*wc; gap = sh*0.3
    x0 = (1280 - (sw + gap + ww))/2; y0 = (720 - sh)/2
    d = S[s]['d'] if isinstance(S[s]['d'], str) else ' '.join(S[s]['d'])
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#08090a"/><g transform="translate({x0},{y0}) scale({sc}) translate({-min(xs)},{-min(ys)})"><path d="{d}" fill="#f4f5f7" fill-rule="evenodd"/></g><g transform="translate({x0+sw+gap},{y0+(sh-wh)/2}) scale({wc}) translate({-v["x0"]},{-v["y0"]})"><path d="{v["d"]}" fill="#f4f5f7" fill-rule="evenodd"/></g></svg>'
    open(O + '_end.svg', 'w').write(svg); subprocess.run(['rsvg-convert', O + '_end.svg', '-o', out], check=True)
for k in (sys.argv[1:] or FIN):
    fr = R + f'anim-{k}/'
    if not os.path.exists(fr + '044.png'): print('no frames', k); continue
    end = O + f'_end-{k}.png'; endframe(k, end)
    da = 44/14 + 0.7; off = da - 0.9
    fc = f"[0:v]scale=1280:720:flags=lanczos,framerate=fps=30,tpad=stop_mode=clone:stop_duration=0.7,settb=1/30,format=yuv420p[a];[1:v]fps=30,settb=1/30,format=yuv420p[b];[a][b]xfade=transition=fade:duration=0.9:offset={off:.2f}[v]"
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '14', '-i', fr + '%03d.png', '-loop', '1', '-t', '3.6', '-i', end, '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', O + f'reveal-{k}.mp4'], check=True)
    from PIL import Image
    Image.open(fr + '044.png').convert('RGB').resize((1280, 720), Image.LANCZOS).save(O + f'reveal-{k}.jpg', quality=84)
    for i, f in enumerate(('008', '020', '044')):
        Image.open(fr + f + '.png').convert('RGB').save(O + f'sb-{k}-{i}.jpg', quality=82)
    Image.open(end).convert('RGB').resize((640, 360), Image.LANCZOS).save(O + f'sb-{k}-3.jpg', quality=82)
    print('motion', k, os.path.getsize(O + f'reveal-{k}.mp4')//1024, 'KB')
