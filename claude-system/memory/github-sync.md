---
name: github-sync
description: "Whole system lives in private GitHub repo vDorrinc/aminshub-system; pull at session start, run sync.ps1 at session end"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-04T14:48:37.592Z
---

On 4 Dec 2026 the user asked for the whole system to be portable, so Claude can work from any PC. `C:\Meftahul Amin` is now a git repo pushed to the **private** repo https://github.com/vDorrinc/aminshub-system (account vDorrinc).

- **What's in it:**
  - engine and projects, docs, media sources (voices, music, SFX, images, reference reels)
  - `claude-system/skills` and `claude-system/memory`, which are copies of `~/.claude`
- **What's left out (`.gitignore`):**
  - rendered MP4s, WAVs, caches, frames, `node_modules`
  - the Lipighor font `.ttf` files (EULA); `setup.ps1` re-downloads them
- **Commands:**
  - New PC: `.\setup.ps1` once.
  - Start of session: `.\sync.ps1 -Pull`.
  - End of a session that changed things: `.\sync.ps1` (snapshots skills and memory, commits, pushes).
- The root `CLAUDE.md` holds the routine and the folder map.

**Why:** the user wants to ask Claude to work from another PC "and you get everything".
**How to apply:** pull first, sync last. Never commit secrets or the Lipighor TTFs. Keep the repo private; making it public is the user's call. Related: [[bangla-headline-font]].
