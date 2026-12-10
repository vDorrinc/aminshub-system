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
