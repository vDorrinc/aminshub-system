# Stickman Shorts — Video Topic Library

Central source of truth for the Stickman Shorts Studio (`stickman-studio/`). Claude updates this file at every status change.

## Production rules
- Never produce videos automatically, and never all 50. Make one topic only when the owner says `Create ST0xx`.
- Never reuse a Completed topic unless the owner asks for a remake.
- Same stickman designs every time (cast in `characters.json`). Visual storytelling only, no voice-over.
- English on-screen text, background music + sound effects, USA/worldwide audience, 1080 × 1920, 20–45 s.
- The owner posts the video after approving it. Claude never posts.

## Commands
| Owner says | Claude does |
|---|---|
| `Create ST0xx` | Reads the topic, develops a fresh viral concept, writes the storyboard (**Storyboard Created**), waits for OK (**Approved**), builds the scenes and animation (**In Production**), adds music + SFX, renders, runs QC and watches it, then marks **Completed** with the output path. |
| `Show topic library` | Shows all 50 topics with status, grouped by category, plus counts. |
| `Suggest next topic` | Recommends one uncompleted topic: next in the production order below, unless content variety or the prop library suggests another; gives the reason and a hook. |

Status values: `Pending` → `Storyboard Created` → `Approved` → `In Production` → `Completed`

## Production order (owner, 24 Dec 2026)
| Order | ID | Video | Status |
|---|---|---|---|
| 1 | ST002 | Noob vs Pro vs Hacker | Completed |
| 2 | ST001 | Poor vs Rich | Completed |
| 3 | ST024 | 1 vs 100 Stickmen | Completed |
| 4 | ST006 | Saver vs Spender | Pending |
| 5 | ST042 | 100 Doors Challenge | Pending |
| 6 | ST032 | Weakest to Strongest | Pending |
| 7 | ST007 | Speed vs Strength | Pending |
| 8 | ST021 | Desert Island Survival | Pending |
| 9 | ST035 | Day 1 vs Day 365 | Pending |
| 10 | ST049 | What If Gravity Disappears? | Pending |

## Owner's own topics (EX01, EX02, …)
Ideas the owner gives that are not in the 50-topic list. They use the same workflow and statuses, with IDs EX01, EX02, ….

| ID | Topic | Status |
|---|---|---|
| EX01 | Every office worker's day (busy morning → office overload → tired way home) | Completed |

