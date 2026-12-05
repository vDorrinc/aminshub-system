# "ফেরার টিকিট": a 3-episode 2D cartoon story (about 6 min each)

**Emotion reference:** the natok "দূরের মানুষ" (Capital Drama, https://www.youtube.com/watch?v=dLQ6RS0UaXw), studied 5 Dec 2026 from its full transcript.

## What we took from the natok, and what we did not
We took only the emotional shape:
1. A love that is never said out loud.
2. Separation.
3. Silence and misunderstanding.
4. A quiet sacrifice at the end ("দূরের মানুষ হয়েই থাকলাম").

The natok's characters, names, plot and devices are **not used**: no prison, no diary, no friend who frames the hero, no "গল্প" baby name, no rain or moonlight motif.

This story is original:
- It is about a probashi worker and a fraudulent dalal.
- It fits the Amin's Hub pillars "human stories" and "overseas jobs".
- It ends with a short real-life lesson (explainer-golpo).

## Characters (2D cartoon, Bangladeshi look)
| Name | Who | Look |
|---|---|---|
| শাওন | 24, repairs radios and mobiles in a small riverside town | Thin, short black hair, blue checked shirt, a screwdriver always in his shirt pocket. Five years later: beard, darker skin, tired eyes |
| মিতু | 20, next-door girl, college student | Long braid, yellow-and-green salwar kameez, mischievous eyes. Later: a married woman in a sari, holding a baby |
| শাওনের মা | widow | White sari with a thin border, glasses, soft voice |
| হাশেম সাহেব | Mitu's father, a union office clerk | Grey panjabi, moustache, umbrella |
| মজনু | the dalal | White panjabi, gold watch, two phones |
| রাশেদ | the man Mitu marries, a school teacher | Glasses, gentle, holds an umbrella over his daughter |

**Key prop:** a small **red radio**. Mitu says "it's broken again" every week, but the radio is never broken. Inside its battery compartment there is always a folded paper note.

## Episode outline
| Ep | Title | Emotion | Ends on |
|---|---|---|---|
| 1 | কাছের মানুষ | Playful love, then fear, then hope | Plane above the clouds: "জীবন বদলেছিল… কিন্তু যেমনটা ভেবেছিল, তেমন করে না।" |
| 2 | দূরের মানুষ | Struggle, shame, silence, waiting | From the detention camp, one phone call. Mitu: "আজকে আমার গায়ে হলুদ।" |
| 3 | ফেরার টিকিট | Grief, then sacrifice, then closure, then lesson | He gives her a reason to hate him so she can live in peace, and finally reads the old note inside the red radio |

---

## How to voice it in ElevenLabs (emotional tone)
- **Model:** Eleven v3, which reads audio tags and supports Bangla. Check the current model list in the app.
- **Voice:**
  - Narrator: one warm, slightly deep male voice reads everything. The dialogue is written so that a single voice can read it.
  - Optional: separate voices for Mitu and Shawon's lines, in Dialogue mode.
- **Stability:**
  - "Natural" for narration.
  - "Creative" for the crying and whisper scenes, where the tags then work more strongly.
- **Audio tags in English, in square brackets:**
  - `[softly]`, `[sad]`, `[whispers]`, `[sighs]`, `[crying]`, `[laughs softly]`, `[mischievously]`, `[excited]`, `[serious]`, `[nervous]`, `[hopeful]`, `[angry]`
  - Put the tag before the line it applies to.
- **Pauses:** `…` gives a short pause. A new line in the code block plus `…` gives a longer pause.
- **Generate one scene at a time:** each code block below is one scene. Paste only the code block text, never the scene headings.
  - Make 2–3 takes of each scene and keep the one with the best emotion.
  - Join the takes in your editor with 0.4–0.8 s of silence between scenes.
- **Length:**
  - About 700 Bangla words per episode, which is roughly 6 minutes with the emotional pauses.
  - If a take is too fast, use a slower speed setting or add more `…`.
- **Music:** soft flute, violin or piano pad, kept low under the voice. In Episode 2's detention scene, cut the music to silence for 2–3 seconds before the phone call.

---

# EPISODE 1: কাছের মানুষ

### Scene 1: Dhaka airport arrival hall, 2 a.m. (cold blue light; a crowd with flowers; Shawon walks alone with a small bag and a red radio)
```
[softly] ঢাকা এয়ারপোর্টের অ্যারাইভাল গেট। রাত তখন দুইটা।
সবাই ছুটছে… কারো হাতে লাগেজের ট্রলি, কারো জন্য বাইরে ফুলের মালা নিয়ে দাঁড়িয়ে আছে পুরো পরিবার।
… শুধু একজন মানুষ খুব ধীরে হাঁটছে। হাতে একটা ছোট ব্যাগ… আর একটা পুরনো লাল রেডিও।
[sad] পাঁচ বছর আগে এই গেট দিয়েই সে বের হয়ে গিয়েছিল। বুকভরা স্বপ্ন নিয়ে।
আজ ফিরছে… খালি হাতে।
তার নাম শাওন।
[whispers] আর এই রেডিওটা… এটা একটা মেয়ের। যার কাছে শাওন একদিন ছিল সবচেয়ে কাছের মানুষ।
… কিন্তু একজন কাছের মানুষ, কীভাবে দূরের মানুষ হয়ে যায়?
গল্পটা শুরু হয়েছিল, একটা রেডিও সারাইয়ের দোকানে।
```

### Scene 2: riverside small-town market, morning (warm colours; shop sign "শাওন রেডিও সার্ভিসিং"; tables full of opened radios)
```
[warm] নদীর পাড়ের ছোট্ট এক মফস্বল শহর। বাজারের এক কোণে টিনের চালের একটা দোকান।
দেয়ালে পুরনো ক্যালেন্ডার, টেবিলভর্তি খোলা রেডিও, মোবাইল আর জট পাকানো তার।
শাওন সারাদিন এখানেই বসে থাকে, হাতে স্ক্রুড্রাইভার। বাবা নেই। ঘরে শুধু মা।
বাজারের সবাই বলে, শাওনের হাতে জাদু আছে। মরা রেডিওও ওর হাতে গেলে আবার গান গায়।
[laughs softly] কিন্তু একটা রেডিও ছিল… যেটা প্রতি সপ্তাহে নষ্ট হতো।
```

### Scene 3: Mitu runs in with the red radio
```
[mischievously] "শাওন ভাই! আমার রেডিওটা আবার নষ্ট!"
মিতু। পাশের বাড়ির মেয়ে। কলেজে পড়ে। চোখে দুষ্টুমি, মুখে সারাক্ষণ কথা।
[sighs] শাওন বলে, "আবার? গত বৃহস্পতিবারই তো ঠিক করে দিলাম।"
মিতু ঠোঁট উল্টে বলে, "তোমার কাজ ভালো না, তাই আবার নষ্ট হইছে।"
… শাওন রেডিওটা খোলে। ভেতরে কোনো সমস্যা নেই। একটা তারও আলগা না।
শুধু ব্যাটারির খোপে… ভাঁজ করা ছোট্ট একটা কাগজ।
[whispers] "আজকে নীল শার্টে তোমাকে ভালো লাগতেছে। ইতি, নষ্ট রেডিও।"
শাওন কাগজটা পড়ে। কিছু বলে না। চুপচাপ পকেটে রেখে দেয়।
[softly] আর মিতু প্রতিবার মনে মনে ভাবে… এই মানুষটা কি কিছুই বোঝে না?
```

### Scene 4: montage of seasons (rain, mango season, winter fog; a drawer filling up with paper notes)
```
[warm] এভাবেই একটা বছর গেল। লাল রেডিওটা নষ্ট হলো বাহান্ন বার।
আর শাওনের ড্রয়ারে জমলো বাহান্নটা কাগজ।
কোনোটায় লেখা, "বৃষ্টি নামবে, ছাতা নিয়ে বের হইও।"
কোনোটায়, "আম্মা খিচুড়ি রান্না করছে, তোমার জন্য এক বাটি রাখছি।"
[softly] আর একটায়… শুধু তিনটা শব্দ।
"আমি অপেক্ষা করবো।"
… কিসের অপেক্ষা, মিতু লেখেনি। শাওনও জিজ্ঞেস করেনি।
[sad] কারণ শাওন জানতো… উত্তরটা দেওয়ার সাহস তার নেই।
```

### Scene 5: evening; Hashem Saheb stands at the shop door
```
মিতুর বাবা, হাশেম সাহেব। ইউনিয়ন অফিসের বড় কেরানি। মানুষ খারাপ না… কিন্তু হিসাবের মানুষ।
এক সন্ধ্যায় দোকানের সামনে এসে দাঁড়ালেন।
[serious] "শাওন, তুমি ভালো ছেলে, জানি। কিন্তু মিতুর জন্য প্রস্তাব আসতেছে। ঢাকায় চাকরি করা ছেলে।"
… "রেডিও সারাইয়ের দোকানে বসে, একটা মেয়ের ভবিষ্যৎ হয় না বাবা। কিছু মনে কইরো না।"
[sad] সেই রাতে শাওন ঘুমাতে পারেনি।
ড্রয়ার খুলে বাহান্নটা কাগজ বিছানায় ছড়িয়ে বসে ছিল, অনেকক্ষণ।
[softly] মনে মনে একটাই কথা… "আমাকে কিছু একটা হতে হবে। ওর বাবার সামনে মাথা উঁচু করে দাঁড়ানোর মতো কিছু।"
```

### Scene 6: tea stall; Majnu with two phones (a slightly darker, greenish tint for danger)
```
[nervous] ঠিক তখনই, বাজারের চায়ের দোকানে দেখা হলো এক লোকের সাথে।
সাদা পাঞ্জাবি, হাতে সোনালি ঘড়ি, পকেটে দুইটা মোবাইল। সবাই ডাকে, মজনু ভাই।
[confident] মজনু চায়ে চুমুক দিয়ে বলে, "মালয়েশিয়া। ফ্যাক্টরির কাজ। মাসে চল্লিশ পঞ্চাশ হাজার টাকা। থাকা খাওয়া কোম্পানির।"
"খরচ মাত্র ছয় লাখ। দুই বছরেই উসুল। আর ভিসা? ওইটা আমার দায়িত্ব।"
… ছয় লাখ টাকা। শাওনের কাছে এত টাকা কোথায়?
[sad] কিন্তু মায়ের কাছে ছিল। বাবার রেখে যাওয়া এক টুকরো জমি… আর মায়ের বিয়ের দুইটা সোনার চুড়ি।
[crying] মা চুড়ি দুইটা ছেলের হাতে দিয়ে বললেন, "যা বাবা। আল্লাহ ভরসা। তুই ভালো থাকলেই আমি ভালো থাকবো।"
```

### Scene 7: the night before he leaves; the courtyard under one bulb; Mitu holds the red radio
```
যাওয়ার আগের রাত। মিতু এলো। হাতে সেই লাল রেডিও।
[softly] এবার সে বললো না, "রেডিওটা নষ্ট।"
[holding back tears] "এটা তুমি নিয়ে যাও। ওখানে তো আমার কাগজ পাবা না। এটা দেখলে মনে পড়বে… কেউ একজন অপেক্ষা করতেছে।"
শাওন রেডিওটা হাতে নিয়ে বলে, "দুই বছর, মিতু। মাত্র দুই বছর। তারপর আমি তোর বাবার সামনে গিয়ে দাঁড়াবো।"
[whispers] "প্রতি শুক্রবার রাত দশটায় ফোন দিবা। একটা শুক্রবারও মিস করবা না। প্রমিস?"
"প্রমিস।"
… [sad] শাওন জানতো না, এই প্রমিসটা সে রাখতে পারবে না।
আর মিতু জানতো না… দুই বছর আসলে কত লম্বা হতে পারে।
```

### Scene 8: dawn; Shawon touches his mother's feet; the plane rises above the clouds
```
পরদিন ভোরে মায়ের পা ছুঁয়ে, এক ব্যাগ কাপড় আর একটা লাল রেডিও নিয়ে শাওন রওনা দিল।
প্লেন যখন মেঘের ওপর উঠলো, জানালা দিয়ে নিচে তাকিয়ে সে ভাবলো,
[hopeful] "এবার আমার জীবন বদলাবে।"
… [sad] জীবন বদলেছিল ঠিকই।
কিন্তু শাওন যেমনটা ভেবেছিল… তেমন করে না।
[softly] পরের পর্বে… বিদেশে নামার পর শাওন জানতে পারে, মজনু ভাইয়ের "ভিসা"র পেছনে আসলে কী লুকানো ছিল।
আর মিতুর শুক্রবারগুলো কেন একে একে চুপ হয়ে যায়।
গল্পটা যদি মন ছুঁয়ে যায়, কমেন্টে একটা কথা লিখে যাবেন… আপনার জীবনে কি এমন কেউ আছে, যে একসময় কাছের ছিল, আর এখন অনেক দূরে?
```

---

# EPISODE 2: দূরের মানুষ

### Scene 1: hook; Friday 10 p.m.; Mitu on her bed with a phone, the clock ticking
```
[softly] শুক্রবার। রাত দশটা।
মিতু ফোনটা হাতে নিয়ে বসে আছে। ঘড়ির কাঁটা টিক টিক করে এগোচ্ছে।
দশটা পাঁচ… দশটা দশ… এগারোটা।
… [sad] ফোন আসে না।
অথচ এক বছর আগেও, ঠিক দশটা বাজার আগেই ফোনটা বেজে উঠতো।
কী হয়েছিল শাওনের? চলুন, একটু পেছনে যাই।
```

### Scene 2: Kuala Lumpur, a crowded room with 14 men and thin mattresses on the floor
```
[nervous] এয়ারপোর্টে নামার পর মজনুর লোক এসে শাওনকে নিয়ে গেল একটা ঘরে।
ছোট্ট একটা রুম। মেঝেতে পাতলা তোষক। একই রুমে আরো চৌদ্দজন মানুষ।
শাওন জিজ্ঞেস করে, "ভাই, ফ্যাক্টরিটা কোথায়?"
লোকটা হাসে। [laughs] "ফ্যাক্টরি? কাল থেকে কন্সট্রাকশনে কাজ। আর পাসপোর্টটা দাও, পারমিট করাইতে হবে।"
… [sad] শাওন পাসপোর্টটা দিয়ে দিল।
সেটাই ছিল তার জীবনের সবচেয়ে বড় ভুল।
```

### Scene 3: construction site in the heat; Shawon carries cement bags; his hands are cut
```
সকাল ছয়টা থেকে রাত আটটা। রোদে পুড়ে সিমেন্টের বস্তা টানা।
মাস শেষে যে বেতনের কথা ছিল পঞ্চাশ হাজার, হাতে আসে তার অর্ধেক। কখনো তাও আসে না।
[sighs] রাতে হাতের ফোস্কায় মলম লাগাতে লাগাতে শাওন লাল রেডিওটার দিকে তাকিয়ে থাকে।
[softly] তারপর শুক্রবার রাত দশটায় ফোন দেয়, আর হাসিমুখে বলে…
[excited, fake] "অনেক ভালো আছি রে! ফ্যাক্টরিতে এসি আছে। খাওয়া দাওয়াও ভালো।"
… [sad] মিথ্যা বলতে বলতে গলাটা কেঁপে ওঠে। কিন্তু মিতু টের পায় না।
কিংবা হয়তো টের পায়… কিন্তু কিছু বলে না।
```

### Scene 4: the truth about the visa (a document close-up with a red stamp; tense music)
```
[serious] এক বছর পর, এক বাংলাদেশি বড় ভাই শাওনের কাগজটা হাতে নিয়ে চুপ করে গেলেন।
"শাওন… এটা তো কাজের ভিসা না। এটা ঘোরার ভিসা। মেয়াদ শেষ হইছে দশ মাস আগে।"
… [whispers] "তুই এখন এই দেশে অবৈধ।"
[sad] শাওনের মাথার ওপর যেন আকাশ ভেঙে পড়লো।
ছয় লাখ টাকা। মায়ের চুড়ি। বাবার জমি। সব দিয়ে সে কিনেছিল… একটা মিথ্যা কাগজ।
সে মজনুকে ফোন দেয়। একবার, দুইবার, দশবার।
… নাম্বারটা বন্ধ।
```

### Scene 5: hiding; Shawon changes rooms and phones; calls become rare
```
[nervous] এরপর শুরু হলো লুকিয়ে থাকার জীবন।
পুলিশের গাড়ির শব্দ শুনলেই বুক ধড়ফড় করে। রুম বদলায়, কাজ বদলায়, সিম বদলায়।
শুক্রবারের ফোনগুলো ছোট হতে থাকে।
[sad] তারপর একটা শুক্রবার মিস হয়। তারপর দুইটা।
লজ্জা লাগে শাওনের। কী বলবে মিতুকে? যে মানুষটা তার জন্য অপেক্ষা করছে, তাকে কীভাবে বলবে… "আমি হেরে গেছি"?
```

### Scene 6: the raid at night; torchlights; Shawon runs and is caught; the screen goes dark
```
[nervous] তিন বছরের মাথায়, এক রাতে।
দরজায় জোরে জোরে ধাক্কা। টর্চের আলো। চিৎকার।
শাওন দৌড় দেয়… কিন্তু বেশিদূর যেতে পারে না।
… [sad] হাতে হ্যান্ডকাফ। ফোনটা পড়ে থাকে রাস্তায়।
লাল রেডিওটা পড়ে থাকে ব্যাগের ভেতর, একটা ডিটেনশন ক্যাম্পের স্টোররুমে।
আর মিতুর কাছে পৌঁছানোর শেষ রাস্তাটাও বন্ধ হয়ে যায়।
```

### Scene 7: back home; Majnu at the tea stall; Mitu's father; Mitu at the window
```
[angry] এদিকে দেশে, মজনু চায়ের দোকানে বসে বলে বেড়ায়,
"শাওন তো ভালোই আছে। ওখানে নাকি বিয়াও করছে। দেশের কাউরে আর মনে রাখে না।"
… মিথ্যা কথা। কিন্তু মিথ্যা কথা খুব দ্রুত ছড়ায়।
[serious] হাশেম সাহেব মেয়েকে বলেন, "তিন বছর মা। একটা খবর নাই। আর কত?"
[softly] রাশেদ নামে এক স্কুল মাস্টারের প্রস্তাব এসেছে। শান্ত, ভদ্র ছেলে।
মিতু জানালার পাশে বসে থাকে। শুক্রবার আসে, শুক্রবার যায়।
[crying] শেষ পর্যন্ত একদিন, খুব আস্তে বলে, "আব্বা… আপনি যা ভালো বোঝেন।"
```

### Scene 8: detention camp, one guard, one phone; the music cuts to silence, then a faint shehnai
```
[sad] ডিটেনশন ক্যাম্পে প্রায় এক বছর পর, একদিন এক গার্ড শাওনকে একটা ফোন করার সুযোগ দেয়।
মাত্র দুই মিনিট।
শাওন কাঁপা হাতে একটাই নাম্বার ডায়াল করে। যে নাম্বার তার মুখস্থ।
… রিং হয়। একবার… দুইবার…
[whispers] "হ্যালো?"
শাওনের গলা দিয়ে কথা বের হয় না। অনেক কষ্টে বলে, "মিতু… আমি।"
… ওপাশে দীর্ঘ নীরবতা। পেছনে কোথাও সানাই বাজছে, মানুষের হাসাহাসির শব্দ।
[crying] তারপর মিতু খুব ধীরে বলে, "শাওন? তুমি… তুমি কোথায় ছিলা?"
… "আজকে আমার গায়ে হলুদ।"
[sad] ফোনটা কেটে যায়। দুই মিনিট শেষ।
… পরের পর্বে… পাঁচ বছর পর শাওন দেশে ফেরে। আর দাঁড়ায় এমন একটা প্রশ্নের সামনে: সত্যিটা বলবে, নাকি চিরদিনের জন্য দূরের মানুষ হয়েই থাকবে?
```

---

# EPISODE 3: ফেরার টিকিট

### Scene 1: back to the airport frame; Shawon on a night bus, his forehead against the window
```
[softly] ঢাকা এয়ারপোর্ট। রাত দুইটা। সেই একই গেট।
শাওনকে দেশে ফেরত পাঠানো হয়েছে। হাতে একটা ছোট ব্যাগ, আর সেই লাল রেডিও।
নাইট কোচের জানালায় মাথা রেখে সে ভাবে,
[sad] "পাঁচ বছর আগে যে শাওন গিয়েছিল… সে আর ফেরেনি। ফিরলাম আমি। অন্য একজন মানুষ।"
```

### Scene 2: home at dawn; the shop shutter is rusted; his mother on the veranda, much older
```
ভোরবেলা বাড়ির উঠানে পা রাখতেই, বারান্দায় বসা এক বৃদ্ধা মুখ তুলে তাকালেন।
চোখে ছানি, তবু ছেলেকে চিনতে এক মুহূর্তও লাগলো না।
[crying] "শাওন… আমার শাওন আইছে!"
শাওন মায়ের কোলে মাথা রেখে বাচ্চাদের মতো কাঁদে।
[crying] "মা… তোমার চুড়ি দুইটা… আমি ফিরায়ে আনতে পারি নাই।"
মা ছেলের মাথায় হাত বুলিয়ে বলেন, [softly] "চুড়ি দিয়া কী করবো রে বাবা? তুই ফিরছস, এইটাই আমার সোনা।"
```

### Scene 3: the next few days; the reopened shop; a glimpse of Mitu across the road with a baby
```
[softly] দোকানের মরচে ধরা শাটারটা আবার খোলে শাওন।
পুরনো টেবিল, পুরনো স্ক্রুড্রাইভার। শুধু ড্রয়ারের বাহান্নটা কাগজ এখনো ঠিক আগের মতো।
একদিন দুপুরে রাস্তার ওপারে চোখ পড়ে।
… লাল পাড়ের শাড়ি পরা এক মেয়ে, কোলে ছোট্ট একটা বাচ্চা। পাশে চশমা পরা এক ভদ্রলোক, বাচ্চাটার মাথায় ছাতা ধরে আছেন।
[sad] মিতু।
শাওন দোকানের ভেতর সরে যায়। কিন্তু চোখ সরাতে পারে না।
```

### Scene 4: Mitu comes into the shop with an old black radio; the baby is outside with Rashed
```
তিনদিন পর। দোকানের দরজায় একটা ছায়া।
[softly] "রেডিওটা… নষ্ট।"
শাওন মুখ তুলে তাকায়। মিতু। হাতে একটা পুরনো কালো রেডিও। এবার সত্যিই নষ্ট।
… [serious] মিতু শান্ত গলায় বলে, "পাঁচ বছর। একটা খবর দিলা না। একটা শুক্রবারও না।"
"আমি প্রতি শুক্রবার রাত দশটায় বসে থাকতাম। তিন বছর। জানো?"
[crying] "শুধু একবার বলতা… তুমি বাঁইচা আছো।"
```

### Scene 5: the choice (Shawon looks out of the window: Rashed is gently rocking the baby in the sun; the music drops to almost nothing)
```
[softly] শাওনের সামনে তখন দুইটা রাস্তা।
সত্যিটা বলতে পারে। ভুয়া ভিসা, পুলিশের রেইড, ডিটেনশন ক্যাম্প, সব।
তাহলে মিতু বুঝবে, শাওন তাকে কোনোদিন ভোলেনি।
… কিন্তু তারপর?
তারপর মিতু সারাজীবন একটা অপরাধবোধ নিয়ে বাঁচবে। "আমি কেন আরেকটু অপেক্ষা করলাম না?"
জানালা দিয়ে শাওন দেখে, রাশেদ রোদের মধ্যে বাচ্চাটাকে খুব যত্ন করে দোলাচ্ছেন।
[sad] … শাওন একটা গভীর শ্বাস নেয়। তারপর জীবনের সবচেয়ে কঠিন মিথ্যাটা বলে।
[cold, quiet] "ওখানে নতুন জীবন হয়ে গেছিল, মিতু। কাজ, নতুন মানুষ… তোর কথা আর মনে পড়ে নাই।"
… মিতু অনেকক্ষণ তাকিয়ে থাকে। চোখে পানি, কিন্তু ঠোঁটে একটা অদ্ভুত হাসি।
[crying] "ভালো। তাহলে আর কোনো আফসোস রইলো না।"
সে চলে যায়। পেছন ফিরে তাকায় না।
```

### Scene 6: night; candlelight; Shawon finally opens the red radio's battery compartment
```
সেই রাতে, পাঁচ বছরে প্রথমবার, শাওন লাল রেডিওটার ব্যাটারির খোপ খোলে।
[whispers] ভেতরে একটা ভাঁজ করা কাগজ। হলুদ হয়ে গেছে। যাওয়ার আগের রাতে মিতু রেখে দিয়েছিল। শাওন কোনোদিন খোলেনি।
[softly, crying] "যদি কোনোদিন ফিরে এসে দেখো আমি অন্য কারো… তাহলে জেনো, আমি তোমাকে ভুলি নাই।
শুধু অপেক্ষা করতে করতে, হেরে গেছি।
তুমি নিজেকে দোষ দিও না। ইতি, নষ্ট রেডিও।"
… [crying] শাওন কাগজটা বুকে চেপে ধরে অনেকক্ষণ বসে থাকে।
দুইজন মানুষ। দুইজনই ভেবেছে, অন্যজনকে কষ্ট থেকে বাঁচাচ্ছে।
আর এভাবেই… দুইজন কাছের মানুষ, চিরদিনের জন্য দূরের মানুষ হয়ে গেল।
```

### Scene 7: morning; Shawon truly repairs the black radio; a child messenger takes it back
```
[softly] পরদিন সকালে শাওন মিতুর কালো রেডিওটা খুব যত্ন করে ঠিক করে।
এবার সত্যি সত্যি।
পাশের বাড়ির ছোট ছেলেটার হাতে রেডিওটা দিয়ে বলে, "আপাকে দিয়া আসিস।"
ব্যাটারির খোপে, শেষবারের মতো, একটা কাগজ।
[whispers] "রেডিওটা এবার পুরোপুরি ঠিক হয়ে গেছে। আর কোনোদিন নষ্ট হবে না। ভালো থাকিস।"
… রেডিও চালু হয়। খুব আস্তে একটা পুরনো গান বাজে।
আর নদীর পাড়ের ছোট্ট শহরে, আরেকটা সাধারণ সকাল শুরু হয়।
```

### Scene 8: explainer close (the narrator speaks directly; simple icons for the 3 checks, Neon-style chips over the cartoon)
```
[serious, warm] শাওনের গল্পটা বানানো।
কিন্তু শাওনের মতো মানুষ আমাদের চারপাশেই আছে। জমি বেচে, মায়ের গয়না বেচে, দালালের হাতে লাখ লাখ টাকা তুলে দিয়ে যারা বিদেশে যায়… আর গিয়ে দেখে, কাগজটাই মিথ্যা।
তাই বিদেশে যাওয়ার আগে, তিনটা জিনিস অবশ্যই যাচাই করবেন।
এক… যে এজেন্সির মাধ্যমে যাচ্ছেন, তাদের সরকারি লাইসেন্স আছে কিনা। প্রবাসী কল্যাণ মন্ত্রণালয় আর বিএমইটির ওয়েবসাইটে মিলিয়ে নিন।
দুই… ভিসাটা আসলে কোন ধরনের। কাজের ভিসা, নাকি ঘোরার ভিসা? যে দেশে যাচ্ছেন, সেই দেশের অফিসিয়াল ইমিগ্রেশন সাইটে চেক করুন।
তিন… বিএমইটির ইমিগ্রেশন ক্লিয়ারেন্স আর লিখিত চুক্তি ছাড়া যাবেন না। আর নিজের পাসপোর্ট, কাউকে রেখে দিতে দেবেন না।
… [softly] কাছের মানুষ নানা কারণে দূরে চলে যায়।
কিন্তু একটা মিথ্যা কাগজের জন্য… আর কোনো শাওন যেন দূরের মানুষ না হয়।
গল্পটা যদি কারো কাজে লাগতে পারে, তাকে পাঠিয়ে দিন। আর কমেন্টে বলুন, শাওন কি ঠিক করেছিল?
```

---

## Checks before recording
- [ ] Scene 8's three checks were checked against official sources before recording: BMET, the Ministry of Expatriates' Welfare, and the destination country's immigration site. The script says only to "check there" and claims no exact rule.
- [ ] Malaysia appears as fiction. No real agency, person or company is named.
- [ ] The dalal character uses a common Bangla name. No real person is meant.
- [ ] Read every scene aloud once. Change any word that sounds unnatural in your voice.
