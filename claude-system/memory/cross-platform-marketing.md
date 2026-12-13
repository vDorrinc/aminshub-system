---
name: cross-platform-marketing
description: User wants every YouTube video marketed on all platforms (Facebook live; Quora, Pinterest, X, Reddit next) using the Facebook system as template; playbook youtube/cross-platform-marketing-system.md
metadata:
  type: project
---

On 10 Dec 2026 the user asked that the whole Facebook marketing system be kept as the template for marketing Amin's Hub YouTube videos on every platform: **Quora, Pinterest, X, Reddit**, plus any added later. Quora was started first, the same day.

The playbook is **`youtube/cross-platform-marketing-system.md`**. Read it before any platform work. It covers:
- core rules
- the weekly loop: assets → draft file → approval → Chrome posting/scheduling → link → engage → Monday metrics
- the asset factory: `shorts/fb-reels/make_reel.py` + `clips.json`, run from PowerShell
- the >10MB chunk-upload trick
- a per-platform table
- a new-platform checklist

**Why:** Facebook alone isn't enough reach. The user wants one repeatable system across platforms.

**How to apply:**
- For each new platform:
  1. Confirm the user's exact account first, and save it in memory.
  2. Verify that platform's link and self-promotion rules at the time. The [A] items in the playbook are unverified.
  3. Write `youtube/<platform>-growth-plan.md`.
  4. Draft the first batch and get approval.
- The user signs in themselves. Get approval before posting.
- Never put a link where the platform punishes it; on Facebook it goes in the first comment.

Facebook specifics: [[facebook-page-posting]]. Related: [[youtube-growth-manager-role]], [[comment-reply-rules]].

**Quora (started 10 Dec 2026):**
- Account: quora.com/profile/Amins-Hub ("Amin's Hub"). Credential + description added 10 Dec with user OK: "Bangla YouTube creator (Amin's Hub), Bangladeshi in the UK" (credential max 60 chars). On the post-answer credential dialog, pick this credential. Answer in English, saying the video is in Bangla.
- 10 Dec: deleted the old 2023 "How do I sell on Amazon from Bangladesh?" answer (user OK). It can be restored from the Quora edit log.
- Posted 10 Dec, both linking https://youtu.be/6gE1jMOglL0:
  - "Is the UK care worker visa still open or closed?"
  - "How do I apply as a caregiver to Japan?"
- Held for 17 Dec, after the Lalbagh release: the Lalbagh tunnel answer in `youtube/quora-batch1-drafts.md`.
- Finding questions: Quora search needs short keywords. Read the results from the DOM: links whose text ends in "?". A fetch() of the search page returns nothing.
- Editor gotchas:
  - Typing a long answer freezes the tab for about 2 min. Just wait; it finishes.
  - Typing "1. " starts an auto list, so type later items WITHOUT numbers. Otherwise you get "2. 2.". Fix: Home + Delete x3.
  - Pasted URLs turn into page-title links.
  - After Post, a "Choose answer credential" dialog opens. Choose the profile credential, then Done.

**Pinterest (started 13 Dec 2026):**
- Account: business account "Amin's Hub", uk.pinterest.com/aminshub (hub: uk.pinterest.com/business/hub/). 22 followers, 8 monthly views. Old boards don't match the channel.
- Pin images: `shorts/pinterest/make_pins.py` + `pins.json` → `shorts/pinterest/out/<id>.jpg`, 1000×1500. Layout: brand green/gold, logo on a white circle, label pill, Bangla headline, framed thumbnail, English subline, "Watch on YouTube" pill. Run from PowerShell.
- The link goes on the pin itself. Use English + Bangla keywords in the title and description.
- Batch 1 draft: `youtube/pinterest-batch1.md` (2 new boards + 3 pins), waiting for approval.
- 13 Dec: weekly distribution plan format = `youtube/distribution-14-20-dec.md` (pillars, repurposing map, calendar, per-platform copy, community guide, metrics). Lalbagh video is Private (moved to Bangla Orbit), the FB 17 Dec Lalbagh post was swapped to the visa-check post on 13 Dec (MSwnp0837eU), and the Quora Lalbagh answer is cancelled. X and Reddit still have no accounts.
- 14 Dec: Pinterest batch 1 is live: 2 boards (Bangla Cartoon Stories | প্রবাসীর গল্প; Work Abroad Guide | বিদেশে চাকরি ও ভিসা) and 3 pins. Pin flow: uk.pinterest.com/pin-creation-tool/ → file_upload on the "File Upload" input → Title / Describe / Add a link (find refs) → Board dropdown → "Create board" in the dropdown → Publish. Third Quora answer posted (migrant workers away from parents, মায়ের ভয়েস link). Business Suite composer: "Share to Facebook story" is on by default.
