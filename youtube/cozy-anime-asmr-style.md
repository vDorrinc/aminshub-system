# Style 14: Cozy Anime ASMR

Learned on 17 Dec 2026 from a Facebook reel by "Anime ASMR Kitchen": *Rainy Storm Into a Warm Cottage Hearth* (15.1 s, 79.9K reactions, 387 shares). Tags on it: #cozy #ghibli #rainyday #storm.

**In one line:** an AI-made, hand-painted anime look. It shows one small, calm everyday task from start to finish. There is no voice, no music and no text. The only sound is natural sound (ASMR).

## Frame-by-frame breakdown of the reference

| Time | Shot | What happens | Natural sound on it (inferred) |
|---|---|---|---|
| 0.0–1.0 | Wide exterior, low angle | Black storm clouds over a thatched cottage on green fields. The camera tilts down slowly. | Wind, distant thunder, rain starting |
| 1.0–2.6 | Wide exterior (camera settles) | An old woman in a headscarf walks home with a bundle of straw. Rain drips off the thatch. Hens stand by the coop. | Heavy rain, footsteps on wet stone, hens clucking |
| 2.6–4.0 | Close-up | She lifts the hens into the wooden coop. | Hen clucks, flapping wings, straw rustle |
| 4.0–5.0 | Close-up | She shuts and latches the coop door. | Wood creak, latch click |
| 5.0–5.8 | Insert / detail | Rain falls from the thatch into a wooden water barrel. | Drips and plops into water |
| 5.8–7.0 | Medium, in the doorway | She comes inside, hugging the straw. The rain is behind her. | Door creak and thud, the rain goes muffled |
| 7.0–8.2 | Close-up | She puts sticks into a cast-iron stove. | Wooden sticks clunk |
| 8.2–10.0 | Close-up | The fire catches and glows orange. | Match strike, fire whoosh, crackle |
| 10.0–11.8 | Close-up, hands only | She pats a folded futon or quilt by the door. | Soft cloth rustle |
| 11.8–15.1 | Wide exterior, night (final hold of about 3 s) | The same cottage, now dark blue-green. The window glows warm. Smoke rises from the chimney. The fire glows in the coop. | Rain outside, faint crackle from inside |

## Owner decision (17 Dec 2026, after test 1)
The test 1 look, a detailed storybook painting (vidIQ look `pastoral-anime`), came out **too detailed and too realistic**. The owner wants a **simple 2D cartoon look**: flat colours, clean bold outlines, simple shapes, little texture and few background details, and cartoon faces (not realistic wrinkles). Use the vidIQ look `cartoon` (2D cartoon). Lock the character in one key-frame image first, and pass it as a reference to every shot. Write the weather ("heavy rain, grey sky") into every exterior prompt.

## Rules of the style

1. **Story = cold outside → warm inside.** It is one tiny, complete task, like a mini ritual: shelter the animals, light the fire, make the bed. The ending shot is the **same wide shot as the opening**, but now the house is warm. That bookend is the payoff.
2. **8–10 shots in 15 s**, about 1.5 s each. The last shot is held for about 3 s. Every shot is a straight cut, with no transitions and no zooms added in the edit. Any movement comes from the AI clip itself: a slow tilt, rain, flickering fire, smoke.
3. **Shot pattern:** wide establishing → close-ups of hands doing the work → one insert detail (water barrel, drip) → the same wide at the end.
4. **Look:** a painted, 2D cel-anime look with watercolour backgrounds. Colours are soft greens, slate-grey sky and wood browns, then a strong warm orange (fire, window) at the end. Keep one character, the same in every shot (headscarf, pink cardigan, apron).
5. **No text, no voice, no music, no logo animation.** Only the caption under the post carries words. (Our brand rule wants the round logo top-left on Shorts. Ask the owner whether this style is an exception.)
6. **Sound is about 60 % of the feeling.** Each action has its own sound, timed to the frame. The rain bed keeps playing under every cut. It goes muffled when we go indoors and comes back at the end.
7. **Format:** the reference is a 16:9 picture placed inside a 9:16 frame with black bars. We should make **full 9:16** frames instead, so the picture fills the phone screen.

## How we would make it

| Step | Tool | Note |
|---|---|---|
| Idea + shot list (8–10 shots) | Claude | One calm task, cold → warm, Bangla-village setting (for example: monsoon, a grandmother brings in the ducks and lights the clay stove (চুলা)) |
| Character + key frames | AI image (vidIQ image / Canva) | Lock one character sheet first, then one image per shot |
| Animate each shot (4–6 s) | vidIQ `generate_video` (MiniMax H3, start frame = key frame) | Paid in credits: quote first, owner approves |
| Natural sound | **ElevenLabs Sound Effects** (we already have the Creator plan) + our 17-SFX Mixkit kit. Epidemic Sound is optional. | Rain bed, thunder, hens/ducks, wood creak, latch, drips, match, fire crackle, cloth. Generate each one from a prompt that fits the shot. Do not use the "Epic" category, which is fantasy/trailer sound. |
| Edit + sound mix | FFmpeg (cinekit-style build.py) | Hard cuts, rain bed under everything, muffle (low-pass) indoors, −14 LUFS |

**ElevenLabs SFX licence** (ElevenCreative Terms, Exhibit 4, updated 9 Oct 2026; checked 17 Dec 2026): sounds we generate AND sounds taken from the community library can both be used commercially on a paid plan. No attribution is needed. The one condition: they must be mixed inside a video, never shared or sold as separate audio files. Free-plan output is not for commercial use. Source: https://elevenlabs.io/creative-terms

Original characters and our own setting only: we copy the *mood* of the reference, not the studio look or any of its characters.
