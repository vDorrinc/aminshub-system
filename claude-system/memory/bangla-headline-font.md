---
name: bangla-headline-font
description: "Standard Bangla on-screen/thumbnail font is Li Ador Noirrit Bold (Lipighor); files, licence limits, and the cinekit font-loading fix"
metadata:
  node_type: memory
  type: project
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-04T14:32:51.771Z
---

On 4 Dec 2026 the user showed 3 Bangla news-thumbnail references and said to use that font. The match is **Li Ador Noirrit (আদর নৈর্ঋত), Bold**: a free Lipighor font. The user OK'd the download and the EULA.

- **Font files:**
  - Full family at `C:\Meftahul Amin\fonts\LiAdorNoirrit\`, with `LICENCE-NOTE.md`.
  - Engine copies at `cine/cinekit/LiAdorNoirrit-{Regular,SemiBold,Bold}.ttf`.
- **Where it's used:** headlines, pop text, keywords and thumbnails in every editing style. Use weight 700 for headlines and 600 for labels.
- **Font stack:** `'Li Ador Noirrit','Baloo Da 2'`. Ador only covers Bangla, through `unicode-range`; `?`, `!` and Latin letters fall back to Baloo Da 2 bold.
- **Licence:** commercial use is fine. **Never redistribute the font files**: don't upload them to artifacts, websites, clouds or social media. Rendering text into videos and images is allowed.
- **HyperFrames / caption projects:** copy the TTF into the project's `assets/fonts` and add an `@font-face`.
- **cinekit fix (same day):**
  - `typeset.mjs` used `file://` font URLs inside `setContent`. Those silently failed, so all earlier cinekit videos (Lalbagh, Puran Dhaka) fell back to a system Bangla font.
  - It now embeds fonts as base64 data URLs and logs "font load problem" if any face fails. Watch for that line.

Related: [[cinematic-editorial-system]], [[ask-editing-style-first]].
