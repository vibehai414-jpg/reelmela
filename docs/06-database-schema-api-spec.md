# ReelMela — Database Schema / API Spec

**Status:** Live, documented 6 Dec 2026 from `firestore.rules` (405 lines, published 5 Dec 2026 16:00 IST) and the pages that read/write each collection. There is **no REST API and no backend server** — the client SDK talks to Firestore directly and `firestore.rules` is the entire API contract. If a field is not in the rules, a client cannot write it.

**Project:** Firebase `reelmela-82217`, Spark free, Firestore production mode, `asia-south1` (Mumbai). Firebase Storage is NOT enabled — media goes to Cloudinary (unsigned preset `reelmela-clips`, cloud `gmppxw8j`).

**Conventions:** `createdAt` is an ISO string (max 100 chars) on user-created docs. Money in `ledger` is integer paise. Status values are uppercase strings (`PENDING`, `UPCOMING`, `LIVE`, `REJECTED`, `CONFIRMED`, `ACCEPTED`, `requested`). Deliverable states are lowercase snake_case (see `applications`).

---

## 1. Collections

### events — public list, admin approval
| Field | Type | Notes |
|---|---|---|
| name | string ≤200 | required |
| status | string | `PENDING` (organiser) / `UPCOMING` / `LIVE` / `REJECTED` |
| date | string | free-form, e.g. "Sat, 5 Dec, 11 AM" or ISO; parsed by `assets/js/event-date.js` |
| venue, type | string | |
| pool | number | prize pool, usually ₹10,000 |
| quota / quotaRange | number / string | top of band; bands 10–20, 20–30, 30–50, 50–90, 90–100 |
| approvedCount | number | updated on Accept/Reject, matched by event name |
| organiser | map | `{uid, ...}` — organiser may edit only while status is PENDING and organiser unchanged |
| workMode, creatorTypes, script, audio, notes, visibility | various | from `assets/event-form.js` |

Rules: public read. Create: admin, or signed-in non-blocked organiser with status PENDING and `organiser.uid == uid`. Update: admin, or the organiser while PENDING→PENDING. Delete: admin only.

### clips — uploaded clips (feed)
| Field | Type | Notes |
|---|---|---|
| uid | string | uploader's Auth uid (required on create) |
| videoUrl | string ≤1000 | Cloudinary URL |
| eventId / eventName | string | event the clip belongs to |
| status | string | **cannot be set on create** (admin-only) |

Rules: public read. Create: signed-in, not blocked, `uid == auth.uid`, no `status` key. Delete: admin or the uploader. Update: admin only. **Live count: 0 (5 Dec 2026).**

### creators — creator signups
| Field | Type | Notes |
|---|---|---|
| name | string ≤200 | required on create |
| instagramId / instagram | string | creator's handle |
| whatsapp, city, group, contentType, followers, upiId | various | signup form (creators.html); UPI optional |
| status | string | **cannot be set on create**; admin sets `approved` etc. |

Rules: public create (no sign-in). Read/update/delete: admin only (holds WhatsApp/UPI — private).

### hireRequests — business hire requests
| Field | Type | Notes |
|---|---|---|
| name, contact, place | string ≤200 | required, non-empty |
| group, workMode | string ≤20 | workMode: `onsite` / `remote` |
| creatorTypes | list | e.g. Foodie, Fashion, Vlog |
| category | string ≤100 | Promote from home / Event coverage / Shop visit / Product review / Pre-event hype / Brand shoot |
| budget | number ≥ 0 | |
| status | string | `PENDING` on create → `CONFIRMED` / `REJECTED` (admin) |
| organiserUid / organiserEmail | string | **only if signed in**, and `organiserUid == auth.uid`; absent for unsigned-in requests (stay admin-only) |
| createdAt | string ≤100 | |

Rules: public create with validation above. Read: admin, or the signed-in owner (`organiserUid == uid`). Update/delete: admin only.

### applications — creator applications to projects (the collaboration record)
| Field | Type | Notes |
|---|---|---|
| status | string | `PENDING` → `ACCEPTED` / `REJECTED` |
| creatorId, creatorName, creatorInstagram | string | creatorId is the creator's uid when signed in (seeded docs carry a seed doc id, not a real uid) |
| projectName | string ≤200 | **links by name, not doc ID** (known limit — see §3) |
| projectCategory | string ≤100 | |
| projectBudget | number ≥ 0 | |
| organiserUid | string | stamped from the event's organiser at creation; `!= creatorId` enforced |
| deliverable | string | `not_started → draft_submitted → under_review → revision_requested → approved → published → verified` |
| draftUrl, draftSubmittedAt | string | creator sets on draft submit |
| revisionReason | string | required when requesting a revision |
| approvedAt | string | owner/admin sets on approve |
| postUrl, publishedAt | string | creator sets on publish |
| verifiedViews, verifiedAt | number / string | admin-only Verify (`appVerify`) |
| reviewedAt | string | owner/admin sets on Accept/Reject |

