"""For the industry worlds: everything that has no light group of its own belongs to the night; one render, one pass per lamp; each pass saved as exactly what it adds on the screen."""
def rest():
    for o in bpy.data.objects:
        if not o.lightgroup: S.group(o, "env")
    S.world_group("env")
def passes(j, st, names):
    import os, json
    out = j.path[:-4]; bpy.context.view_layer.update(); res = S.render_groups(out); S.light_passes(res, ["env"], names, out); S.develop(sum(res[g] for g in ["env"] + names if g not in DAYLIGHT), out + ".all.png"); print("saved", out)
