#!/bin/bash
# frames.sh video prefix t1 t2 ...
v=$1; pre=$2; shift 2
for t in "$@"; do ffmpeg -loglevel error -y -ss $t -i $v -frames:v 1 frames/$pre-$(printf '%06.2f' $t).png; done