Rules: public create (PENDING + validation). Read: admin, owner (`organiserUid == uid`), or creator (`creatorId == uid`). Update: admin (everything); owner may change only `status, reviewedAt, deliverable, revisionReason, approvedAt` and may set deliverable only to `not_started / under_review / revision_requested / approved`; creator may change only `deliverable, draftUrl, draftSubmittedAt, postUrl, publishedAt` and may set deliverable only to `draft_submitted / published`. Delete: admin only.

### referrals — refer-and-earn gift cards
| Field | Type | Notes |
|---|---|---|
| referrerName, referrerInstagram, org, contact | string | required on create |
| date, createdAt | string ≤100 | |
| fee, credit | number ≥ 0 | start at 0; admin sets on confirm: credit = round(fee × 0.10) |
| giftBrand, giftCode | string | Amazon / Flipkart / ReelMela; code optional, can be added later |
| status | string | `PENDING` → `CONFIRMED` (admin) |

Rules: public create. Read: admin, or anyone when status is CONFIRMED (so the wallet can show gift cards). Update/delete: admin only.

### savedCreators — repeat-hire / CRM
| Field | Type | Notes |
|---|---|---|
| businessUid | string | must equal `auth.uid` on create |
| creatorId, creatorName, creatorInstagram, creatorCategory | string | |
| savedAt | string ≤100 | |

Rules: create signed-in with `businessUid == uid`. Read/delete: admin or the owning business. Update: admin only.

### withdrawals — UPI payout requests
| Field | Type | Notes |
|---|---|---|
| amount | number ≥ 100 | minimum ₹100 |
| upiId | string ≤200 | |
| status | string | `requested` on create; `paidAt` / `rejectedAt` are admin-only (cannot be set on create) |

Rules: create signed-in (status must be `requested`). Read/update/delete: admin only.

### payoutPosts — payout posts + leaderboard
| Field | Type | Notes |
|---|---|---|
| creatorName | string ≤200 | |
| postUrl | string ≤1000 | the creator's own video |
| verifiedViews | number | set by admin on Verify |
| pro | boolean | PRO flag — drives the 1.5× boost in wallet/leaderboard maths |
| status | string | **cannot be set on create** |

Rules: public read. Create: no `status` key. Update/delete: admin only.

### messages — announcements + collaboration notifications
| Field | Type | Notes |
|---|---|---|
| to | string | a uid, or `'all'` (admin announcements only) |
| from | string | `'admin'` or a user uid (must equal `auth.uid` for user-sent) |
| title | string ≤200, non-empty | |
| text | string ≤2000, non-empty | |
| createdAt | string ≤100 | |
| readBy | list | uids who read it; a user may only add their own uid |
| applicationId | string | required for user-sent notifications; must be an application where sender AND recipient are the two parties (`appParty` helper) |

Rules: read — admin, or signed-in user when `to == uid` or `to == 'all'`. Create — admin (anything), or a signed-in application party messaging the other party only. No broadcast, no messaging yourself, no messaging strangers. Update: only adding own uid to `readBy`. Delete: admin only.

### profiles — user profiles
| Field | Type | Notes |
|---|---|---|
| role | string | Creator / Organiser / Skip — never `'admin'` (rules block it) |
| name, age18 | various | 18+ tick required at signup |
| meetOptIn | boolean | Mela Meet opt-in; listable by signed-in users only when true |
| adminBlocked | boolean | **admin-only field** — owners can never set/change it |

Rules: get — owner or admin. List — admin, or signed-in users for `meetOptIn == true` profiles. Create/update — owner only, and never touching `adminBlocked`/`admin`/`isAdmin`/`role='admin'`. Delete — owner or admin.

### kuanCampaigns — Reel Ka Kuan swarm orders
| Field | Type | Notes |
|---|---|---|
| productLink, hook | string ≤1000 | |
| tier | string ≤50 | `200 CC — 25 Creators` / `350 CC — 100 Creators` / `Maruti` |
| phone | string ≤50 | private |
| (no status) | — | no `status` key allowed on create; admin tab has no status filter |

