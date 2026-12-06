# ReelMela — User Stories / Use Cases

**Status:** Live product, documented 6 Dec 2026. Every story below maps to a page and a Firestore collection that exist today. "Done" means the story works live, not that it is written here. Stories marked **OPEN** are real gaps, not done work.

Personas: **Creator** (local creator, Star or Rising), **Organiser** (event organiser), **Business** (shop / brand hiring creators), **Sponsor**, **Admin** (Gopal, owner), **Visitor** (signed-out browser).

---

## Creator stories

1. **Discover a live event.** As a creator, I open events.html and see live/upcoming events with date, venue, prize pool and quota % filled, so I can pick one to attend.
   *Acceptance:* events list loads from Firestore `events` (public read); creators see only % of quota approved, never raw counts. *Live.*
2. **Apply to an event.** As a creator, on event.html I apply with my Instagram handle (required) and optional WhatsApp number, so the organiser can consider me.
   *Acceptance:* application saves to `applications` as PENDING with `organiserUid` stamped from the event's organiser; Instagram handle required. *Live.*
3. **See my applications.** As a creator, on my-work.html I see my accepted applications and their deliverable state, so I know what to do next.
   *Acceptance:* query by `creatorId == uid`; owner/creator reads enforced by rules. *Live.*
4. **Submit a draft.** As a creator, on an accepted application I submit a draft link, so the business can review it before I publish.
   *Acceptance:* sets `deliverable = draft_submitted`, `draftUrl`, `draftSubmittedAt`; inline input (no popup). Creator cannot set any other deliverable state. *Live.*
5. **Handle a revision.** As a creator, when a revision is requested I see the reason and can resubmit, so I am not guessing what to fix.
   *Acceptance:* `revisionReason` is required and shown; state returns to `draft_submitted` on resubmit. *Live.*
6. **Publish and prove it.** As a creator, I submit my published post URL, so the business and admin can verify my views.
   *Acceptance:* sets `deliverable = published`, `postUrl`, `publishedAt`; admin-only Verify records `verifiedViews` + `verifiedAt`. *Live.*
7. **Get paid from the pool.** As a creator, my verified views on my own video earn a share of the ₹10,000 pool (cap ₹3,000, minimum ₹100), so attending events pays.
   *Acceptance:* payout-post flow on earn.html/wallet.html; PRO 1.5× boost capped at ₹3,000. **OPEN:** over-pool bug — PRO boosts can total ₹10,212 on a ₹10,000 pool; decision pending (see PRD §4.4).
8. **Withdraw earnings.** As a creator, in wallet.html I request a UPI withdrawal (minimum ₹100) and see it marked paid with a transaction ID.
   *Acceptance:* `withdrawals` create requires amount ≥ 100 and a UPI ID; status changes are admin-only; paid writes a `ledger` entry in paise. *Live.*
9. **Apply for PRO.** As a creator, on pro.html I apply for PRO (₹99/event or ₹199/month) by email and get activated within 24 hours of payment.
   *Acceptance:* mailto to vibehai414@gmail.com with pre-filled subject/body; no checkout on the page. *Live (manual).*
10. **Refer an event and earn a gift card.** As a verified creator, I refer/organise an event on earn.html and get a gift card worth 10% of the organiser fee when it books.
    *Acceptance:* `referrals` PENDING → admin verifies Instagram ID + approved status → CONFIRMED with credit = round(fee × 0.10); wallet shows the card (brand, value, code or "code coming soon"). *Live.*
11. **Meet other creators.** As a creator (18+), I opt into Mela Meet and my Instagram ID is revealed only after a mutual like.
    *Acceptance:* opt-in, 18+ gate, mutual-like reveal, block/report. *Live (UI-level hidden-until-match).*
12. **Upload a clip at an event.** As a creator, on upload.html I film 15–30 seconds (teleprompter optional) and upload it to the event, so it can join the collab reel and aftermovie.
    *Acceptance:* sign-in required; clip saves to Cloudinary + `clips` doc with `uid`; MP4/MOV/WEBM up to 100 MB. *Live (0 clips as of 5 Dec 2026).*

## Organiser stories

13. **Create an event.** As an organiser, I create an event (name, date, venue, pool, quota, creator types, script, audio) and it goes to the admin for approval.
    *Acceptance:* shared form (`assets/event-form.js`); organiser saves PENDING; organiser can edit only while PENDING. *Live.*
14. **See who applied to my event.** As an organiser, on my-campaigns.html under "Your events" I see applications grouped by event name and can Accept/Reject them.
    *Acceptance:* grouped by event name; Accept/Reject updates `approvedCount` by event name. *Live (fixed 5 Dec 2026).*
