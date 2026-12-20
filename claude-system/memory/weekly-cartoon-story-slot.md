---
name: weekly-cartoon-story-slot
description: "Every Friday 3 pm Bangladesh time (09:00 GMT) one cartoon story goes public on Amin's Hub (playlist প্রবাসীর গল্প); thumbnail style = bold Bangla text left + red block, characters right"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-09T20:08:18.767Z
---

**Update 20 Dec 2026:** the user moved the 25 Dec cartoon "মালয়েশিয়ার রান্নাঘর" to Bangla Orbit (yGqbjkkDr24, scheduled Fri 25 Dec 14:00 GMT = 8 pm BD) and wants a new immigration video in its Amin's Hub slot. The Amin's Hub copy jK9fn6xRFBM is Private.
- A moved cartoon must be rebranded first: corner label and end card say the channel name (`ep1/web-bo` is the বাংলা অরবিট version).
- Shorts cut from a moved story link to the old video ID, so check their descriptions too.
- Not decided: whether future cartoon stories also go to Bangla Orbit. Ask.

On 8 Dec 2026 the user moved the weekly cartoon slot to **every Friday at 3:00 PM Bangladesh time**. Studio has no Dhaka zone, so schedule it as **09:00 GMT**. It replaces the Thursday 6 PM slot set on 7 Dec.

**Weekly cadence is now 3 videos:**
- Mon long-form, 09:00 GMT
- Thu long-form, 09:00 GMT
- Fri cartoon story, 09:00 GMT

See `youtube/content-calendar-dec-2026.md`.

**Episodes and playlist:**
- First episode: "মায়ের ৩৭টা ভয়েস মেসেজ" (https://youtu.be/CplUA3pKVa0), scheduled Fri 11 Dec 2026.
- Every story goes in the public playlist **প্রবাসীর গল্প**, created 8 Dec.

**Style reference:** the user pointed to Bulbul Islam's "জানালার ওপাশের টিভি" (https://www.youtube.com/watch?v=shsa19PxaVc), an 18-minute dialect cartoon story with 1.9M views.

**Thumbnail style the user asked for.** It follows a reference image they sent: a garments-girl story.
- Left side: two or three lines of very bold Bangla text. The first lines are white with a dark outline; the last line is white on a red block.
- Right side: the cartoon characters, with emotional faces (tears, a disapproving elder).
- A small red pill label at the bottom left. Use "একটি কাল্পনিক গল্প" or "প্রবাসীর গল্প", not "বাস্তব গল্প", because our stories are fiction.
- Bright village background.

**Why:** a fixed weekly time builds returning viewers.

**How to apply:**
- Have each week's story rendered and uploaded before Friday.
- Schedule it for 09:00 GMT Friday and add it to the প্রবাসীর গল্প playlist.
- Approval rules for uploads still apply. The user authorised this schedule in advance, but they still see the final video first if time allows.
- **ElevenLabs credits:** Creator tier, resets on the 20th of each month. On 8 Dec only 11,812 characters were left. Check `/v1/user/subscription` before writing a script.

**Done so far:** 11 Dec মায়ের ৩৭টা (CplUA3pKVa0); 18 Dec ৩২ কেজির লাগেজ (R0cnkbfu8g0). Next: Fri 25 Dec story #3 "মালয়েশিয়ার রান্নাঘর".
- Built on 9 Dec in `shorts/malaysia-kitchen/ep1`, using a copy of the luggage pipeline and node_modules as a junction to ferar-ticket.
- Voices: ElevenLabs had 10.5K characters left on 9 Dec, so there was no need to wait for the reset.
- Output: out/Malaysia-Kitchen.mp4 (3:58, mix2 + limiter master at −13.8 LUFS) and thumb-ep1.jpg.
- Package: `youtube/upload-malaysia-kitchen-25-dec.md`.
- Uploaded 9 Dec as jK9fn6xRFBM, scheduled Fri 25 Dec 09:00 GMT, playlist প্রবাসীর গল্প. Pinned comment still needs user OK after it goes public.
- Cast overlays: `tupi()` and `ghomta()` helpers in its shots.js. The rig has no head cover or cap, so draw these after who().

**Retention lesson (Studio, 9 Dec):** ফেরার টিকিট Ep1 kept only 23% of viewers and Ep2 31%. Keep stories at 4–5 minutes and put the emotional hook in the first 10 seconds. The user returns to production after 20 Dec.

Related: [[luggage-32kg-project]], [[ferar-ticket-series]], [[bangla-cartoon-video-style]], [[aminshub-master-brief]], [[mayer-voice-project]].
