"""Two scenes with one place in the queue. The jobs are the lines of work/still/_lm_jobs<n>.txt, "scene wide sketch a=1 tag=b", read one by one; it ends when no line is left.
run.sh scenes/still_solution-lead-generation_batch.py <n>"""
import sys, runpy, traceback, time
F = "/work/ascervon/work/still/_lm_jobs%s.txt" % sys.argv[1]
while True:
    L = [l.strip() for l in open(F) if l.strip()]
    if not L: break
    open(F, "w").write("\n".join(L[1:]) + "\n"); q = L[0].split(); print("JOB", L[0], flush=True); t = time.time()
    sys.argv = ["scenes/still_%s.py" % q[0], *q[1:]]
    try: runpy.run_path(sys.argv[0], run_name="__main__")
    except Exception: traceback.print_exc()
    print("DONE %.0f s" % (time.time() - t), flush=True); sys.stderr.flush()
print("END", flush=True)
