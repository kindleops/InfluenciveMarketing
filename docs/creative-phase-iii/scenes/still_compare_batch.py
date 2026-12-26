"""Several finals of still_compare in one place of the finals' queue: run.sh scenes/still_compare_batch.py tall final page-a page-b …"""
import sys, runpy, traceback
_, kind, q, *pages = sys.argv
for p in pages:
    sys.argv = ["scenes/still_compare.py", kind, q, "spp=36", "page=" + p]
    try: runpy.run_path("scenes/still_compare.py", run_name="__main__")
    except Exception: traceback.print_exc()
