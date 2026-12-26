cd /work/ascervon/geo/city
for c in "$@"; do ./final.sh $c wide > out/final-$c-wide.log 2>&1; done; for c in "$@"; do ./final.sh $c tall day > out/final-$c.log 2>&1; done
