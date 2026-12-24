# Amin's Hub production system

This folder is the whole production system for the Bangla YouTube channel **Amin's Hub** (@AminsHub). It is a private GitHub repo, so the user can work with Claude from any PC.

## Start of every session
1. Run `.\sync.ps1 -Pull`. It pulls the latest from GitHub and restores skills and memory into `~/.claude`.
2. If memory or skills changed, the memory index loads at the next session start. Re-read the relevant `claude-system/memory/*.md` now if you need them this session.
3. On a brand-new PC, run `.\setup.ps1` once instead. It installs Python and Node packages, copies skills and memory, and downloads the Lipighor font.

## End of every session that changed anything
Run `.\sync.ps1`. It snapshots `~/.claude` skills and memory into `claude-system/`, then commits and pushes. Tell the user it is synced. Never push secrets: `.env`, API keys and `settings.local.json` are git-ignored.

## Map
| Path | What |
|---|---|
| `cine/cinekit` | Cinematic Editorial engine (Python + FFmpeg; Bangla typesetting via Edge/Playwright) |
| `stickman-studio/` | Stickman Shorts Studio: voice-free English 9:16 stickman Shorts (Remotion + React + FFmpeg). One story JSON per video; `npm run make -- <slug>`. Skills stickman-director, -storyboard, -character, -animation, shorts-editor |
| `cine/projects/*` | One folder per cinekit video: `build.py`, `sound_plan.json`, `STORYBOARD.md` |
| `shorts/*` | Other styles: HyperFrames caption projects (`*-captions`, `*-edit`), Footage Explainer (`bidesh`), Paper Grid (`ukkemon`), cartoon shorts. Also voices, scripts and image assets. |
| `banglaorbit/` | Second channel Bangla Orbit: documentary production system, calendar, tracker, one folder per episode |
| `youtube/` | Growth docs: calendars, upload/SEO packages, audits, editing-effects playbook, reference style guide |
| `sfx-kit/` | 17 licensed Mixkit SFX + `sfxkit.py` (never delete) |
| `Audio/` | The user's original voice recordings (never delete) |
| `Reference/` | Reference reels the user gave for style |
| `fonts/` | Li Ador Noirrit (Lipighor). The `.ttf` files are NOT in git (EULA); `setup.ps1` downloads them. |
| `claude-system/skills` | Copies of the user's Claude skills (cinematic-editorial, aminshub-growth-manager, audio skills, …) |
| `claude-system/memory` | Copies of Claude's memory for this project (`MEMORY.md` is the index) |

## Not in git (re-creatable)
Rendered MP4s, WAV stems, render caches, frames, `node_modules`. Final videos live on YouTube. To re-make one, run its `build.py` or its HyperFrames project.

## Rules that carry across PCs
- Before every video, ask which editing style to use.
- Ask before downloads, publishing, and account changes.
- The user signs in to services themselves.
