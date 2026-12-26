import sys, math
sys.argv=["x","wide","sketch"]
src=open("/work/ascervon/render/scenes/still_capabilities-gauges.py").read().split("OUT = ")[0]
exec(src)
for sol in ("MANIFOLD","EXACT"):
  for ch in (.004,.0025,.0015):
    p.chf=ch; p.sol=sol; T._GLYPHS.clear()
    for n,w in (("Analytics",.30),("Intelligence",.285),("Automation",.265),("Brand",.46)):
        o=gauge(n,w); me=o.data; ups=[(f.area,f.material_index) for f in me.polygons if f.normal.z>.99 and f.center.z>-.001]
        top=sum(a for a,_ in ups); names=[m.name if m else None for m in me.materials]
        bad=sum(a for a,m in ups if names[m]=="fill"); low=sum(f.area for f in me.polygons if f.normal.z>.99 and names[f.material_index]=="fill" and f.center.z<-.001)
        print("P",sol,ch,n,round(top,4),"fill on top",round(bad,5),"floor",round(low,5),"faces",len(me.polygons), "nonmanifold", sum(1 for e in me.edges if e.is_loose))
