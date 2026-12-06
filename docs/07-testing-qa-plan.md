# ReelMela — Testing / QA Plan

**Status:** Live practice, documented 6 Dec 2026. ReelMela has almost no automated tests — QA is manual, live, and checklist-driven. This doc records what exists, what the manual pass looks like, and what to check before any push. It does not invent a test suite that isn't there.

**Golden rule:** a change is not done until it is verified on the live site. "Push succeeded" is not verification. GitHub Pages lags ~60 seconds after a push — wait, then check.

---

## 1. What automated testing exists

| What | Where | How to run |
|---|---|---|
| Node unit test for event-date parsing | `tests/event-date.test.js` | `node tests/event-date.test.js` (plain Node + `node:assert/strict`; no package.json, no test runner, no CI) |
| Playwright skill | `.agents/skills/playwright-cli/` (SKILL.md + references) | For scripted browser checks; no Playwright test files are checked into the repo |
| Nothing else | — | No CI, no lint config, no E2E suite in the repo |

The one test covers `assets/js/event-date.js` (`isPastUpcoming`, `parseEventDate`) — 13 assertions, frozen at 14:56 IST on 5 Dec 2026. It encodes real behaviour: LIVE events stay visible (end time unknown), date-only events stay open until end of India-local day, unparseable dates are preserved, yearless dates far in the past are preserved as year-ambiguous. **Run it before touching `event-date.js` or any event-listing logic.** If it fails, the event list is wrong — stop and fix it.

**What is NOT covered by any automated test:** auth flows, Firestore rules, payout maths, the deliverable state machine, admin actions, phone-width layout. All of those are manual (below).

## 2. Pre-push checklist (every bundle)

