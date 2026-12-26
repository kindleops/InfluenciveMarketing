#!/bin/bash
# clean.sh <slug> : the arrays of an approved city; keeps street files, table and pictures
cd "$(dirname "$0")"; [ -n "$1" ] && [ -d data/$1 ] && rm -f data/$1/{dem,lum,water}*.npz data/$1/{lights,roads}.npz data/$1/lit*
