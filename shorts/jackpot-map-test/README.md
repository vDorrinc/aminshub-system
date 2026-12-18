# Operation Jackpot: 30 s 3D Map test (Bangla Orbit, 9:16, 24 fps, no voice)
Made with lemo-opuscar, style 3D Map Explainer. Test only, not approved or uploaded.
Rebuild: `tools/fetch_prep.py <dir>` → `tools/river.py <dir>` → `mix.py <dir> <sfx-kit>` (library venv Python) → `render.ps1` → `LEMO_COLOR=bt709 sh ~/lemo-opuscar/core/render/mux.sh out/video.mp4 out/mix.wav JackpotMapTest.mp4 24 1`. Copy Li Ador Bold/SemiBold to `fonts/` first (git-ignored).
Facts: episode research report (BO_E01). Escape route and camp-to-port lines are schematic and labelled so.
Credit needed in the description: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0, contains modified Copernicus Sentinel data 2016 & 2017); elevation AWS Terrain Tiles.
Known flaw: pale square tile patches in the source imagery over north India, about 11–13 s.
