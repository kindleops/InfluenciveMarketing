#!/bin/bash
# fin.sh <slug> : lamps again (cheap), the three finals, the JSON, one line at the end
cd "$(dirname "$0")"; c=$1; ./run.sh lights.py $c && ./final.sh $c && ./run.sh places.py $c && echo FINISHED $c
