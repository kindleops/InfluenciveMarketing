# JSON of the cartographer -> src/components/optic/market/cities.ts
import json,os,re
S='/work/ascervon/work/cities/'; P='/work/ascervon-site/public/optic/cities/'
ORDER='new-york boston philadelphia washington-dc chicago minneapolis dallas houston miami atlanta charlotte los-angeles san-francisco san-diego seattle phoenix denver'.split()
n=lambda v: ('%.1f'%v).rstrip('0').rstrip('.')
q=lambda s: json.dumps(s,ensure_ascii=False)
LAND=re.compile(r'Mountain|Range|Valley|Desert|Hill|Plain|Foothill|Peninsula|Island|Sierra')
geo=dict((m[0],(float(m[2]),float(m[1]))) for m in re.findall(r'"([a-z-]+)": \{[^}]*?"lat": ([-\d.]+),\s*"lon": ([-\d.]+)',open('/work/ascervon-site/src/content/geo.ts').read()))
def view(v):
    r=v.get('road') or {}
    o=[]
    if v.get('horizon'): o.append('horizon: '+n(v['horizon']))
    o.append('alt: '+q(v['alt'].replace(' — ',', ')))
    if r.get('x') is not None and 0<r['x']<100 and 0<r['y']<100: o.append('road: [%s, %s, %s]'%(n(r['x']),n(r['y']),q(r.get('side') or 'right')))
    for g in ('towns','waters','areas'):
        if g=='areas' and v.get('horizon'): continue
        if g=='waters' and v.get('horizon'): continue
        L=[t for t in v.get(g,[]) if t.get('in') and 0<t['x']<100 and 0<t['y']<100]
        if L or g=='towns': o.append(g+': { '+', '.join('%s: [%s, %s]'%(q(t['name']),n(t['x']),n(t['y'])) for t in L)+' }')
    return '{ '+', '.join(o)+' }'
out=['''/*
 * The photographs of the city pages, as data. Each city has three pictures in
 * public/optic/cities/<slug>: dusk-wide (2400 x 1350), dusk-tall (1100 x 1600)
 * and day (1600 x 2000, north up). The positions are percent of each picture,
 * from the coordinates the camera projected. A new city is one more entry
 * here, its line in closing.ts and its market entry; nothing else.
 */

export type Side = "right" | "left" | "above" | "below";
export type Spots = Record<string, [x: number, y: number]>;
export type View = { alt: string; horizon?: number; road?: [x: number, y: number, side: Side]; towns: Spots; waters?: Spots; areas?: Spots };
export type Dusk = View & { horizon: number };
export type City = { road: string; wide: Dusk; tall: Dusk; day: View };

export const CITIES: Record<string, City> = {''']
import numpy as np
def homography(d,k,lon,lat):
    """The city itself on a dusk picture that does not name it: from the towns that are on both sheets."""
    day={x['name']:x for x in d['day']['towns']}
    P=[((day[t['name']]['x'],day[t['name']]['y']),(t['x'],t['y'])) for t in d[k]['towns'] if t.get('x') is not None and t['name'] in day and day[t['name']].get('x') is not None and -20<t['x']<120 and t['y']<100]
    b=d['day']['bounds']; me=((lon-b['west'])/(b['east']-b['west'])*100,(b['north']-lat)/(b['north']-b['south'])*100)
    def solve(Q):
        A=[]
        for (x,y),(u,v) in Q: A+=[[x/100,y/100,1,0,0,0,-u*x/1e4,-u*y/1e4,-u/100],[0,0,0,x/100,y/100,1,-v*x/1e4,-v*y/1e4,-v/100]]
        h=np.linalg.svd(np.array(A))[2][-1].reshape(3,3)
        def f(p): w=h@np.array([p[0]/100,p[1]/100,1]); return w[0]/w[2]*100,w[1]/w[2]*100
        return f
    if len(P)<6: return None,99
    err=max(np.hypot(*(np.array(solve(P[:i]+P[i+1:])(P[i][0]))-P[i][1])) for i in range(len(P)))
    return solve(P)(me),err
miss=[]
# places for the road's name chosen by eye, where the given one is cut off on a 16:10 screen
ROADS={('boston','wide'):(85,82.6,'left'),('atlanta','tall'):(67.9,82.1,'below'),('washington-dc','tall'):(69.8,79.1,'below'),('washington-dc','wide'):(53,74.1,'below'),('minneapolis','tall'):(50.9,75.3,'right'),('san-diego','tall'):(67.5,85.5,'right'),('san-diego','wide'):(73.7,86.4,'left')}
for s in ORDER:
    f=S+s+'.json'
    ok=os.path.exists(f) and all(os.path.exists(P+s+'/'+k+'.'+e) for k in('dusk-wide','dusk-tall','day') for e in('avif','webp'))
    if not ok: miss.append(s); continue
    d=json.load(open(f))
    for k in('wide','tall'):
        r=d[k].get('road') or {}
        if (s,k) in ROADS: d[k]['road']=dict(r,x=ROADS[s,k][0],y=ROADS[s,k][1],side=ROADS[s,k][2])
        elif r.get('x') is not None and (r['x']>86 or r['x']<(48 if k=='wide' else 12)): print('road name near an edge',s,k,r)
    w=[x for x in d['day'].get('waters',[]) if LAND.search(x['name'])]
    d['day']['waters']=[x for x in d['day'].get('waters',[]) if x not in w]; d['day'].setdefault('areas',[]).extend(w)
    N=[x['name'] for x in d['day']['towns']]; nm=d['name'].split('–')[0].split(',')[0]
    if nm not in N and not set(N)&{'Manhattan','The Loop','Center City'} and s in geo and 'bounds' in d['day']:
        b=d['day']['bounds']; lon,lat=geo[s]; d['day']['towns'].insert(0,{'name':nm,'in':True,'x':(lon-b['west'])/(b['east']-b['west'])*100,'y':(b['north']-lat)/(b['north']-b['south'])*100}); print('added',s,nm,d['day']['towns'][0])
        for k in('wide','tall'):
            at,err=homography(d,k,lon,lat); print('  dusk',k,at,'worst leave-one-out',err)
            if at and err<3 and 0<at[0]<100: d[k]['towns'].insert(0,{'name':nm,'in':True,'x':float(at[0]),'y':float(at[1])})
    out.append('  %s: {\n    road: %s,\n    wide: %s,\n    tall: %s,\n    day: %s,\n  },'%(q(s) if '-' in s else s,q(d['road']),view(d['wide']),view(d['tall']),view(d['day'])))
out.append('};\n')
open('/work/ascervon-site/src/components/optic/market/cities.ts','w').write('\n'.join(out))
print('missing',miss)
