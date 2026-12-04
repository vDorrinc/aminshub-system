#!/usr/bin/env bash
cd "/c/Meftahul Amin/shorts/nz"
while read id name; do
  [ -z "$id" ] && continue
  out="clips/$name.mp4"; [ -s "$out" ] && continue
  tmp="$TEMP/nzdl_$id.mp4"
  curl -sL -A "Mozilla/5.0" --max-time 300 -o "$tmp" "https://www.pexels.com/download/video/$id/" || { echo "FAIL dl $id"; continue; }
  ffmpeg -v error -y -t 10 -i "$tmp" -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30" -an -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p "$out" < /dev/null || echo "FAIL enc $id"
  rm -f "$tmp"; echo "ok $name $(du -h "$out" | cut -f1)"
done < work/clips.txt
echo DONE
