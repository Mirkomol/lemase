#!/bin/sh
set -eu
for id in pulse alternate chase distance parking; do
  blender -b -t 2 --python-exit-code 1 -P tools/models.py -- "$id"
done
node tools/pack.mjs
for pair in pulse:fade pulse:beacon alternate:clocks chase:binary chase:bounce; do
  for ext in glb webp; do
    cp "public/models/${pair%:*}.$ext" "public/models/${pair#*:}.$ext"
  done
done
