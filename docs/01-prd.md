# ReelMela — Product Requirements Document (PRD)

**Status:** Live product, documented 6 Dec 2026. This PRD describes what is built and live at https://reelmela.overc.in/, not a future concept. Where something is still open, it is marked **OPEN** in one line — not presented as done.

**Owner:** Gopal Agrawal (vibehai414@gmail.com). Repo: `vibehai414-jpg/reelmela`, branch `main`, served by GitHub Pages from the repo root.
**Live site:** https://reelmela.overc.in/ · **Admin sign-in:** agrawalgopal777@gmail.com only (vibehai414@gmail.com is NOT admin).

---

## 1. Problem

At a college fest or local event, 500 people film the same moment on their phones. Each posts a solo reel and gets ~200 views. The audience is fragmented, the organiser gets no usable coverage, and nobody earns anything.

## 2. Goal

Turn one event's scattered filming into one collaborative output and one income stream:

- Everyone at the event uploads 15–30 second clips to that event.
- ReelMela makes **ONE collab reel** (every contributor tagged) and **ONE free aftermovie**.
- Creators earn from the event's prize pool, paid on verified views of the **one video they post on their own account**.

Tagline: **"Don't post alone. Post together, go viral together, earn together."**
Positioning: **"ReelMela is place to earn money via attending events."**

## 3. Target users

| User | Who | What they want |
|---|---|---|
| **Creator** | Local creators in Indore and Bhopal (foodie, fashion, vlog, tech, fitness, dance, comedy, music, travel, lifestyle). Star (big reach) and Rising (local/new). | Earn money by attending events; get hired by shops; grow reach. No follower minimum. |
| **Organiser** | College fests, event organisers, wedding families. | One collab reel + one free aftermovie for their event; creators who actually show up. |
| **Business / shop** | Local shops, gyms, cafes, boutiques in Indore/Bhopal. | Hire 3–20 local creators in one go, one budget, paid by verified views. Example: ₹5,000 hires about 20 rising creators. |
| **Sponsor** | Local brands. | Brand inside the reel everyone watches. |
| **Admin** | Gopal (owner). | Approve events/creators/hire requests, verify payouts, run announcements, keep the site honest. |

**Geography:** Indore and Bhopal only. (An earlier focus was dropped on 4 Dec 2026 and must not be reintroduced anywhere on the site or in social posts.)

**Age gate:** 18+ only, enforced at signup (welcome.html requires the 18+ tick).

## 4. Core features (live)

### 4.1 Events
- **Lifecycle:** organiser creates → `PENDING` → admin approves → `UPCOMING` → admin goes `LIVE` → (admin can also Reject / Edit / Delete). Organiser can edit only while `PENDING`; after approval only the admin changes it. Admin-created events save directly as `UPCOMING`.
- **Shared event form** (`assets/event-form.js`, used on events.html, organisers.html, admin.html): organiser name/email/phone, event type, event name, date, venue, visibility, prize pool, work location (onsite/remote), creator types, script, audio, notes, creator quota.
- **Quota bands:** 10–20, 20–30, 30–50, 50–90, 90–100 (top number saved as `quota`). Accept/Reject updates `approvedCount` matched by event name. Creators see only the **% of quota approved**, never raw counts; admin sees count/quota/%.
- **Event details** (`event.html?id=<docId>` or `?name=<event name>`): organiser's brief (script, audio, creator types, work mode, clip length), apply-to-join form (Instagram handle required; WhatsApp/mobile optional; name optional/prefilled). Applications save as `PENDING`; event.html stamps `organiserUid` from the event's organiser onto new applications.
- **Live state (5 Dec 2026):** 7 events, all UPCOMING, all seeded/demo (see §9). 0 clips in the feed.

### 4.2 Creator applications & collaboration workspace
- Applications (`applications` collection) link to projects **by name**, not doc ID. Status: `PENDING` → `ACCEPTED` / `REJECTED`. Admin and the project owner (My Campaigns) can Accept/Reject; approving a creator also accepts their pending applications.
- **My Campaigns** (`my-campaigns.html`): a signed-in business sees only its own hire requests (`organiserUid == uid`) plus its event applications under a "Your events" section (grouped by event name, same Accept/Reject + workspace).
- **My Work** (`my-work.html`): a creator's accepted applications, with the deliverable workflow.
- **Deliverable state machine** (per accepted application):
  `not_started → draft_submitted → under_review → revision_requested → approved → published → verified`
  Revision reason is required (`revisionReason`) and recorded. Timestamps recorded at each step. The creator can only set `draft_submitted` / `published` — never approve their own work (enforced in Firestore rules).
