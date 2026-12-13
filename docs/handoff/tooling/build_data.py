import json,glob,re,os
P='/tmp/claude-0/s/113331520387/scratchpad/p2'
routes=json.load(open(P+'/routes.json'))
res=json.load(open(P+'/shots/results.json'))
def slug(r): return 'home' if r=='/' else re.sub(r'[^A-Za-z0-9]+','_',r.lstrip('/')).strip('_') or 'home'
M={}
for x in res:
    m=x.get('measure') or {}
    M.setdefault(x['route'],{})[x['view']]={'status':x.get('status'),'lcp':x.get('lcp'),'cls':x.get('cls'),'js':x.get('jsKB'),'req':x.get('requests'),'ovf':x.get('overflow'),
      'cards':m.get('cards'),'glass':m.get('glass'),'radial':m.get('radial'),'pills':m.get('pills'),'eyebrows':m.get('eyebrows'),'shadows':m.get('shadows'),'words':m.get('words'),'height':m.get('height'),'title':x.get('title'),'h1':(m.get('h1') or [''])[0] if m.get('h1') else ''}
S={};pods={}
for f in sorted(glob.glob(P+'/score/pod*.json')):
    pod=os.path.basename(f)[:-5]
    for e in json.load(open(f)):
        S[e['route']]=dict(pod=pod,total=e['total'],verdict=e['verdict'],scores=e['scores'],concept=e.get('concept',''),
          strengths=e.get('strengths',[])[:5],weaknesses=e.get('weaknesses',[])[:5],changes=e.get('changes',[])[:6],direction=e.get('direction',''),
          typography=e.get('typography',''),mobile=e.get('mobile',''),credibility=e.get('credibility',''),
          ai=[{'p':a.get('pattern',''),'n':a.get('note','')} for a in e.get('ai_indicators',[])[:8]])
        pods.setdefault(pod,0);pods[pod]+=1
out=[]
seen=set()
for r in routes:
    rt=r['route']
    if rt in seen or rt=='/loc>': continue
    seen.add(rt)
    s=slug(rt)
    img='s/'+s+'.jpg' if os.path.exists(P+'/studio/s/'+s+'.jpg') else None
    out.append(dict(route=rt,key=s,family=r['family'].replace('top:','page:'),tier=r['tier'],auth=r.get('auth'),img=img,m=M.get(rt,{}),score=S.get(rt)))
# reviewed entries that are not routes (global / family)
for rt,sc in S.items():
    if rt not in seen:
        out.append(dict(route=rt,key=slug(rt),family='review',tier='review',auth=None,img=None,m={},score=sc))
podmd={}
for f in sorted(glob.glob(P+'/score/pod*.md')):
    podmd[os.path.basename(f)[:-3]]=open(f).read()
recs=sorted(os.path.basename(x) for x in glob.glob(P+'/studio/v/*.mp4'))
SENS=re.compile(r'credential|public repo|repository is public|exposure',re.I)
def scrub(v):
    if isinstance(v,str):
        return '[security detail kept on the private security desk]' if SENS.search(v) else v
    if isinstance(v,list): return [scrub(x) for x in v]
    if isinstance(v,dict): return {k:scrub(x) for k,x in v.items()}
    return v
out=scrub(out)
for o in out:
    if 'readiness' in o['key']: o['img']=None
podmd={k:'\n'.join(('- [security detail kept on the private security desk]' if SENS.search(l) else l) for l in v.split('\n')) for k,v in podmd.items()}
json.dump(dict(routes=out,pods=podmd,recordings=recs),open(P+'/studio/data.json','w'),separators=(',',':'))
print(len(out),'routes;',sum(1 for o in out if o['score']),'scored;',pods,'recs',len(recs), os.path.getsize(P+'/studio/data.json')//1024,'KB')
