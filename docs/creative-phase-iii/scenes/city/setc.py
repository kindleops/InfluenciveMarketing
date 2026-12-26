"""setc.py <slug> key=<json> ...   changes the table (dotted keys: light.lamp=1.2e-4), keeps it readable; key=- deletes"""
import json,sys,re,os
d=os.path.dirname(os.path.abspath(__file__)); T=json.load(open(d+"/cities.json")); c=T[sys.argv[1]]
for a in sys.argv[2:]:
    k,v=a.split("=",1); p=k.split("."); o=c
    for q in p[:-1]: o=o.setdefault(q,{})
    if v=="-": o.pop(p[-1],None)
    else: o[p[-1]]=json.loads(v)
s=json.dumps(T,ensure_ascii=False,indent=1)
f=lambda m: "["+", ".join(x.strip() for x in m.group(1).split("\n") if x.strip()).replace(",,",",").replace(", ,",",")+"]"
s=re.sub(r"\[([^\[\]{}]*)\]",lambda m:"["+re.sub(r"\s*\n\s*"," ",m.group(1)).strip()+"]",s); json.loads(s); open(d+"/cities.json","w").write(s)
