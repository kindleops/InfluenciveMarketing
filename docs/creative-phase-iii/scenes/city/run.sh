#!/bin/bash
# run.sh <script.py> args...   gentle on the shared machine: waits for memory, three threads, low priority, prints peak memory
cd "$(dirname "$0")"; for i in $(seq 60); do [ "$(free -m | awk 'NR==2{print $7}')" -gt 2200 ] && break; sleep 10; done
export OMP_NUM_THREADS=3 OPENBLAS_NUM_THREADS=2 NUMBA_NUM_THREADS=3
nice -n 15 ../venv/bin/python -c "
import sys,runpy,resource
sys.argv=sys.argv[1:]; runpy.run_path(sys.argv[0],run_name='__main__'); print('peak MB',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024)" "$@"
