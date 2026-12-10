---
name: youtube-agent-skill-pack
description: 11 yt-* skills from GitHub Jakeschincariol/youtube-agent-skill (MIT) installed 10 Dec 2026; voice file youtube/voice.md; English-only scorers
metadata:
  node_type: memory
  type: reference
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-10T16:26:44.192Z
---

On 10 Dec 2026 the user asked to install the GitHub "youtube agent skill" pack: https://github.com/Jakeschincariol/youtube-agent-skill (MIT).
- **Skills:** 11, copied into `~/.claude/skills/`:
  - yt-audit, yt-plan, yt-script, yt-package, yt-seo, yt-chapters
  - yt-comment, yt-retention, yt-viral, yt-edit, yt-shorts
- **Code review before install:** the Python helpers were checked. They have no network calls, no deletes and no subprocess.
- **Voice profile:** the skills read `~/.claude/youtube/voice.md`. The source copy is `youtube/voice.md` in the repo. sync.ps1 syncs skills only, so on a new PC copy voice.md over by hand.
- **Running the helpers:**
  - On Windows, run them with `python`, not `python3`.
  - hookscore.py and title.py use English regexes, so Bangla text scores low. Use the scores only as a checklist.
- **House rules win** over the pack's advice: [[comment-reply-rules]], [[script-writing-system]], [[youtube-growth-manager-role]]. Every skill in the pack drafts only; publishing still needs the user's OK.