- **Publishing proof:** creator submits the published post URL (`postUrl`, `publishedAt`); admin-only Verify (`appVerify` in admin, prompts for views → `verifiedViews` + `verifiedAt`). The payout-post flow is reused unchanged for actual payout.
- **Notifications:** in-app only, via the `messages` collection. Fired on accepted/rejected, revision requested, deliverable approved, post verified (→ creator); new application, draft submitted, post published (→ business). Fire-and-forget. Shape: `{to, from, title, text, createdAt, readBy: [], applicationId}`. No WhatsApp/email notifications exist.
- **Analytics:** computed from existing collections, no new collection. Per-campaign totals (My Campaigns), creator stats strip (My Work), "Your collaborations" box (wallet). Wallet stats need sign-in.

### 4.3 Hire requests (business → creators)
- Business form (`business.html`) saves to `hireRequests` — no sign-in required. Fields: name, contact, place, group, workMode (`onsite`/`remote`), creatorTypes, category, budget, status, createdAt, plus `organiserUid`/`organiserEmail` when signed in. Unsigned-in requests stay admin-only.
- Categories: Promote from home, Event coverage, Shop visit, Product review, Pre-event hype, Brand shoot.
- Creator types: Vlog, Foodie, Travel, Fashion, Tech, Fitness, Comedy, Music, Dance, Lifestyle.
- Status: `PENDING` → `CONFIRMED` / `REJECTED` (admin). Reads are admin or owner only; contact info is never public.
- **Repeat hire / CRM:** `savedCreators` collection — ★ Save creator, Hire again → `business.html?rehireType=<type>`; completed campaign count on profile.html. No reviews.

### 4.4 Payout model (the money rules — do not change without the owner)
- **Aftermovie pays ₹0.** Payout is only on the **one video each creator posts on their own account**, with ReelMela mentioned, tagged, and collaged in. No Collab post (views must stay per-account).
- **Pool:** ₹10,000 per event. Split by verified views on each creator's own payout post. **Cap 30% (₹3,000)** per creator. **Minimum ₹100**, below which it rolls over. PRO boost **1.5×**, still capped at ₹3,000.
- Worked example (earn.html): 30,000 / 20,000 / 10,000 verified views split the ₹10,000 pool by share.
- Creator earnings guide: 2,000 views ≈ ₹200–₹350 at typical totals, more with PRO.
- **Withdrawals:** wallet.html, UPI, minimum ₹100 (`withdrawals` collection, status `requested`; admin marks paid with a UPI transaction ID, which atomically writes a `ledger` entry in integer paise). Payout-post anomaly flags (duplicate URL, zero/missing views, views > 1,000,000) are review aids, not automated fraud scoring.
- **OPEN — payout over-pool bug:** PRO 1.5× boosts without renormalisation total **₹10,212 on a ₹10,000 pool** (simulation, 2 Dec 2026). Decision pending: renormalise shares so the total never exceeds the pool, or cap harder. Do not take a real PRO payment until fixed.

### 4.5 PRO (creator subscription) — manual, by email
- **Prices:** ₹99/event or ₹199/month. Benefits: PRO badge, first-15-seconds placement flag in the aftermovie, HD download, 1.5× earning boost (₹3,000 cap).
- **Flow (no checkout exists):** creator taps "Apply for PRO" on pro.html → pre-filled email to vibehai414@gmail.com (subject "PRO application — ₹99/event" / "PRO application — ₹199/month", body asks name + Instagram handle + event) → admin replies with payment details (UPI) → creator pays and sends proof (UTR/screenshot) → admin activates PRO by hand, target within 24 hours of payment. No automatic renewal, no 1-click cancel — cancel by emailing vibehai414@gmail.com. Full process: `files/pro-manual-process.md`.
- Razorpay and the UPI Gateway SaaS were both evaluated and **dropped by the owner on 5 Dec 2026**. Do not reintroduce either.

