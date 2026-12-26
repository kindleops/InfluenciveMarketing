"""Several versions of a scene in one go (one start of Blender, one place in the queue):
run.sh scenes/still_many.py scenes/still_<id>.py "wide proof" "wide final crop=.4,.5,.7,.9" "tall sketch el=34"   """
import sys, runpy, traceback
_, scene, *jobs = sys.argv
for a in jobs:
    sys.argv = [scene, *a.split()]
    try: runpy.run_path(scene, run_name="__main__")
    except Exception: traceback.print_exc()