Rules: public create (no sign-in). Read/update/delete: admin only.

### kuanSubmissions — creators claiming a Kuan slot
| Field | Type | Notes |
|---|---|---|
| creatorUid | string | must equal `auth.uid` |
| campaignId | string ≤200 | |
| videoUrl | string ≤1000 | |
| status | string | **cannot be set on create** |

Rules: create signed-in, not blocked. Read: admin or the creator. Update/delete: admin only.

### ledger — admin double-entry (paise)
| Field | Type | Notes |
|---|---|---|
| amountPaise | number > 0 | integer paise |
| kind | string ≤50 | |
| from, to | string ≤200 | accounts the money moves between |

Rules: admin-only end to end (create/read/update/delete). Wallet cannot read it (name-based, no sign-in) — it shows entitlement from `payoutPosts`.

### siteStats — public display numbers
| Field | Type | Notes |
|---|---|---|
| liveEvents, creators, clips, totalViews | number | doc id `display`; value > 0 wins over the real count, blank/0 falls back to real |

Rules: public read. Create/update/delete: admin only. **Saved 5 Dec 2026: 7 / 42 / 128 / 1,200,000.**

### admins — who is an admin
Doc id = the admin's Auth uid (e.g. `3VDUCEMbAcYs1Tr1Uowa2DuHEg22`, role `owner`). Rules: a user may read their own doc; nobody can list or write it from the client — created by hand in the Firebase console only.

### events_log — first-party analytics (append-only)
| Field | Type | Notes |
|---|---|---|
| name | string | allowlist only: `page_view, auth_view, signup_start, signup_complete, login_success, login_error, upload_start, upload_complete, event_create, waitlist_join, organiser_lead, mode_switch` |
| page | string ≤120 | |
| uid | string \| null | if set, must equal `auth.uid` |
| ts | timestamp | must equal `request.time` |
| day | string | `YYYY-MM-DD` |
| device | string | `mobile` / `desktop` |
| ref | string ≤100 | optional |
| utm | string ≤150 | optional |
| props | map ≤ 5 keys | optional |

Rules: create with exactly these keys (only the 7 required + 3 optional). Read: admin only. Update/delete: nobody, not even the admin.

### Other collections (rules cover them; pages use them lightly)
`comments` (public create: `text ≤1000` non-empty, `name ≤100`, `clipId ≤200`, no `status` on create; admin update/delete), `likes` (public create: `clipId ≤200`), `eventRatings` (public create: `rating` 1–5, `event ≤200`), `waitlist` (public create: `name`/`email ≤200`; admin-only read — 6 legacy entries remain, join.html redirects to events.html), `reports` (signed-in create, `reporter == uid`, no `status`), `meetLikes` (create: `liker == uid`; read: liker or liked only).

## 2. "API" — there is none; these are the integration points

- **Client → Firestore:** Firebase JS SDK, direct reads/writes under the rules above. No Cloud Functions, no server endpoints.
- **Client → Cloudinary:** unsigned upload, preset `reelmela-clips`, cloud `gmppxw8j`. Returns a URL stored as `clips.videoUrl` / `kuanSubmissions.videoUrl`.
- **Admin → Firestore console:** manual activation of PRO, manual payout verification, manual announcements, manual rule publishing.
- **Public read check:** `https://firestore.googleapis.com/v1/projects/reelmela-82217/databases/(default)/documents/<collection>` — admin/owner collections must return PERMISSION_DENIED (verified for `applications` 5 Dec 2026).
- **Search:** `sitemap.xml` (35 URLs), `llms.txt`, `robots.txt`; Google Search Console + Bing Webmaster (see PRD §4.10).

## 3. Known limits (do not silently work around)

1. **Applications link by name, not doc ID.** Ownership is trusted from `organiserUid` written at creation. Seeded applications have no `organiserUid` and stay admin-only.
2. **No migration has been run** for the 156 seeded hire-request/application docs (would touch live data; not approved).
3. **"Hidden until match" (Mela Meet) is UI-level**, not data-level, on the Spark plan.
4. **Wallet is name-based** (no sign-in) and cannot read `ledger` — it shows entitlement from `payoutPosts`.
5. **No real-time listeners** on My Campaigns / My Work — fetch-on-load only.
6. **No server-side aggregation** — analytics are computed client-side from existing collections.