### EX01 — Every office worker's day
- **Status:** Completed (25 Dec 2026; QC passed, awaiting owner's final look before posting)
- **Video title:** Every office worker's day
- **Category:** Owner topic
- **Estimated duration:** 31.0 s (final)
- **Hook:** "Every *office* worker's day:" Alarm at 7:00, Max jumps out of bed.
- **Production notes:** Owner's idea (25 Dec 2026). Storyboard `stories/ex01-busy-day.STORYBOARD.md`. Morning rush → catches the bus → Boss drops URGENT boxes → overload with a spinning clock → 6 PM slumped → slow walk home → face-first into bed → the alarm rings at 7:00 again (loop). Ends "Repeat. Tag a *coworker.*". Cast: Max and Boss. No new assets.
- **Video output location:** `stickman-studio/out/ex01-busy-day.mp4` (story `stories/ex01-busy-day.json`, generator `tools/gen/ex01.py`, FB caption `stories/ex01-busy-day.caption.txt`)

## Categories
> ⚠ The full 50-topic list with its 5 categories has not been received yet. Only the 10 topics above are known. When the owner sends the list, fill the missing topic names and the category column here, keeping the original numbering.

## Library (ST001–ST050)
| ID | # | Topic | Category | Status |
|---|---|---|---|---|
| ST001 | 1 | Poor vs Rich | TBC | Completed |
| ST002 | 2 | Noob vs Pro vs Hacker | TBC | Completed |
| ST003 | 3 | _awaiting owner's list_ | TBC | — |
| ST004 | 4 | _awaiting owner's list_ | TBC | — |
| ST005 | 5 | _awaiting owner's list_ | TBC | — |
| ST006 | 6 | Saver vs Spender | TBC | Pending |
| ST007 | 7 | Speed vs Strength | TBC | Pending |
| ST008 | 8 | _awaiting owner's list_ | TBC | — |
| ST009 | 9 | _awaiting owner's list_ | TBC | — |
| ST010 | 10 | _awaiting owner's list_ | TBC | — |
| ST011 | 11 | _awaiting owner's list_ | TBC | — |
| ST012 | 12 | _awaiting owner's list_ | TBC | — |
| ST013 | 13 | _awaiting owner's list_ | TBC | — |
| ST014 | 14 | _awaiting owner's list_ | TBC | — |
| ST015 | 15 | _awaiting owner's list_ | TBC | — |
| ST016 | 16 | _awaiting owner's list_ | TBC | — |
| ST017 | 17 | _awaiting owner's list_ | TBC | — |
| ST018 | 18 | _awaiting owner's list_ | TBC | — |
| ST019 | 19 | _awaiting owner's list_ | TBC | — |
| ST020 | 20 | _awaiting owner's list_ | TBC | — |
| ST021 | 21 | Desert Island Survival | TBC | Pending |
| ST022 | 22 | _awaiting owner's list_ | TBC | — |
| ST023 | 23 | _awaiting owner's list_ | TBC | — |
| ST024 | 24 | 1 vs 100 Stickmen | TBC | Completed |
| ST025 | 25 | _awaiting owner's list_ | TBC | — |
| ST026 | 26 | _awaiting owner's list_ | TBC | — |
| ST027 | 27 | _awaiting owner's list_ | TBC | — |
| ST028 | 28 | _awaiting owner's list_ | TBC | — |
| ST029 | 29 | _awaiting owner's list_ | TBC | — |
| ST030 | 30 | _awaiting owner's list_ | TBC | — |
| ST031 | 31 | _awaiting owner's list_ | TBC | — |
| ST032 | 32 | Weakest to Strongest | TBC | Pending |
| ST033 | 33 | _awaiting owner's list_ | TBC | — |
| ST034 | 34 | _awaiting owner's list_ | TBC | — |
| ST035 | 35 | Day 1 vs Day 365 | TBC | Pending |
| ST036 | 36 | _awaiting owner's list_ | TBC | — |
| ST037 | 37 | _awaiting owner's list_ | TBC | — |
| ST038 | 38 | _awaiting owner's list_ | TBC | — |
| ST039 | 39 | _awaiting owner's list_ | TBC | — |
| ST040 | 40 | _awaiting owner's list_ | TBC | — |
| ST041 | 41 | _awaiting owner's list_ | TBC | — |
| ST042 | 42 | 100 Doors Challenge | TBC | Pending |
| ST043 | 43 | _awaiting owner's list_ | TBC | — |
| ST044 | 44 | _awaiting owner's list_ | TBC | — |
| ST045 | 45 | _awaiting owner's list_ | TBC | — |
| ST046 | 46 | _awaiting owner's list_ | TBC | — |
| ST047 | 47 | _awaiting owner's list_ | TBC | — |
| ST048 | 48 | _awaiting owner's list_ | TBC | — |
| ST049 | 49 | What If Gravity Disappears? | TBC | Pending |
| ST050 | 50 | _awaiting owner's list_ | TBC | — |

## Topic cards

Fields are filled as each topic moves through production. Hooks marked *draft* are starting ideas; the final hook is set at storyboard time.

### ST001 — Poor vs Rich
- **Status:** Completed (25 Dec 2026; QC passed, awaiting owner's final look before posting)
- **Video title:** Poor vs Rich: same day
- **Category:** TBC
- **Estimated duration:** 29.0 s (final)
- **Hook:** "Poor vs Rich: *same* day." Max holds one coin; money rains on Rex.
- **Production notes:** Storyboard `stories/st001-poor-vs-rich.STORYBOARD.md`. A/B ping-pong: Rich wins the morning (wakes at 11, car vs missed bus), then it flips: Rex alone and stressed at night, Max home to Mia + Lily with pizza. Ends "Who is really *rich?*". New cast: Rex (yellow, side hair, purple tie, glasses). No money facts, no advice.
- **Video output location:** `stickman-studio/out/st001-poor-vs-rich.mp4` (story `stories/st001-poor-vs-rich.json`, generator `tools/gen/st001.py`, FB caption `stories/st001-poor-vs-rich.caption.txt`)

### ST002 — Noob vs Pro vs Hacker
- **Status:** Completed (24 Dec 2026; QC passed, awaiting owner's final look before posting)
- **Video title:** Noob vs Pro vs Hacker: 1 locked door
- **Category:** TBC
- **Estimated duration:** 27.6 s (final)
- **Hook:** "1 locked door. *3 players.*" Three stickmen pop in front of an EXIT door.
- **Production notes:** Storyboard `stories/st002-noob-pro-hacker.STORYBOARD.md`. Noob (Max) slams and kicks the door; Pro (Mia) reads the PULL sign; Hacker (Zed, new: purple, beanie, glasses) deletes the door from a laptop; button: Noob pushes empty air and falls. Ends "Which one are *you?*". No new props or poses.
- **Video output location:** `stickman-studio/out/st002-noob-pro-hacker.mp4` (story `stories/st002-noob-pro-hacker.json`, generator `tools/gen/st002.py`, FB caption `stories/st002-noob-pro-hacker.caption.txt`)

### ST003 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST004 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST005 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST006 — Saver vs Spender
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 30 s
- **Hook:** *draft:* Same salary. 1 year later, only one of them is smiling.
- **Production notes:** —
- **Video output location:** —

### ST007 — Speed vs Strength
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 28 s
- **Hook:** *draft:* The fastest vs the strongest. Who reaches the finish?
- **Production notes:** —
- **Video output location:** —

### ST008 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST009 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST010 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST011 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST012 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST013 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST014 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST015 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST016 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST017 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST018 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST019 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST020 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST021 — Desert Island Survival
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 35 s
- **Hook:** *draft:* Stranded with 1 item. Which one do you pick?
- **Production notes:** —
- **Video output location:** —

### ST022 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST023 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST024 — 1 vs 100 Stickmen
- **Status:** Completed (25 Dec 2026; QC passed, awaiting owner's final look before posting)
- **Video title:** 1 vs 100 Stickmen: tug of war
- **Category:** TBC
- **Estimated duration:** 30.0 s (final)
- **Hook:** "1 vs *100.*" Camera pulls back from Max alone to a crowd of 100.
- **Production notes:** Storyboard `stories/st024-1-vs-100.STORYBOARD.md`. Tug of war: the crowd drags Max to the line, he lets go, all 100 fall like dominoes, he takes the trophy. Ends "1 or 100: who *really* won?". New: crowd helper `tools/gen/crowd.py` (5 extras exA–exE in rows), pose `tug`, props `rope`, `flag`, `line`; sets widened for zoomed-out shots. Final caption: "Who *really* won?".
- **Video output location:** `stickman-studio/out/st024-1-vs-100.mp4` (story `stories/st024-1-vs-100.json`, generator `tools/gen/st024.py`, FB caption `stories/st024-1-vs-100.caption.txt`)

### ST025 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST026 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST027 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST028 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST029 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST030 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST031 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST032 — Weakest to Strongest
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 35 s
- **Hook:** *draft:* From can't lift a cup to lifting a car.
- **Production notes:** —
- **Video output location:** —

### ST033 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST034 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST035 — Day 1 vs Day 365
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 30 s
- **Hook:** *draft:* What 1 small habit does in 365 days.
- **Production notes:** —
- **Video output location:** —

### ST036 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST037 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST038 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST039 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST040 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST041 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST042 — 100 Doors Challenge
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 35 s
- **Hook:** *draft:* 100 doors. Only 1 is safe. Door 1...
- **Production notes:** —
- **Video output location:** —

### ST043 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST044 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST045 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST046 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST047 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST048 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —

### ST049 — What If Gravity Disappears?
- **Status:** Pending
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** 35 s
- **Hook:** *draft:* Gravity switches off for 10 seconds. What happens first?
- **Production notes:** —
- **Video output location:** —

### ST050 — Topic awaiting owner list
- **Status:** — (topic not received)
- **Video title:** —
- **Category:** TBC
- **Estimated duration:** —
- **Hook:** —
- **Production notes:** —
- **Video output location:** —
