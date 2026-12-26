# mux + loudness: run from project folder after render and mix
set -e
M=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
I=$(echo "$M"|python -c "import json,sys;j=json.load(sys.stdin);print(f\"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}\")")
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -color_range tv -vf "scale=in_range=auto:out_range=tv" -af "loudnorm=I=-14:TP=-1.5:LRA=9:$I,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart out/dubo_hotel_test.mp4
ffmpeg -hide_banner -i out/dubo_hotel_test.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:|Duration"