- [ ] `node tests/event-date.test.js` passes (if event/date code changed — run it anyway, it's fast).
- [ ] Read the diff. Check: no price changed (`assets/pricing-config.js` untouched unless the owner said so), no dropped-geography mention, no Razorpay/UPI Gateway, no new paid dependency, no `CNAME` in the push, `google64243c716fa6dc14.html` still present.
- [ ] Check escaping everywhere user input is rendered (creator names, event names, comments, messages).
- [ ] If `firestore.rules` changed: re-read the whole file, confirm the change is minimal, and plan the manual console publish (paste → verify line count + version timestamp → Publish). Rules are never deployed automatically.
- [ ] If a new page was added: it copies the nearest existing page's `<head>` — `max-image-preview:large` (straight quotes), og:image + twitter:image at 1200×675, canonical, Article JSON-LD if it's a guide, drawer + footer links, sitemap + llms.txt entries.
- [ ] Remote `main` HEAD checked; local snapshot re-synced if behind; no stale-file clobber risk.

## 3. Live verification checklist (after every push, ~60s wait)

- [ ] Every touched page returns **HTTP 200** live, with the changed content actually present.
- [ ] Homepage loads: stats strip shows the saved display numbers (7 / 42 / 128 / 1.2M), 3-route section present, bottom tab bar 6 tabs with Upload centred.
- [ ] No console errors on the touched pages (open DevTools once per bundle).
- [ ] Service worker did not serve a stale asset — if JS/CSS changed, the `?v=` version was bumped.
- [ ] Firestore public REST: public collections readable; admin/owner collections return **PERMISSION_DENIED** (e.g. `applications`).
- [ ] If rules were published: console shows the new version timestamp and 405 lines (current), no syntax errors.

## 4. Phone-width QA (the audience is on phones)

Desktop checks do not count for layout. Check on a real phone — the owner's phone screenshot beats a desktop check.

- [ ] Drawer opens, all groups present, Announcements + Guides links work.
- [ ] Bottom tab bar: 6 tabs, Upload centred, loudspeaker (Announcements) tab tappable, mode tab works (long-press 600ms to switch Creator/Organiser — unconfirmed, verify).
- [ ] Top bar: name next to avatar on desktop; hidden below 760px; name still in avatar dropdown.
- [ ] My Campaigns / My Work: sign-in gate, Accept/Reject, workspace actions, inline inputs (no `prompt()` popups), 4-column stats grid on My Work.
- [ ] Feed: snap-scroll + autoplay sane with real clips (no real clips yet — check with the first real upload).
- [ ] Forms: event form, hire form, referral form, PRO apply — all submittable by thumb, no horizontal scroll.
- [ ] guides.html renders cleanly at phone width.

**Still unverified at phone width (5 Dec 2026):** My Campaigns / My Work pages, stats grid, drawer Announcements tap, centred Upload button, loudspeaker tab, top-bar name, guides page. These need the owner's phone.

## 5. Flow tests (manual E2E, run before launch and after any flow change)

Run these as a signed-in test user (not the admin account) plus the admin account where noted. Delete test docs afterwards.

1. **Creator earns (happy path):** sign in with Google → Creator role → apply to an event (Instagram handle) → admin accepts → submit draft → owner requests revision with reason → resubmit → owner approves → submit post URL → admin verifies views → payout shows in wallet → request UPI withdrawal (≥ ₹100).
2. **Organiser event:** create event → PENDING → admin approves → UPCOMING → applications appear under "Your events" on My Campaigns → Accept/Reject works → approvedCount/% updates.
3. **Business hire:** submit hire request unsigned-in (stays admin-only) and signed-in (appears in My Campaigns) → admin confirms → creator applies → business accepts → workspace runs end to end.
4. **PRO apply:** pro.html → apply by email → pre-filled mailto to vibehai414@gmail.com with correct subject/body for both plans.
5. **Referral:** earn.html form → admin confirms Growth (₹500) and Premium (₹2,000) → wallet shows gift card with brand + code/“code coming soon”.
6. **Kuan order:** reel-ka-kuan.html → submit a tier order → appears in admin Kuan orders tab with Delete + WhatsApp link.
7. **Announcements:** admin sends to all → user inbox shows unread dot → Mark read / Mark all works.
8. **Mela Meet:** opt-in (18+), mutual like reveals Instagram ID, block/report work.
9. **Negative tests (rules must hold):** creator cannot approve own work; owner cannot set deliverable to `draft_submitted`/`published`; creator cannot set deliverable to `approved`/`verified`; unsigned-in user cannot read `applications`/`hireRequests`; a user cannot set `role: 'admin'` or `adminBlocked` on their own profile; vibehai414@gmail.com sees NOT AUTHORISED on admin.html.
10. **Payout maths (do by hand, every time the formula is touched):** 30k/20k/10k views → shares of ₹10,000; cap ₹3,000; minimum ₹100 rollover; PRO 1.5× capped at ₹3,000. **And the over-pool check:** total must never exceed the pool — currently it can (₹10,212), which is an open bug, not a passing test.

## 6. Search & Discover checks (after any content publish)

- [ ] Page live (HTTP 200) with `max-image-preview:large`, og:image 1200×675 (not the logo), Article JSON-LD with `image` (guides only).
- [ ] URL in `sitemap.xml` (lastmod = publish date) and in `llms.txt`.
- [ ] Guides hub card links to it; footer Resources column links to it.
- [ ] Request indexing in Search Console (URL Inspection → Request indexing).
- [ ] After 24–48h: Search Console → Performance → Discover for impressions/clicks; Pages for indexing errors. No appearance is guaranteed.

## 7. Regression risks (things that have broken before)

- **Stale local copy clobbering remote work** — re-sync before every push; check live pages for lines the local copy may be missing.
- **Stale service-worker assets** — bump `?v=` on changed CSS/JS; auth/admin pages bypass the SW.
- **Rules paste glitch** — the console editor once replaced the rules with "79". Always verify before Publish.
- **Push tool snapshots at call time** — if an approval card sits open while files change, the old snapshot pushes.
- **Binary files via the push tool** — corrupted. Use the GitHub web UI for images/fonts.
- **The 50-item cap** — list queries with `limit(50)` break silently past 50 events; the fix (chunked `in` queries of 10 by name) must be re-checked whenever a new list query is added.
- **Seeded data leaking into "real" views** — any new count, list, or stat must exclude or label seeded docs; seeded hire requests/applications have no `organiserUid`.

## 8. What "done" means for QA

A bundle passes QA when: the pre-push checklist is done, the live checklist passes on every touched page, phone-width is checked (or explicitly flagged as needing the owner's phone), the flow tests pass for any flow touched, and the report says what was verified and what was not. A bundle that only passed on desktop, or only "push succeeded", is not done.
