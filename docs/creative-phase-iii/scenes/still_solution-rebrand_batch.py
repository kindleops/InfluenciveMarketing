"""Several scenes with one place in the queue: run.sh scenes/still_solution-rebrand_batch.py "id wide sketch a=1" "id2 tall proof" …"""
import sys, runpy, traceback
for a in sys.argv[1:]:
    q = a.split()
    if q == ["final"]: continue      # a bare word for run.sh: this batch belongs in the finals' lane
    sys.argv = ["scenes/still_solution-%s.py" % q[0], *q[1:]]
    try: runpy.run_path(sys.argv[0], run_name="__main__")
    except Exception: traceback.print_exc()