15. **Run the collaboration.** As an organiser, on an accepted application I review drafts, request revisions with a reason, approve, and verify the published post.
    *Acceptance:* full deliverable state machine; owner can only change `status`, `reviewedAt`, `deliverable`, `revisionReason`, `approvedAt` — never the draft, post link, or Verified mark (rules). *Live.*
16. **Get a collab reel + free aftermovie.** As an organiser, my event gets one collab reel (all creators tagged) and one free aftermovie.
    *Acceptance:* aftermovie engine (Python/MoviePy notebook) renders from Cloudinary clips; aftermovie pays ₹0. *Live (engine ready; no real clips yet to render).*

## Business / shop stories

17. **Hire creators in one go.** As a shop, on business.html I submit a hire request (place, budget, creator types, work mode, category) without signing in, and the admin confirms it.
    *Acceptance:* saves to `hireRequests` as PENDING; signed-in businesses attach `organiserUid` so it appears in My Campaigns. *Live.*
18. **Track my campaign.** As a signed-in business, on my-campaigns.html I see only my hire requests and their applicants, with Accept/Reject and the workspace.
    *Acceptance:* query by `organiserUid == uid`; unsigned-in requests stay admin-only. *Live.*
19. **Get notified.** As a business, I get an in-app notification when someone applies, submits a draft, or publishes.
    *Acceptance:* `messages` doc to the business uid, fire-and-forget. *Live (in-app only — no WhatsApp/email).*
20. **See campaign performance.** As a business, on my-campaigns.html I see per-campaign totals (applicants, accepted, published, verified views).
    *Acceptance:* computed from existing collections. *Live.*
21. **Rehire a creator I liked.** As a business, I save a creator (★) and hire them again in one tap.
    *Acceptance:* `savedCreators` collection; Hire again prefills `business.html?rehireType=<type>`; completed campaign count on profile. *Live (no reviews).*
22. **Launch a swarm.** As a business, on reel-ka-kuan.html I buy a creator swarm (₹2,999 / ₹9,999 / ₹29,999) for one product link and hook.
    *Acceptance:* order saves to `kuanCampaigns` + WhatsApp fallback; admin Kuan orders tab lists it. *Live.*

## Sponsor story

23. **Sponsor an event.** As a sponsor, I buy a placement (₹3,000–₹10,000/event) so my brand is inside the reel everyone watches.
    *Acceptance:* sponsor pricing on pricing.html/sponsors.html; packages from `assets/pricing-config.js`. *Live (pricing + pages; fulfilment is manual via the admin).*

## Admin stories

24. **Approve everything.** As admin, I approve/reject events, creators, hire requests, referrals, applications (single + bulk), and go events LIVE.
    *Acceptance:* admin.html tabs + bulk approve-all; approving a creator also accepts their pending applications. *Live.*
25. **Verify payouts.** As admin, I verify a published post's views and mark withdrawals paid with a UPI transaction ID.
    *Acceptance:* `appVerify` prompts for views → `verifiedViews`/`verifiedAt`; "Mark paid" writes the ledger entry atomically. *Live.*
26. **Announce to users.** As admin, I send announcements to all users or one user, and users see unread dots + Mark read/all.
    *Acceptance:* `messages` with `to: 'all'` or a uid; announcements.html inbox. *Live.*
27. **Set the public numbers.** As admin, in Settings I save display stats (liveEvents, creators, clips, totalViews) shown on the homepage.
    *Acceptance:* `siteStats/display`; saved value > 0 wins over real counts. *Live (saved 5 Dec 2026: 7 / 42 / 128 / 1,200,000).*
28. **See what's happening.** As admin, on Insights I see first-party funnel analytics (signups, uploads, event creates, mode switches).
    *Acceptance:* `events_log` append-only, admin-only reads. *Live.*

## Visitor stories

29. **Understand the product in 30 seconds.** As a visitor, the homepage tells me the three routes (Events / Hire Creators / Launch a Swarm) and what creators earn.
    *Acceptance:* 3-route section at the top of index.html; stats strip; tagline. *Live.*
30. **Learn how it works.** As a visitor, guides.html and the 3 how-to articles answer "how do I promote an event / hire influencers / what does an aftermovie cost".
    *Acceptance:* guides hub in drawer nav; Article JSON-LD; 1200×675 og images. *Live.*

## OPEN (real gaps — not done)

- **A:** Real-time updates on My Campaigns / My Work (fetch-on-load today; new applications appear only after refresh).
- **B:** Launch event picked (none yet — the original pilot was dropped).
- **C:** Real clips in the feed (0 today).
- **D:** Real creator onboarding (76 creators are fictional seeds).
- **E:** Admin PRO activation control (activation is by hand today; no admin toggle exists yet).
- **F:** reelmela.in live (blocked on GoDaddy .IN KYC).
