"""Runs the jobs that stand in a text file when its turn in the queue comes: run.sh scenes/still_saas-key_batch.py jobs.txt ; a line: <id> wide sketch key=value …"""
import sys, runpy, traceback
from lib import still as T
jobs = [l.split() for l in open(sys.argv[1]).read().splitlines() if l.strip() and not l.startswith("#")]
for a in jobs:
    for d in (T._FACES, T._GLYPHS, T.PROFILES, T.CUTS, T.RAW): d.clear()
    sys.argv = ["scenes/still_%s.py" % a[0], *a[1:]]
    try: print("==", *a); runpy.run_path(sys.argv[0], run_name="__main__")
    except Exception: traceback.print_exc()
print("=== DONE")
