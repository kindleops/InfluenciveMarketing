#!/bin/bash
# final.sh <slug> [wide] [tall] [day] : the pictures at full size (under the shared lock), then AVIF and WebP into the site.
cd "$(dirname "$0")"; S=/work/ascervon; c=$1; shift; K="${*:-wide tall day}"; O=/work/ascervon-site/public/optic/cities/$c; L=$S/render/.lockF
enc(){ Q="60 55 50 46 42 38"; [ $1 = day ] && Q="50 45 41 38"; for q in $Q; do nice -n 15 node $S/tools/img.mjs out/$c/$1.png $O/$1 --w $2 --avif $q --webp ${4:-80}; [ $(stat -c%s $O/$1.avif) -le $(($3*1024)) ] && break; done; echo "$1 avif quality $q"; }
for k in $K; do case $k in
 wide) flock $L ./run.sh dusk.py $c wide 2400 out/$c/dusk-wide.png; enc dusk-wide 2400 170;;
 tall) flock $L ./run.sh dusk.py $c tall 1100 out/$c/dusk-tall.png; enc dusk-tall 1100 90;;
 day) flock $L ./run.sh day.py $c 1600 out/$c/day.png; enc day 1600 180;; esac; done
