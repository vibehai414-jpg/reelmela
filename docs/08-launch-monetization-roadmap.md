# ReelMela — Launch / Monetization + Roadmap

**Status:** Live product, documented 6 Dec 2026. Launch has not happened yet in the "one real event" sense: the site is live, the product works, but there is no launch event, no real clips, and no real PRO payment taken. This doc is the launch checklist, the money model, and the roadmap in order.

---

## 1. Launch readiness (as of 6 Dec 2026)

### Done (verified 5 Dec 2026)
- All 10 gap-list items built, pushed, live (commits c2845dd + 0b969d2): business campaign view, collaboration workspace, deliverable workflow, publishing proof, notifications, analytics, repeat-hire/CRM, Kuan claims fix, homepage routes, pricing reconciliation.
- All 11 P1 fixes + audit items built, pushed, live (commit f8340e0): event applications on My Campaigns, inline inputs instead of `prompt()`, 50-event cap fix, pro.html wired to pricing config, Announcements drawer link, admin Kuan orders tab, PRO manual process written down, top-bar name (desktop), `mode_switch` analytics, Kuan sign-in flash fix, centred tab bar.
- Firestore rules 405 lines published 5 Dec 16:00 IST (mode_switch in events_log allowlist).
- PRO apply-by-email live (commit a6700cb). Razorpay + UPI Gateway dropped.
- Display stats saved (7 / 42 / 128 / 1,200,000) and verified on the homepage.
- Search visibility Phase 1 live (commit 73946c0): Discover tag, 4 hero images, guides hub, sitemap 35 URLs, llms.txt refreshed.
- Google Search Console verified + sitemap submitted + indexing requested (homepage, 3 how-to pages, guides.html). Bing Webmaster imported + verified + sitemap accepted (35 URLs, Status Success).
- Firebase public-facing name confirmed "ReelMela".
- 19 key pages all HTTP 200.

### Blocking (P0 — must do before a real launch)
1. **Fix the payout over-pool bug.** PRO 1.5× boosts total ₹10,212 on a ₹10,000 pool. Decision needed: renormalise shares or cap harder. **Do not take a real PRO payment until fixed.**
2. **Pick a launch event.** No replacement for the dropped pilot. Needs a date, a venue, and an organiser who is actually running it.
3. **Get real clips.** Feed is 0 clips. The launch event must produce uploads or the feed stays empty.
4. **Decide seeded data: keep as demo (labelled) or clear?** 7 events, 12 shop hire requests, 76 fictional creators. Never present as real traction either way.
5. **reelmela.in KYC** (see §5) — not a launch blocker (reelmela.overc.in is the live address), but it is the long-term home.

### Should do (P1)
- Phone-width verification of My Campaigns / My Work, drawer Announcements tap, centred Upload button, loudspeaker tab, top-bar name, guides page — needs the owner's phone.
- Sharma Sweets (Sat 5 Dec 11 AM, seeded) still shows UPCOMING though the time passed — mark past seeded events LIVE/COMPLETED or clear them; a stale "upcoming" list looks dead.
- Verdict on the 3 rendered marketing videos (unposted). Daily Instagram rhythm (5 posts/day decided 30 Nov; 1 Dec closed at 3 of 5; no schedule set up).
- Real-time listeners on My Campaigns / My Work (fetch-on-load today).

### Known non-blockers (recorded, not launch-stopping)
- Firebase custom action URL cannot be saved (console rejects it; verification emails use the default Firebase handler). Do not keep retrying.
- Homepage has 1 invalid Events structured-data item in Search Console (no Event JSON-LD in the repo; likely a stale crawl). Non-blocking.
- No admin PRO activation toggle yet (activation is by hand; add it if PRO applications grow).

## 2. Monetization (the money model — all prices from `assets/pricing-config.js`)

| Stream | Price | How it is collected today | Status |
|---|---|---|---|
| **Creator PRO** | ₹99/event or ₹199/month (1.5× boost, ₹3,000 cap) | Manual apply-by-email → UPI payment → admin activates by hand within 24h | Live; **no real payment until the over-pool bug is fixed** |
| **Organiser Growth** | ₹4,999/event | Manual (admin) | Live (pricing + pages) |
| **Organiser Premium** | ₹19,999/event | Manual (admin) | Live (pricing + pages) |
| **Organiser Basic** | Free | — | Live |
| **Sponsor** | ₹3,000–₹10,000/event | Manual (admin) | Live (pricing + pages) |
| **Reel Ka Kuan** | ₹2,999 / ₹9,999 / ₹29,999 per swarm | Form + WhatsApp fallback; admin fulfils | Live |
| **Event pool** | ₹10,000/event (organiser-funded) | Split by verified views; cap ₹3,000; minimum ₹100 | Live (rules) |
| **Referral gift card** | 10% of organiser fee (₹500 Growth / ₹2,000 Premium / ₹0 Basic) | Gift card (Amazon/Flipkart/ReelMela), cash-equivalent, not cash, not UPI-withdrawable | Live, E2E-tested 4 Dec 2026 |

**Unit economics (worked example):** a ₹5,000 shop hire buys about 20 rising creators for one day; a ₹10,000 event pool at typical totals pays 2,000 views ≈ ₹200–₹350 per creator. PRO at ₹99/event pays for itself once the 1.5× boost adds more than ₹99 of pool share — how many views that takes depends on the event's total verified views (on the earn.html worked example, 60,000 total views, it takes about 1,200 of the creator's own views).

