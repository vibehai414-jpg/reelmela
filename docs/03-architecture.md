# ReelMela — Architecture

**Status:** Live, documented 6 Dec 2026. The architecture is deliberately boring: a static site + Firebase, no backend server, no paid tier. That is the design, not a gap — the owner is free-first and the product must run on ₹0/month infrastructure.

---

## 1. System overview

```
User (phone browser, PWA)
  │  GitHub Pages (static HTML/CSS/JS, repo root)
  ├─ Firebase Auth (Google-only sign-in)
  ├─ Firestore (production mode, asia-south1) — all data
  ├─ Cloudinary free (unsigned upload) — clip video files
  └─ No backend server. No Cloud Functions. No Blaze.
```

- **Live URL:** https://reelmela.overc.in/ (GitHub Pages, `server: GitHub.com`, DNS → `vibehai414-jpg.github.io`, IPs 185.199.108–111.153).
- **Repo:** `vibehai414-jpg/reelmela`, branch `main`, public. GitHub Pages serves the **repo root**. `site/` is a separate older variant, NOT a mirror of root and NOT the live site — do not copy root files into it. It still contains stale references and old broken QRs; its auth pages now just redirect to the root pages.
- **Deploy:** push to `main` → GitHub Pages rebuilds, usually live in ~60 seconds. Wait before live verification.

## 2. Tech stack

| Layer | Choice | Why / constraint |
|---|---|---|
| Hosting | GitHub Pages (free) | Static only; no server-side code possible |
| Frontend | Plain HTML/CSS/JS, no framework | 43 HTML files at repo root; `assets/css/site.css` (single stylesheet) + `assets/css/account.css` |
| Auth | Firebase Auth, Google-only | Email/password and mobile OTP buttons hidden; `?method=email` / `?method=phone` deep links still work for existing accounts |
| Database | Cloud Firestore, production mode | Project `reelmela-82217`, region `asia-south1` (Mumbai) |
| Billing | Firebase Spark FREE plan | No card anywhere. Storage NOT enabled (Blaze approved then dropped 28 Nov 2026) |
| Media | Cloudinary free, unsigned preset `reelmela-clips`, cloud `gmppxw8j` | Clip uploads; 100 MB max per clip (MP4/MOV/WEBM) |
| Analytics | First-party `events_log` collection (`assets/js/track.js`) | Append-only; admin-only reads; no third-party analytics |
| Chatbot | Rule-based `assets/chatbot.js` | No backend; fallback mailto vibehai414@gmail.com |
| PWA | `manifest.json` + `sw.js` (shell v29) | Standalone, portrait, theme `#150A26`; auth/admin pages bypass the SW entirely; other HTML is network-first |
| Search | `robots.txt`, `sitemap.xml` (35 URLs), `llms.txt`, JSON-LD | Google Search Console verified + Bing Webmaster imported (5 Dec 2026) |

## 3. Repo layout (root — the live site)

```
index.html, events.html, event.html, creators.html, organisers.html,
business.html, hire-creators.html, shops.html, sponsors.html,
my-campaigns.html, my-work.html, wallet.html, earn.html, pro.html,
pricing.html, reel-ka-kuan.html, meet.html, mela-meet.html,
upload.html, feed.html, aftermovie.html, leaderboard.html,
announcements.html, guides.html, how-it-works.html,
how-to-promote-an-event-with-reels.html,
how-to-hire-local-influencers-one-budget.html,
how-much-does-an-event-aftermovie-cost.html,
indore.html, bhopal.html, legal.html, profile.html,
auth.html, auth-action.html, signup.html, welcome.html,
admin.html, 404.html, join.html (redirects to events.html)
assets/
  css/site.css, css/account.css
  js/site.js, js/account.js, js/auth-page.js, js/auth-action.js,
  js/track.js, js/event-date.js, js/wheel-loader.js
  event-form.js (shared event form), chatbot.js, pricing-config.js
  fonts/ (baloo-2, nunito, jetbrains-mono woff2 — self-hosted)
  img/ (1200×675 hero images)
firestore.rules (405 lines — published manually, see §6)
firebase.json (firestore rules pointer only)
sw.js, manifest.json, robots.txt, sitemap.xml, llms.txt, CNAME
google64243c716fa6dc14.html (Search Console verification — NEVER delete)
docs/ (AUTH.md, ANALYTICS.md)
tests/event-date.test.js (Node assert test — see 07-testing-qa-plan.md)
.agents/skills/ (brandkit, dev, playwright-cli, web-design-guidelines, …)
```

