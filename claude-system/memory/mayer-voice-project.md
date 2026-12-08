---
name: mayer-voice-project
description: "মায়ের ৩৭টা ভয়েস মেসেজ" 6-min 2D cartoon (shorts/mayer-voice) built on Ferar Ticket rig; how to re-render, render gotchas
metadata:
  type: project
---

"মায়ের ৩৭টা ভয়েস মেসেজ" is the first episode of the weekly Thursday cartoon slot. Built 7–8 Dec 2026 in `shorts/mayer-voice/ep1`.

**Setup:**
- Script: `script.md`. Lines: `ep1/lines.json`.
- Roles live in `voices.json` and reuse voices already in the account:
  - sohel = Sabbir
  - rumana = Israt
  - ma = Farzana
  - kamal = Rakib
  - narrator = Amin
- The phone voice-message lines were given a phone EQ in `ep1/lines/`. The originals are in `lines_raw/`.

**Pipeline** (local copies in `mayer-voice/tools`; `node_modules` is a junction to ferar-ticket's):
1. `tts_lines`
2. `assemble.py`. It adds extra scene holds (the HOLD dict) to reach about 6:08.
3. `ep_audio`
4. `mix`
5. `tools/render_all.ps1` renders 4 parallel resumable chunks.
6. `finish.sh`

Web code: `ep1/web/base.js` (helpers copied from Ferar Ep3) plus `shots.js` (shots, cast, phone UI, `drawThumb`). After every edit, regenerate main.js:
```
cat base.js shots.js > main.js && sed -i "2s/drawHead, CAST }/drawHead, CAST, cup }/" main.js
```

**Gotchas:**
- **Browser:** Playwright browser launches fail from the Bash tool ("spawn UNKNOWN" / Permission denied). Run renders through the PowerShell tool.
- **Edge:** Edge (msedge channel) works from PowerShell.
- **Bindi:** the rig draws a bindi for `hair: 'bun'`. Set `noDot: true` on Muslim-family characters; the fix is in `ep1/web/rig.js` line 83.

**Status (8 Dec 2026):** uploaded as https://youtu.be/CplUA3pKVa0 and scheduled for Fri 11 Dec 2026 09:00 GMT (3 PM BD), in playlist প্রবাসীর গল্প. Upload package: `youtube/upload-mayer-37-voice.md`.

**Audio fix (8 Dec):** remixed with luggage/tools/mix2.py (−14 LUFS) and re-uploaded as CplUA3pKVa0. The old upload was deleted with user OK. The final file is `out/Mayer-37-Voice-v2.mp4`.

Related: [[weekly-cartoon-story-slot]], [[ferar-ticket-series]].
