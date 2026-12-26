#!/bin/bash
# prepare.sh <slug> : loads the public data of one city and builds its ground and lamps (about 2 to 4 minutes). Safe to repeat.
cd "$(dirname "$0")"; rm -f data/$1/{dem,lum,water}*.npz data/$1/{roads,lights}.npz data/$1/lit*; ./run.sh fetch.py $1 && ./run.sh prep.py $1 && ./run.sh lights.py $1