**Asset versioning:** every CSS/JS include carries `?v=20261205d` (current). The SW cache is `reelmela-shell-v29`. Bump the version string when shipping changed assets, or phones keep serving stale JS (this bit the project before — Auth v2 fixed it).

## 4. Auth model (Auth v2, Dec 2026 — see `docs/AUTH.md`)

- **One sign-in page** (`auth.html`): Continue with Google (primary, `prompt=select_account`, popup → redirect only if blocked). Email/password and OTP exist behind buttons only.
- **One auth module:** `assets/js/account.js` (`window.RM`) — one `onAuthStateChanged` listener. Pages subscribe with `RM.onUser(cb)`. The auth page never redirects by itself; private pages use `RM.requireLogin()` (signed out → `/auth.html?next=…`).
- **Signup flow:** Google sign-in → optional role (Creator / Organiser / Skip) saved to Firestore `profiles` → role-aware `welcome.html`. 18+ tick required; DPDP opt-in default OFF.
- **Admin:** verified email + `admins/{uid}` doc (admins/3VDUCEMbAcYs1Tr1Uowa2DuHEg22, role `owner`). Admin sign-in must use **agrawalgopal777@gmail.com** — vibehai414@gmail.com is NOT on the admin list (shows NOT AUTHORISED). There is also a transition email fallback in the rules (`agrawalgopal777@gmail.com`).
- **Profiles:** `profiles/{uid}` — owner writes, but can never set `adminBlocked`, `admin`, `isAdmin`, or role `admin` on themselves (rules enforce this; the old `profiles.role == 'admin'` model was a hole and must never return).
- **Modes:** Creator/Organiser mode in localStorage `reelmelaMode` (default = saved role, else creator); switch by long-pressing the bottom-right mode tab 600ms or via the profile menu. Phone check of the long-press switch is unconfirmed.
- **Branded email action page** (`auth-action.html` + `assets/js/auth-action.js`) exists, and the Firebase public-facing name is confirmed "ReelMela". **OPEN:** the custom action URL could not be saved — the Firebase console rejects it (4 attempts, 5 Dec 2026). Verification emails use the default `https://reelmela-82217.firebaseapp.com/__/auth/action` handler. Do not keep retrying.

## 5. Data model — summary

Firestore collections (full field spec in 06-database-schema-api-spec.md):

`events`, `clips`, `comments`, `likes`, `eventRatings`, `waitlist`, `creators`, `hireRequests`, `referrals`, `applications`, `savedCreators`, `withdrawals`, `payoutPosts`, `reports`, `profiles`, `meetLikes`, `messages`, `kuanCampaigns`, `kuanSubmissions`, `ledger`, `siteStats`, `admins`, `events_log`.

Key patterns:
- **No server-side writes.** Every write is a direct client-to-Firestore write gated by `firestore.rules`. The rules are the backend.
- **Money is admin-gated:** users can only ADD a withdrawal request / payout post; status, paid/rejected and every update/delete is admin-only. Ledger is admin-only end to end, amounts in integer paise.
- **Applications link by name, not doc ID** (hire-request doc IDs were not retained at seeding). Rules trust the `organiserUid` written on the application at creation; create rule blocks `organiserUid == creatorId` so a creator can't accept their own application. Seeded applications carry no `organiserUid` and stay admin-only.
- **Analytics:** `events_log` append-only, allowlisted event names (`page_view`, `auth_view`, `signup_start`, `signup_complete`, `login_success`, `login_error`, `upload_start`, `upload_complete`, `event_create`, `waitlist_join`, `organiser_lead`, `mode_switch`), max 5 props. No updates or deletes, not even by the admin.
- **Display stats:** `siteStats/display` (`liveEvents`, `creators`, `clips`, `totalViews`) — saved value > 0 wins over the real count; blank/0 falls back to real. Saved 5 Dec 2026: 7 / 42 / 128 / 1,200,000.

## 6. Firestore rules — deployment (manual, by design)

