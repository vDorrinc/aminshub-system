---
name: ai-presenter-style
description: "7th editing style \"AI Presenter\" — AI host Amina talks to camera (lip-sync), podcast look, stacked keyword captions; character bible at shorts/ai-host/character/AMINA.md"
metadata:
  node_type: memory
  type: project
  originSessionId: 5a72c6c7-2078-4526-b0c5-68697d8f7491
  modified: 2026-12-08T15:27:53.285Z
---

On 8 Dec 2026 the user asked for AI-character talking-head videos like a Facebook reel (AI woman at a podcast mic, B&W, word-by-word stacked captions with the big keyword, 28 s). The user designs the model and supplied the master sheet for **Amina** (25–28, Bangla natural voice, documentary/storytelling, intelligent/friendly/curious).

Files: `shorts/ai-host/character/` holds `amina-reference-sheet.png`, `poses/` (30 crops) and `AMINA.md` (bible + identity lock prompt the user wrote; paste it in every generation prompt).

**Why:** the user wants a recurring AI host whose face never drifts between videos.
**How to apply:** list it as the 7th option when asking for the editing style first ([[ask-editing-style-first]]). Pipeline: script → voice (user recording or ElevenLabs) → lip-sync clips from the master portrait or sheet ingredients (vidIQ video or HeyGen) → B&W/grain grade, stacked Li Ador Noirrit captions ([[bangla-headline-font]]), audio per [[sound-design-standard]]. Quote credits before every paid run. Label every upload as synthetic content on YouTube.