**What is NOT a revenue stream:** the aftermovie (₹0, free by design — it is the organiser's reason to run the event on ReelMela), the collab reel (free), Mela Meet (free), guides (free — they are the search-traffic engine).

**Payment rules (owner's decisions, do not reverse):** no Razorpay, no UPI Gateway SaaS, no checkout on the site, no Blaze, no paid tier. If volume ever forces a gateway decision, that is the owner's call, not an agent's.

## 3. Growth engine (what actually brings users)

1. **Search + Discover content (Phase 3 of the toolkit):** 2–3 short guides per week from Google Trends (India, past 24h) — fresh angle within 3–4 hours of a breakout, 1200×675 hero, `max-image-preview:large`, Article JSON-LD, honest headline (no clickbait — Feb 2026 Discover core update). Article ideas ready to write: "How much do creators earn per 1,000 views in India?", "College fest reel checklist for organisers", "How to get your shop promoted by 20 local creators". (The first one was drafted 5 Dec 2026 and awaits the owner's publish verdict — do not re-pitch it unprompted.)
2. **Instagram (@reelmela.in):** 5 posts/day decided; bio link https://reelmela.overc.in/events.html. Never post without explicit go-ahead; never retry declined posts.
3. **Backlinks + mentions:** every reel caption and bio links the site; ask organisers and shops to link reelmela.overc.in. AI citations follow web presence.
4. **Weekly 5-min check:** Search Console → Performance (Search + Discover) and Pages. If a page isn't indexed after 2 weeks, request indexing again.
5. **Realistic timeline:** Week 1 — site indexed, brand search shows the site. Weeks 2–4 — a few Discover impressions, first clicks. Month 2+ — steady Discover traffic on fresh articles; ChatGPT/Gemini/Claude start citing ReelMela for "earn money attending events" questions, once pages are indexed and the site has mentions. No appearance is guaranteed on any single post; spikes die in ~48h.

## 4. Roadmap

### Now → launch (next real event)
- [ ] Owner decides: over-pool fix (renormalise vs cap)
- [ ] Owner picks the launch event (date, venue, organiser)
- [ ] Owner decides: seeded data keep-as-demo vs clear
- [ ] Phone-width verification pass (owner's phone)
- [ ] Past seeded events marked LIVE/COMPLETED or cleared
- [ ] First real clips uploaded at the launch event → collab reel + free aftermovie rendered → first real payout
- [ ] First real PRO payment (only after the over-pool fix)

### Launch + 2 weeks
- [ ] 2–3 guides/week publishing rhythm running
- [ ] Instagram 5/day rhythm running (owner's go-ahead per post)
- [ ] First real hire request fulfilled end to end (business → workspace → published proof → verified views)
- [ ] First referral gift card on a real booking
- [ ] Search Console weekly check: brand search, article indexing, Discover impressions

### Month 2–3 (only if the launch works)
- [ ] Admin PRO activation control (mark a user PRO with an expiry) — needed only if PRO applications grow
- [ ] Real-time listeners on My Campaigns / My Work
- [ ] Real creator onboarding drive (seed the next event with real local creators, not the fictional list)
- [ ] reelmela.in migration (after KYC) — see §5
- [ ] Revisit: reviews in repeat-hire, full timeline in the workspace, WhatsApp/email notifications — only if real campaigns ask for them

### Explicitly not on the roadmap
- Payment gateway, backend server, Blaze, automated fraud scoring, Collab-post payouts, video generation, real-time chat. Each was considered and dropped or deferred for a stated reason (see PRD §7).

## 5. reelmela.in migration (blocked on KYC)

Domain bought 28 Nov 2026 via GoDaddy; DNS locked by Registrar Hold pending .IN KYC. After KYC completes:
1. Delete the parked A record.
2. Add the 4 GitHub A records.
3. Replace the www CNAME with `vibehai414-jpg.github.io`.
4. Push the held CNAME bundle (only then may the local CNAME be pushed).
5. Add reelmela.in to Firebase Auth authorised domains.
6. Update the Instagram bio link.
7. Regenerate QR codes.
8. Read `~/workspace/custom-skills/verify_custom_domain_dns_before_redirect/SKILL.md` before the redirect — verify DNS resolves before pointing the site at it.

## 6. Risks

- **Money bug ships before the fix:** a real PRO payout over-pays (₹10,212 on a ₹10,000 pool). Mitigation: no real PRO payment until the fix — enforced by process, not code.
- **Empty shop window:** 0 clips, seeded events aging past their dates. Mitigation: the launch event must produce uploads; stale seeded events marked or cleared.
- **Seeded data mistaken for traction:** by the owner, by an agent, or by a visitor. Mitigation: label demo content; never quote seeded numbers as growth.
- **Discover/AI visibility never arrives:** Google decides. Mitigation: the toolkit removes every technical blocker; the content rhythm is the only lever left, and it is weekly work, not a one-time fix.
- **Manual operations don't scale:** PRO activation, payout verification, announcements, and Kuan fulfilment are all by hand. That is fine at launch scale and is the operating model — automate only when the owner asks, and only the specific step that hurts.
