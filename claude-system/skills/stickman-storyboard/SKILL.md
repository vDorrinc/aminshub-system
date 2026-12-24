---
name: stickman-storyboard
description: Turns a topic into a voice-free stickman Short story - angle, curiosity hook, beat sheet, timed storyboard table and the scene list for stories/<slug>.json. Use when planning or rewriting the story of a stickman short, or when stickman-director reaches steps 1-4.
---

# Stickman Storyboard

Output two things: `stickman-studio/stories/<slug>.STORYBOARD.md` (for the owner) and the scene skeleton of `stories/<slug>.json` (ids, durations, backgrounds, captions).

## 1. Analyse the topic
- Who watches (USA/worldwide, phone, sound often off) and the ONE feeling to leave: laugh, "that's me", surprise, satisfaction.
- Pick a format that needs no words: **expectation vs reality**, **then vs now**, **two choices side by side**, **escalation** (it keeps getting worse), **loop** (ending = start), **twist reveal**, **how-it-feels** (exaggerated metaphor), **tiny lesson** (problem -> trick -> result).
- If the idea needs narration to make sense, it is the wrong idea. Find a visual version.

## 2. Hook (0-1.5 s)
- Frame 1 already moves (an alarm shaking, someone falling, money flying). No title cards, no slow fades.
- Caption on screen by 0.5 s that opens a loop: "The most *dangerous* words in the morning:", "POV: you said yes to one more task", "Day 1 vs Day 365".
- The payoff must answer the hook. Write the last scene first.

## 3. Beat sheet (20-45 s; 30 s is the sweet spot)
| beat | share | job |
|---|---|---|
| hook | 0-10% | action + question |
| setup | 10-25% | who, where, what they want |
| escalation | 25-75% | 2-4 beats, each bigger; new background or camera every 2-4 s |
| twist/payoff | 75-92% | reveal, contrast or punchline |
| button | last 1.5-3 s | reaction, loop back, or a 3-word lesson |

## 4. Storyboard table
| # | id | sec | we see (pose, action, mood) | text on screen | sound |
One row per scene, 1.5-5 s each, 6-12 scenes. Every scene changes something (place, camera, pose, prop). Vary transitions.

## Text rules
- English, sentence case, max 8 words per caption, 5-6 words per bubble. Numbers as digits ("8:47", "$5").
- 4-8 text moments per video. Spell-check every word. No hashtags or CTA inside the video, except an optional final 2-3 word button.

## Hand-off
Fill the scene skeleton (`id`, `dur`, `bg`, `transition`, `captions`, `bubbles`) and pass to `stickman-character` and `stickman-animation`. Format reference: `stickman-studio/docs/STORY-FORMAT.md`.