### 4.6 Refer and earn (gift card, not cash)
- A verified creator (admin-approved, `creators` status `approved`) who refers/organises an event gets an assured gift card worth **10% of the organiser fee** when the event books: Growth ₹4,999 → **₹500**, Premium ₹19,999 → **₹2,000**, Basic free → **₹0**. Cash-equivalent, not cash, not withdrawable via UPI; no cap on referrals.
- `earn.html` form saves to `referrals` (status `PENDING`); admin verifies by Instagram ID + approved status, selects package/brand (Amazon/Flipkart/ReelMela) + optional code; Confirm sets `CONFIRMED` + fee + credit = round(fee × 0.10) + giftBrand/giftCode. wallet.html shows confirmed gift cards matched by referrer name (case-insensitive).

### 4.7 Reel Ka Kuan (swarm advertising)
- A business buys a swarm of creators for one product/link. Tiers: **200 CC / 25 creators / ₹2,999**; **350 CC / 100 creators / ₹9,999**; **Maruti / 350–500 creators / ₹29,999**. Form saves to `kuanCampaigns` + WhatsApp fallback; admin has a Kuan orders tab (tier, product link, hook, phone, date, source; Delete + WhatsApp link). Creators claim a slot via `kuanSubmissions`.
- Copy rule (fixed 5 Dec 2026): no "Escrow", no "Guaranteed Swarm Deployment within 48 hrs", no algorithm/viral language. Live line: "Pay by UPI · Campaigns go live within 48 hrs of confirmation". The only remaining "guaranteed" is the disclaimer "not guaranteed" — intentional.

### 4.8 Mela Meet, upload, feed, aftermovie, chatbot
- **Mela Meet** (`meet.html`): opt-in, 18+ only. Mutual like reveals the Instagram ID. "Hidden until match" is UI-level, not data-level. Block/report supported.
- **Upload** (`upload.html`): sign-in required; 15–30 sec clip (MP4/MOV/WEBM, up to 100 MB), teleprompter (front camera, script band near lens, speed options, 128 BPM pulse, MediaRecorder 720p/2.5 Mbps, auto-stop 30s). Uploads go to **Cloudinary free** (unsigned preset `reelmela-clips`, cloud `gmppxw8j`), clip doc saved to Firestore with `uid`. Clips collection is 0 as of 5 Dec 2026.
- **Feed** (`feed.html`): vertical feed of clips, likes, comments, Earn badge. Phone snap-scroll/autoplay.
- **Aftermovie** (`aftermovie.html`): free aftermovie per event; pays ₹0. Engine is a Python/MoviePy/Colab notebook (`~/workspace/reelmela-admin/docs/aftermovie-engine.ipynb`) — ranks clips, downloads from Cloudinary, stitches crossfades/title/music, exports horizontal/vertical/collab/Hindi cuts. Nothing to render until real clips exist.
- **Chatbot** (`assets/chatbot.js`): rule-based, no backend, on public pages; fallback mailto vibehai414@gmail.com. Removed from organisers.html; admin.html never had it.

### 4.9 Admin
- `admin.html`: Events (create/Approve/Go live/Reject/Delete, bulk approve-all), Hire requests (with WFH counts), Referrals, Creators, Clips, Payout posts, Applications (with "Recount joins"), Kuan orders, Announcements (Messages tab renamed), Ledger, Insights (first-party analytics), Settings (display stats).
- **Display stats** (`siteStats/display`): liveEvents, creators, clips, totalViews. A saved value > 0 wins over the real count; blank/0 falls back to real. **Saved 5 Dec 2026: 7 / 42 / 128 / 1,200,000** (homepage shows "1.2M").
- Admin gate: verified email + `admins/{uid}` doc (admins/3VDUCEMbAcYs1Tr1Uowa2DuHEg22, role `owner`) or the transition email agrawalgopal777@gmail.com. Rules published 5 Dec 2026 (405 lines).

### 4.10 Search visibility (live since 5 Dec 2026)
- `max-image-preview:large` on all 38 public pages; og:image/twitter:image are real 1200×675 images (`assets/img/`, no page uses the 512px logo); Article JSON-LD with `image` on the 3 how-to pages; `guides.html` hub in drawer nav; sitemap 35 URLs (lastmod 2026-12-05); `llms.txt` current; robots.txt allows all major AI crawlers (GPTBot, ClaudeBot, Google-Extended, OAI-SearchBot, Claude-SearchBot, PerplexityBot) and disallows /admin.html.
- **Google Search Console:** property https://reelmela.overc.in/ verified via HTML file (`google64243c716fa6dc14.html` — do not delete it from the repo root); sitemap submitted (Status Success, 34 pages discovered); indexing requested for homepage, 3 how-to pages, guides.html. Homepage IS indexed; the 3 articles + guides were not yet indexed at request time.
- **Bing Webmaster Tools:** imported from Search Console (Role Administrator), verification carried over, sitemap accepted — 35 URLs discovered, Status Success, 0 errors/warnings. Reports take up to 48h to reflect.
- **OPEN — homepage structured-data warning:** Search Console reports 1 invalid Events item. No Event JSON-LD exists in the repo; likely a stale crawl or Google inferring from event listings. Non-blocking; investigate only if it recurs.

