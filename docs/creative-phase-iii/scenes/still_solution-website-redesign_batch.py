"""jobs of both scenes with one place in the queue: run.sh …_batch.py "w|wide sketch a=1" "m|tall sketch" """
import sys, runpy, traceback
from lib import still as T
N = {"w": "website-redesign", "m": "lower-acquisition-cost"}
for a in [q for q in sys.argv[1:] if "|" in q]:
    k, q = a.split("|"); s = f"scenes/still_solution-{N[k]}.py"; sys.argv = [s, *q.split()]; [getattr(T, n).clear() for n in ("_FACES", "_GLYPHS", "PROFILES", "CUTS", "RAW")]
    try: runpy.run_path(s, run_name="__main__")
    except Exception: traceback.print_exc()
