# Amina: AI Presenter character bible

**Source of truth:** `amina-reference-sheet.png` (master sheet from the user, 8 Dec 2026).
Separate poses are in `poses/` (30 crops, about 200 px each). Use them as identity references, not as video frames: they are too small. Before the first video, make a high-res master portrait (1080×1920) from the sheet and lock it as `amina-master-9x16.png`.

## Identity
| Field | Value |
|---|---|
| Name | Amina |
| Age look | 25–28 |
| Voice | Bangla, natural (voice still to be picked: user recording or ElevenLabs) |
| Style | Documentary and storytelling presenter |
| Personality | Intelligent, friendly, curious |
| Hair | Long, wavy, dark brown with subtle warm highlights, curtain bangs |
| Default outfit | Cream knit top, thin gold necklace, small gold hoop earrings |
| Default set | Warm dark room, bookshelves, plants, warm lamp bokeh |

## Identity lock prompt (paste in every image/video prompt)
Use the uploaded Amina Character Reference Sheet as the MASTER CHARACTER IDENTITY.
Maintain strict visual consistency across every generated image and video.
Do not change:
- Facial identity and facial proportions
- Eye shape, nose, lips and skin tone
- Long wavy dark brown hair with subtle highlights
- Hairstyle and hair length
- Age appearance (25–28)
- Overall body proportions

Use the exact expression, angle, pose and outfit requested for each scene.
The reference sheet is the source of truth for Amina's appearance. Do not redesign or reinterpret her face.

## Pose library (`poses/`)
- Angles: `angle-front`, `angle-left-34`, `angle-right-34`, `angle-left-profile`, `angle-right-profile`, `angle-back`
- Expressions: `expr-neutral`, `expr-smile`, `expr-big-smile`, `expr-sad`, `expr-thinking`, `expr-surprised`, `expr-confused`, `expr-serious`
- Gestures: `gest-excited`, `gest-explaining`, `gest-pointing`, `gest-questioning`, `gest-listening`, `gest-concerned`, `gest-laugh`, `gest-determined`
- Looks: `look-glasses`, `look-blazer`, `look-casual-shirt`, `look-saree`, `look-headphones`, `look-podcast-mic`, `look-reading`, `look-laptop`

## Production rules
- Pass the sheet plus the 1–3 nearest poses as `ingredients`, or the locked master portrait as `startFrameUrl`. Never describe her face in words alone.
- Lip-sync shots: front or 3/4 angle, waist-up or closer, hands away from the mouth.
- Turn on YouTube's "altered or synthetic content" label on every upload.
- Paid generation: quote the price and get a yes before each run.
