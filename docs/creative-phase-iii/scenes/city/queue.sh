#!/bin/bash
# queue.sh : finals one after another; append a slug to out/finals.txt, "end" stops it
cd "$(dirname "$0")"; touch out/finals.txt; n=1
while :; do c=$(sed -n ${n}p out/finals.txt); [ -z "$c" ] && { sleep 3; continue; }; [ "$c" = end ] && exit; ./fin.sh $c > out/final-$c.log 2>&1; n=$((n+1)); done
