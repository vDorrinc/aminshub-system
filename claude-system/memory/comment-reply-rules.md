---
name: comment-reply-rules
description: "Rules for replying to Amin's Hub YouTube comments — facts only, no personal advice, never give phone number, invite to Facebook page"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ebe49c26-8457-4537-b885-53c85a69d8e5
  modified: 2026-12-06T11:46:03.941Z
---

When replying to viewers' YouTube comments on Amin's Hub (asked 6 Dec 2026):
- Answer only with real, checkable information. Point to official sources (BMET, immigration.govt.nz, enterprise.gov.ie, canada.ca, travel.state.gov, make-it-in-germany.com).
- No personal advice: no agency recommendations, no salary or cost promises for a person, no "you should go".
- Never give the user's phone or WhatsApp number. Contact requests get an invite to the Facebook page instead: https://www.facebook.com/meftahulofficial (an invite to join it can go in any reply).
- Add a warning: don't pay anyone who asks for money in the channel's name.

**Why:** the channel covers visas and overseas jobs. Viewers ask for personal help and contact numbers, and wrong or personal advice could cause them real harm.

**How to apply:**
1. Draft the replies in `youtube/comment-replies-<date>.md`.
2. Get the user's approval before posting. Each reply is a public message posted in the user's name.
3. vidIQ cannot post replies for this channel (`canReply` false as of 6 Dec 2026). Post through YouTube Studio in Chrome on the Amin's Hub account (`studio.youtube.com/video/<id>/comments`).
   - Match comments by @handle, not Bangla text: the য় Unicode differs.
   - Remove the "Unresponded" chip and use Search for comments that are hidden or far down the list.
   - Post at most 3 replies per JS run.
4. Afterwards, re-fetch the comments with vidIQ to confirm each one has exactly one reply.

The first batch of 37 replies was posted on 6 Dec 2026 (see youtube/comment-replies-2026-12-06.md).

Related: [[youtube-growth-manager-role]], [[ferar-ticket-series]].
