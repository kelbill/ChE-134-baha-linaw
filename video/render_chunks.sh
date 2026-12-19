#!/bin/bash
# usage: render_chunks.sh  -> cache/picture_v2.mp4 (video only), rendered in resumable chunks
cd "$(dirname "$0")/remotion"
npx remotion bundle --out-dir=../cache/rbundle >/dev/null 2>&1 || { echo bundle failed; exit 1; }
TOTAL=8882; STEP=1500; mkdir -p ../cache/chunks; : > ../cache/chunks/list.txt
for ((a=0; a<TOTAL; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=c_$(printf %05d $a).mp4
  echo "file '$f'" >> ../cache/chunks/list.txt
  [ -s ../cache/chunks/$f ] && { echo "skip $f"; continue; }
  for try in 1 2; do
    npx remotion render ../cache/rbundle Pitch ../cache/chunks/$f --frames=$a-$b --codec=h264 --crf=18 --muted \
      --props='{"audio":false}' --concurrency=3 --offthreadvideo-cache-size-in-bytes=3000000000 > ../cache/chunks/$f.log 2>&1 && break
    echo "retry $f"; sed 's/\x1b\[[0-9;]*m//g' ../cache/chunks/$f.log | grep -m2 -iE "An error occurred|Compositor error"
  done
  [ -s ../cache/chunks/$f ] && echo "done $f" || { echo "FAILED $f"; exit 1; }
done
FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
"$FF" -v error -y -f concat -safe 0 -i ../cache/chunks/list.txt -c copy ../cache/picture_v2.mp4 && echo CONCAT OK
