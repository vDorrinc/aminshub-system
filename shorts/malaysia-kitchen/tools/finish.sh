#!/usr/bin/env bash
# Encode frames + mix -> mp4, then QA.   bash finish.sh "Title Of Short"
# The mix is used as-is (no loudnorm / compression) so the voice : music : sfx ratio from mix.py is preserved.
set -e; T="${1:-short}"; F="out/${T// /-}.mp4"; mkdir -p out
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix_master.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$F"
ffprobe -v error -show_entries format=duration -show_entries stream=codec_name,width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"
ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af "volumedetect" -vn -f null - 2>&1 | grep -E "mean_volume|max_volume"
ffmpeg -v error -y -i "$F" -vf "fps=1,scale=180:-1,tile=10x5" -frames:v 1 out/qa_sheet.jpg; echo "$F"
