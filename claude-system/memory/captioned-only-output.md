---
name: captioned-only-output
description: Deliver and keep only the captioned MP4; clean up frames and uncaptioned copies after each video
metadata:
  node_type: memory
  type: feedback
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-11-24T11:45:43.339Z
---

From 2026-11-24 on, the user wants only the captioned video delivered and kept. The uncaptioned MP4, and its film.mp4 copy in the caption project, should not stay on disk.

**Why:** the C: drive is nearly full (about 29 GB free of 238 GB). A rendered frames folder takes 0.4–0.9 GB per video.

**How to apply:** once the captioned MP4 has been verified, delete that video's `frames/`, `stills/`, `out/*.mp4` and `*-captions/assets/film.mp4`. Keep the source code, voice and audio, so the video can be rebuilt. See [[bangla-cartoon-video-style]].
