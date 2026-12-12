#!/usr/bin/env bash
cd "/c/Meftahul Amin/shorts/work-permit-5"
id=$1; name=$2; out="clips/$name.mp4"; [ -s "$out" ] && exit 0
tmp="$TEMP/wpdl_$id.mp4"
for t in 1 2 3; do
  curl -sL -A "Mozilla/5.0" --connect-timeout 20 --speed-limit 50000 --speed-time 30 --max-time 240 -o "$tmp" "https://www.pexels.com/download/video/$id/" && [ -s "$tmp" ] && break
done
ffmpeg -v error -y -t 10 -i "$tmp" -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30" -an -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p "$out" < /dev/null && echo "ok $name" || echo "FAIL $name"
rm -f "$tmp"
