---
name: shorts-cover-style
description: Shorts custom cover/thumbnail must follow the রসগোল্লা Short cover (F1DIDuDeRK8) style; builder shorts/covers/make_covers.mjs
metadata:
  node_type: memory
  type: feedback
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-11T16:34:59.787Z
---

Every Amin's Hub Short gets a custom cover (1080x1920 JPG) uploaded in Studio. The style copies the user's earlier "রসগোল্লা আসলে কার?" cover (video F1DIDuDeRK8):
- a full-bleed, dramatic photo with a dark top and a warm glow
- a huge 2-line Bangla headline at the top: white text, with the key words in yellow #FFD21F, black outline (Li Ador Noirrit Bold)
- a red ribbon banner under the headline with a short subtitle
- no card frame and no logo on the cover

**Why:** On 11 Dec 2026 I first made brand-card covers (green card, logo, host circle). The user rejected them: "amar ager roshogolla er thumbnail er moto koro".

**How to apply:** Edit the COVERS list in `shorts/covers/make_covers.mjs` and run `node make_covers.mjs` from PowerShell, because Edge fails to launch from Bash. Upload each cover on the Studio edit page: thumbnail file input, then Save. Related: [[amins-hub-brand-kit]], [[bangla-headline-font]].
