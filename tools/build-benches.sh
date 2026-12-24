#!/bin/sh
set -eu
[ "$#" -gt 0 ] || set -- pulse distance gate timer booth dial platter touch lid door
for id in "$@"; do
  [ -n "$id" ] || continue
  blender -b -t 2 --python-exit-code 1 -P tools/models.py -- "$id"
done
node tools/pack.mjs
