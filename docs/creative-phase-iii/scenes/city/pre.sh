#!/bin/bash
# pre.sh <slug> : prepare.sh and then the three small previews, on one sheet out/<slug>/pre.png
cd "$(dirname "$0")"; c=$1; [ "$2" = again ] || ./prepare.sh $c || exit 1
./run.sh dusk.py $c wide 800 out/$c/p1.png; ./run.sh dusk.py $c tall 550 out/$c/t1.png; ./run.sh day.py $c 640 out/$c/d1.png; echo READY $c
