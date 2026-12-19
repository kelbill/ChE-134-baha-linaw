#!/bin/bash
# usage: stills.sh t1 t2 ... (seconds) -> cache/stills2/tNNN.jpg, one bundle
cd "$(dirname "$0")/remotion"
npx remotion bundle --out-dir=../cache/rbundle >/dev/null 2>&1 || { echo bundle failed; exit 1; }
for t in "$@"; do
  f=$(python -c "print(round($t*30))")
  npx remotion still ../cache/rbundle Pitch ../cache/stills2/t$(printf %06.2f $t).jpg --frame=$f --props='{"audio":false}' --scale=0.5 2>&1 | grep -iE "^.{0,20}error|cue not found" | head -3
done
