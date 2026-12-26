#!/bin/bash
# Two lanes on this machine: previews (one at a time, quick) and final frames (one at a time, in the gaps). Usage: run.sh scene.py [args…]
D=/work/ascervon/render
free() { flock -n "$1" true; }
behind() { grep -c -- "->.*:$(stat -c %i "$1") " /proc/locks; }
# two preview lanes, so a long proof does not hold up every sketch: the free one, or the one with fewer jobs behind it
P=$D/.lock
if ! free "$P"; then
  if free "$D/.lock2" || [ "$(behind "$D/.lock2")" -lt "$(behind "$P")" ]; then P=$D/.lock2; fi
fi
L=$P; N=3
for a in "$@"; do if [ "$a" = final ]; then L=$D/.lockS; N=-5; fi; done
for a in "$@"; do case "$a" in crop=*) L=$P; N=3;; esac; done
# a preview takes the final frames' lane when nobody uses it
[ "$L" = "$P" ] && free "$D/.lockS" && L=$D/.lockS
exec flock $L nice -n $N env PYTHONPATH=$D $D/venv/bin/python -I -c "import sys; sys.path.insert(0,'$D'); sys.argv=sys.argv[1:]; import runpy; runpy.run_path(sys.argv[0], run_name='__main__')" "$@"
