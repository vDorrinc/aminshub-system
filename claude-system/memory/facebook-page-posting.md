---
name: facebook-page-posting
description: "Amin's Hub Facebook Page = facebook.com/meftahulofficial (39K); post via Claude in Chrome after per-post approval; vidIQ can't connect it"
metadata:
  node_type: memory
  type: project
  originSessionId: 766911c1-e365-47d6-86f2-01503fe076e7
  modified: 2026-12-10T15:23:31.235Z
---

The user's Facebook Page for the channel is **facebook.com/meftahulofficial** (shows as "Meftahul Amin", ~39K followers). The user wants regular video promo posts there (decided 10 Dec 2026).

- vidIQ Facebook Pages connect does NOT return this Page (tried twice on 10 Dec, even with a free slot); it only returns **SSEmbroidery** (ID 109911988788104), a different Page. Never post Amin's Hub content to SSEmbroidery. SSEmbroidery is currently connected in vidIQ again.
- Working route: **Claude in Chrome** on the user's signed-in Facebook. Composer = "What's on your mind?" box on the Page (small viewport: scroll down past Details/Highlights; the first click once hit a Reel by mistake, so screenshot before clicking). Hashtag autocomplete covers the Post button: click the "Create Post" header to close it.
- Rule: draft the post in chat, get an explicit yes for each post, then post. See [[comment-reply-rules]] and [[youtube-growth-manager-role]].
- **Post format (user rule, 10 Dec):** never put the YouTube link in the post body (Facebook cuts reach). Post = thumbnail image + text ending "▶️ পুরো ভিডিওর লিংক প্রথম কমেন্টে 👇"; then add the link as the first comment (comment shows a nice video preview). Upload the image via file_upload on the composer's hidden file-input (use facebook.com/post/create). Photos can't be added to an already published post (Add photos is disabled in Edit), so get the format right before posting. Delete = "Move to bin" (restorable for 30 days).
- First post: caregiver video (https://youtu.be/6gE1jMOglL0), 10 Dec 2026. The first version had the link in the body (moved to bin). Reposted the same day as a thumbnail post with the link in the first comment.

**Why:** Facebook distribution is part of the views plan; vidIQ can't reach this Page.
**How to apply:** For any Facebook posting, use Chrome on meftahulofficial, with approval for each post.

**Scheduling Reels (learned 10 Dec 2026):**
- Use facebook.com/reels/create. Upload the MP4 to the hidden file input, type the caption, then Next.
- Schedule (bottom left) opens a dialog. Date picker: click a day. Time: triple-click the field, type "14:00", press Enter, then Done, then "Schedule Post".
- Times are London time: BD 20:00 = 14:00, BD 15:00 = 09:00.
- Files over 10MB: re-encode (crf 23, maxrate 4M), `split -b 9000000`, upload each part to an injected `#__chunk` input, then set `new File(parts)` on Facebook's input with DataTransfer and dispatch change.
- The copyright check can still be running at schedule time. That's fine; Facebook reports the result later.
- Photo posts: facebook.com/post/create has the same Schedule dialog. Boost is off by default; check it.
- Week 1 (11–17 Dec) is all scheduled except the carousel. First-comment links are added after each post goes live.

**Editing a scheduled post (learned 13 Dec 2026):**
1. Open business.facebook.com/latest/content_calendar. The asset switcher may be on the wrong page (it was on "Fresh & Tasty Bangladesh"). Switch to Meftahul Amin (page_id 100978465496409) by typing "Meftahul" in the asset search.
2. Click the post, then ⋯, then Edit Post.
3. Text: click the textbox ref first (find "Write in the dialogue box"), then press ctrl+a. Clicking blindly selects the whole page.
4. Image: trash the old one. "Add photo/video" opens the native picker, so first hook `HTMLInputElement.prototype.click` to catch the file input. Then use file_upload on that ref.
5. Click Schedule. The date and time are kept.

## First-comment links (learned 17 Dec 2026)
- Open `https://www.facebook.com/100978465496409/posts/<content_id>` (content_id = "Select item with ID …" checkbox labels in the Business Suite published list). Reels redirect to /reel/… with the comment box on the right (~1100,460).
- Comment identity can default to the PERSONAL profile: click the small avatar beside the box and pick the Page Meftahul Amin (the second entry, same photo as the Page) before typing.
- Check existing comments first; the owner sometimes adds the link himself.