`firestore.rules` is **NOT deployed automatically** from the repo. To publish: Firebase console → Firestore Database → Rules → paste the file → Publish. Current published version: **405 lines, published 5 Dec 2026 16:00 IST** (includes `mode_switch` in the `events_log` allowlist). Verify the console version timestamp and line count after publishing; a mid-paste editor glitch once replaced the rules with "79" — always verify before Publish.

## 7. Deployment & workflow rules (owner's rules — follow exactly)

1. **Bundle site changes into ONE push** where possible — not each small change separately.
2. **Do NOT ask for permission to push on GitHub.** Pushes go only to `vibehai414-jpg/reelmela` on `main`. (The push tool still raises an approval card; the owner chooses "Allow always" on it.)
3. **Before any push:** check remote `main` HEAD and the relevant live pages; re-sync the local snapshot if needed — the local snapshot at `~/workspace/reelmela-repo` repeatedly falls behind because the owner and a side chat also push. Check live pages for lines the local copy may be missing, especially after user PRs. A stale push once clobbered the wheel-loader line on 5 pages (restored in commit `7738280`).
4. **Never push the local `CNAME`** (it holds `reelmela.in`) until reelmela.in DNS points to GitHub. Live CNAME stays `reelmela.overc.in`.
5. **Never delete `google64243c716fa6dc14.html`** — Search Console verification depends on it.
6. **Text push route:** `github push-files --owner vibehai414-jpg --repo reelmela --branch main --message <msg> --source-dir ~/workspace/reelmela-repo --paths-file <NUL-delimited manifest>`. The push tool **cannot push binaries** (PNG/JPG/woff2) — upload those via the GitHub web UI (worked 5 Dec 2026 for the 4 hero images).
7. **After push:** wait ~60s (GitHub Pages lag), then verify live (HTTP 200 + the changed content actually present).
8. **Do not push anything for these docs** — they live in the goal workspace only, not the repo.

## 8. Domains & the reelmela.in migration (OPEN — blocked on KYC)

- **overc.in:** OVERC — Digital Udhaar Khata, live on Vercel. Do not disturb. GoDaddy login is Sign in with Google as agrawalgopal777@gmail.com.
- **reelmela.overc.in:** live ReelMela site (GitHub Pages). A subdomain does not hurt OVERC SEO — Google treats it as a mostly separate site.
- **reelmela.in:** bought 28 Nov 2026 via GoDaddy; DNS locked by Registrar Hold pending **.IN KYC**. After KYC: delete parked A record, add 4 GitHub A records, replace www CNAME with `vibehai414-jpg.github.io`, push the held CNAME bundle, add reelmela.in to Firebase Auth authorised domains, update Instagram bio link, regenerate QR codes. Read `~/workspace/custom-skills/verify_custom_domain_dns_before_redirect/SKILL.md` before any domain redirect work. Price seen: ₹1 first year on a 3-year term, renewal ₹899/yr; price actually paid not confirmed.

## 9. Scaling plan (what breaks first, in order)

1. **Firestore free-tier quotas** (Spark: 50k reads / 20k writes / 20k deletes per day, 1 GiB storage). First pressure point is reads from the public event/clip lists (public read on `events`, `clips`, `payoutPosts`). Mitigation when reached: pagination / `limit()` on list queries (already the pattern — note the 50-item cap fix on My Campaigns/My Work), then Blaze — **only if the owner approves; he has refused Blaze before**.
2. **Cloudinary free tier.** Clip storage/bandwidth is the first media pressure point. Mitigation: cap clip size (already 100 MB), transcode down — the Wasm transcode was deliberately NOT built (~30 MB FFmpeg Wasm defeats the purpose).
3. **GitHub Pages** (100 GB bandwidth/month soft limit, 1 GB repo). Fine at current scale; the repo has no build step, so nothing to outgrow except repo size.
4. **No backend = no background jobs.** Anything that needs a server (scheduled payouts, email sending, webhook verification) does not exist and cannot be added without a backend decision. PRO activation, payout verification, and announcements are all manual admin actions today — that is the operating model, not a bug to fix silently.
5. **Real-time:** My Campaigns / My Work fetch once on load; a new application only appears after refresh. Live listeners are a P2 item, not a launch blocker.