## 5. User flows (happy path)

1. **Creator earns:** signs in with Google → picks Creator role → browses events → applies (Instagram handle) → organiser/admin accepts → films 15–30 sec at the event → uploads clip → posts ONE video on own account (ReelMela tagged) → submits post URL → admin verifies views → payout from the ₹10,000 pool → withdraws via UPI (min ₹100).
2. **Organiser runs an event:** signs in → picks Organiser role → creates event (PENDING) → admin approves (UPCOMING) → creators apply → organiser accepts, runs the workspace (draft → review → approve → published → verified) → collab reel + free aftermovie.
3. **Shop hires creators:** business.html form (no sign-in needed) → admin confirms → creators apply → business accepts in My Campaigns → workspace → published proof → pay by verified views.
4. **PRO:** pro.html → apply by email → pay UPI → admin activates within 24h.
5. **Referral:** earn.html form → event books → admin confirms → gift card in wallet.

## 6. Success metrics

- Launch bar (original, still the bar): 1 real event, 30 uploads, 1 collab reel > 50,000 views, 5 PRO sales.
- Then: real clips in the feed (currently 0), real creators applying (currently 76 fictional seeded creators), real hire requests (currently 12 seeded + 1 real: Prateek Singh Thakur, "Four more shorts", ₹5,000, 4 Dec 2026).
- Search: brand search "ReelMela" shows reelmela.overc.in; how-to articles indexed; Discover impressions within 2–4 weeks (not guaranteed — Google decides).

## 7. Non-goals (do not build)

- No payment gateway (Razorpay / UPI Gateway dropped 5 Dec 2026; PRO is manual).
- No backend server, no Blaze/paid Firebase tier, no paid upgrades of any kind.
- No WhatsApp/email notifications (in-app only).
- No reviews, no full timeline/messaging in the workspace, no real-time listeners on My Campaigns/My Work (fetch-on-load today).
- No automated fraud scoring (anomaly flags are review aids only).
- No Collab-post payouts (views must stay per-account).
- No video generation (unavailable in the user's region — do not retry or work around).

## 8. Open decisions (need the owner)

1. Payout over-pool fix — renormalise or cap harder? (blocks real PRO payments)
2. Pick the launch event to replace the dropped pilot — date, venue, organiser.
3. Seeded data: keep as demo (labelled) or clear? (7 events, 12 shop hire requests, 76 fictional creators)
4. reelmela.in KYC (GoDaddy .IN Registrar Hold) — then migrate DNS (see 03-architecture.md §8).
5. Verdict on the 3 rendered marketing videos (still unposted — post only on explicit go-ahead).
6. Firebase custom action URL could not be saved (console rejects it after 4 attempts, 5 Dec 2026) — verification emails use the default Firebase handler. Do not keep retrying.

## 9. Seeded / demo data — never present as traction

- 7 events (Indore Food Fest, Tech Zone Product Launch, Indore Garba Night, IPS Annual College Fest, Bhopal Music Fest, Sharma Sweets Shop Promotion, Sharma Family Wedding) — seeded 4 Dec 2026, all UPCOMING.
- 12 Indore shop hire requests (Sharma Sweets ₹5,000 … Spice Route ₹15,000) — seeded 4 Dec 2026, all CONFIRMED.
- 76 fictional creators (Foodie 20, Fashion 16, Lifestyle/Vlog 14, Tech 8, Fitness 6, Dance/Music 6, Comedy/Travel 6; 12 Star / 64 Rising; Indore, Bhopal, Ujjain, Dewas, Ratlam) — fictional, not real people.
- 144 seeded applications across 13 projects; later total 213 accepted. Seeded hire requests/applications carry no `organiserUid`, so they stay admin-only; My Campaigns/My Work work for new submissions that carry the uid.
- Display stats (7 / 42 / 128 / 1.2M) are saved display values, not live counts (real clips = 0).
- Do not delete old events merely because they are old — the owner said so on 5 Dec 2026.
