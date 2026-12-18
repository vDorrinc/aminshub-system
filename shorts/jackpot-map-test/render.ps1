# Operation Jackpot map test (lemo-opuscar, 3D Map Explainer). Map data first: tools/fetch_prep.py, tools/river.py
$f=$PSScriptRoot; Set-Location "$HOME\lemo-opuscar"
node core/render/video.mjs $f --fps 24 --workers 2 --size 1080x1920 --out "$f\out\video.mp4"
