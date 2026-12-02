# ReelMela — Auth v2 (Dec 2026)

One domain, one sign-in page, one auth module. This file explains why people were
being signed in (or auto-filled) without asking, what changed, and the three things
Gopal has to do by hand in Firebase.

## Which files are live

`reelmela.overc.in` is served by **GitHub Pages from the repo root** (checked 1 Dec 2026:
the response header is `server: GitHub.com` and DNS points at `185.199.108–111.153`, which is
`vibehai414-jpg.github.io`). There is no `wrangler.toml`/`wrangler.jsonc` in the repo, and no
Cloudflare headers on the response. If a Cloudflare Workers Build also runs on push, it is not
what serves the domain today.

* Root files (`/auth.html`, `/admin.html`, `/assets/js/…`) are the real site.
* `site/` is an older copy that GitHub Pages also serves, at `/site/…` (for example
  `/site/admin-login.html` and `/site/auth.html`). It shares the same origin, so it shares the
  same Firebase session and saved passwords. In this PR `site/auth.html`, `site/signup.html`,
  `site/admin-login.html` and `site/admin.html` now just redirect to the root pages. The rest of
  `site/` is untouched. We could delete it in a follow-up.

## 1. Why people were signed in or auto-filled without asking (cause → fix)

| # | Cause on `main` (before this PR) | Fix in Auth v2 |
|---|---|---|
| 1 | **Saved admin password on the same origin.** `admin.html` had an email + password form and a "Set login password" form. The set-password form had **no username field**, so Chrome/Safari saved a password with a blank or wrong username for `reelmela.overc.in`, then offered it in *every* password box on the site (sign-in, sign-up). The admin form also showed `agrawalgopal777@gmail.com` as a placeholder. | Admin is **Google-only** now. Both admin password forms are gone. Every field has the right `autocomplete` (`username` + `current-password` to sign in; `name`, `email`, `new-password` to sign up; `one-time-code` for OTP). Field `name`s are distinct, and nothing is prefilled. **Gopal: delete the old saved password for reelmela.overc.in in the browser's password manager.** |
| 2 | **One Firebase session for admin and public pages.** Firebase Auth keeps the session per origin (LOCAL persistence in IndexedDB). Signing in on `/admin.html` signs you in on `/auth.html`, `/upload.html`, `/site/*`… so the public site "auto-logged in" as the admin. | We keep LOCAL persistence (people want to stay signed in), but the session is never *used* silently. If `/auth.html` finds a session, it shows **"Signed in as X · Continue · Use a different account"** and waits for a tap. Google always opens with `prompt=select_account`. |
| 3 | **`onAuthStateChanged` auto-redirects.** `assets/js/account.js` (sign-in page) ran `routeSignedIn()` 1 s after any existing session and jumped to `profile.html`. `signup.html` jumped to `profile.html` after 1.4 s. `site/auth.html` did the same (`finalize → goProfile`). Each page also added its own listener (upload, meet, events, profile, welcome, site.js…). | **One listener** in `assets/js/account.js` (`window.RM`). Pages subscribe with `RM.onUser(cb)`. The auth page **never redirects by itself**. Private pages use `RM.requireLogin()` (signed out → `/auth.html?next=…`). |
| 4 | **`getRedirectResult()` on every load.** The sign-in, sign-up, admin and admin-login pages all called it on load. So a pending redirect sign-in that started on another page was picked up and routed on whichever page loaded next. `site/admin-login.html` even fell back to `signInWithRedirect` when the user **closed** the Google popup (`popup-closed-by-user`). Closing the popup therefore started a full-page Google sign-in. | The redirect fallback is used **only** for `popup-blocked`. `getRedirectResult()` is read **only** when this page started the redirect (a `sessionStorage` flag). Closing the popup shows a friendly message, and nothing else happens. |
| 5 | **Inline Google buttons everywhere.** Upload, Meet and Events each had their own `signInWithPopup` without `select_account`. With one Google account in the browser, Google signs in with no account picker, which feels like auto-login. | Those buttons now go to `/auth.html?next=<page>`. There is one Google button, on one page, and it always shows the account picker. |
| 6 | **`?email=` prefill.** The sign-in page copied `?email=` from the URL into the email box (used by "Sign in instead" links). | Removed. Nothing is prefilled on `/auth.html`. |
| 7 | **Stale auth JS from the service worker.** The SW served CSS/JS *cache-first* (stale-while-revalidate), and `account.js?v=20261130c` kept the same `?v` across commits. So after a deploy, the first visit could still run the old auto-redirect script. It also cached `auth.html`/`admin.html` as offline fallbacks. | Every asset is now `?v=20261201a`, and the SW cache is `reelmela-shell-v9`. `/auth`, `/signup`, `/welcome`, `/admin`, `/admin-login` and `/site/*` **bypass the SW entirely**. Other HTML stays network-first. |
| 8 | **Duplicate `site/` login pages** on the same origin, with their own flows and their own admin check (`profiles.role == 'admin'`). | Redirected to the root pages (see above). |

Security note: `site/FIRESTORE_RULES.md` proposed `isAdmin()` = `profiles/{uid}.role == 'admin'`.
Profiles are written by their owner, so **any user could make themselves admin** under those
rules. Do not publish them. The rules in this PR use a separate `admins` collection that no one
can write from the app, and they also stop users setting `role: 'admin'` on their own profile.

## 2. The new structure

```
/auth.html                 one page: [Sign in | Create account] toggle (?mode=signup)
  ├─ Continue with Google  (primary; prompt=select_account; popup → redirect only if blocked)
  ├─ Email & password      (behind a button; separate sign-in / sign-up forms)
  ├─ Mobile number OTP     (behind a button; kept from before)
  ├─ already signed in →   "Signed in as X · Continue · Use a different account"
  ├─ new / incomplete →    /welcome.html?next=…   (name, role, 18+ required, DPDP opt-in default OFF)
  └─ done →                ?next= (same-site path only) or /index.html
/signup.html               → redirects to /auth.html?mode=signup (keeps next/utm)
/welcome.html              profile completion → saves profiles/{uid} → next
/admin.html                Google only via /auth.html?next=/admin.html; checks admins/{uid}
/site/admin-login.html     → /auth.html?next=/admin.html
```

* **`?next=`** is accepted only as a same-site path (`/upload.html`, `wallet.html?x=1#y`).
  Other hosts, `//host`, `javascript:`, `..` and loops back to auth/signup are rejected
  (`RM.safeNext`).
* **Email sign-ups** get `sendEmailVerification`. Until the email is verified, `requireLogin`
  sends them back to `/auth.html?verify=1`.
* **Friendly errors** for each Firebase code (`auth-page.js → FRIENDLY`), and spinners on every
  button. Each error is also logged as `login_error {code}` for the admin Insights.

### `assets/js/account.js` (window.RM)

| API | What it does |
|---|---|
| `RM.onUser(cb)` | Subscribes to the one `onAuthStateChanged` listener. Calls back right away if the state is known. |
| `RM.requireLogin({profile})` | For private pages (upload, wallet, profile, mela-meet). Signed out → `/auth.html?next=here`. Unverified email → auth verify step. Profile incomplete → `/welcome.html?next=here`. Resolves with the user. |
| `RM.signOut(to)` | Clears the hint and signs out, then goes to `to` (default `/index.html`). |
| `RM.isAdmin(user)` | Verified email **and** (`admins/{uid}` exists **or** the transition email). This is the UI gate; the rules are the real check. |
| `RM.safeNext`, `RM.authUrl`, `RM.nextFromUrl` | `?next=` helpers. |
| Hint | `localStorage rm_auth / rm_name / rm_email / rm_photo / rm_uid`. An inline `<head>` script sets `html.rm-in / rm-out` before first paint, so the header never flashes from "Sign in" to the avatar. |

A profile is **complete** when it has `name`, `role` (creator / organiser / prefer-not-to-say) and
`age18 === true`. Older accounts that only have `ageConfirmed16` will be asked once to confirm
18+. Welcome saves: `name, role, age18, age18At, dpdp (default false), dpdpAt, consentVersion,
termsAcceptedAt, profileComplete, profileCompletedAt`. Users can change `dpdp` later on Profile.

## 3. Firestore rules (`firestore.rules`)

* `isAdmin()` = signed in **and** `email_verified == true` **and**
  (`admins/{uid}` exists **or** `email == "agrawalgopal777@gmail.com"`). The email is a
  **TODO(transition)**: remove it once your `admins` doc exists.
* `admins/{uid}`: a user can **get** only their own doc. Nobody can list it or write it from the
  client, the admin included.
* `events_log`: anyone can **create** one small event of a known name, with a size and shape
  check and `ts == request.time`. Only the admin can **read**. **No updates or deletes**, the
  admin included. The catch-all admin rule now skips `events_log` and `admins`.
* `profiles`: an owner can't add `admin`/`isAdmin`, set `role: 'admin'`, or set `pro`
  (PRO is granted by the admin from **Admin → Users → Make PRO**).
* `meetOptIns/{uid}`: count-only docs (`uid`, `createdAt`) so free accounts can see how many
  creators opted in without reading any profile. No name, photo, city, Instagram or phone.
* `meetLikes`: create requires a signed-in, unblocked **PRO** member and `liker == uid`.
  The 3-likes-a-day limit is enforced in `mela-meet.html` (rules can't count cheaply).
* `meetChats/{chatId}` + `messages`: only the two matched participants can read or write.
  Chat is in-app only; no Instagram ID, phone or location is exposed before a match.
* Money (`withdrawals`, `payoutPosts`, `ledger`): users can only *add* a request or a post.
  Status changes, updates and deletes are admin-only, and the ledger is admin-only end to end.
  This was already true; it is now documented in the file.
* Every other existing collection is unchanged.

## 4. Gopal's manual steps (I can't do these for you)

1. **Create your admin doc**
   1. Open `https://reelmela.overc.in/auth.html?next=/admin.html` → Continue with Google →
      pick **agrawalgopal777@gmail.com**. (It still works through the email fallback.)
   2. In the dashboard, open **Settings** → copy **Your Firebase uid**. You can also find it in
      Firebase console → Authentication → Users → the *User UID* column.
   3. Firebase console → **Firestore Database → Data → + Start collection** → Collection ID
      `admins` → Document ID = **your uid** → add a field `role` (string) = `owner` → Save.
   4. To add another admin later, repeat step 3 with their uid. They must sign in with Google
      once first so the uid exists.
2. **Publish the rules**: Firebase console → **Firestore Database → Rules** → paste
   `firestore.rules` from this branch → **Publish**. With the CLI instead:
   `firebase deploy --only firestore:rules --project reelmela-82217` (the repo now has
   `firebase.json` + `.firebaserc`; run `npx firebase-tools login` once).
   Without this step the dashboard Insights stay empty, Mela Meet / PRO writes are refused,
   and the old rules (which let a profile owner set `pro`) stay live. Nothing else breaks.
   After publishing, open **Admin → Users** once: the dashboard creates the count-only
   `meetOptIns` docs for people who opted in before that collection existed.
3. **Later**: once step 1 is done and you have checked that `/admin.html` still opens, delete the
   `|| request.auth.token.email == "agrawalgopal777@gmail.com"` line in `firestore.rules`, and the
   `FALLBACK_ADMIN_EMAIL` in `assets/js/account.js`, then publish again.
4. **Browser clean-up**: remove the saved password for `reelmela.overc.in` from your
   browser's password manager. It is the one that kept popping into sign-in boxes.
5. Firebase console → Authentication → **Settings → Authorized domains**: make sure
   `reelmela.overc.in` is listed. Under **Sign-in method**, Google and Email/Password should
   be on. Phone only works on the Blaze plan.
6. Optional tokens for Cloudflare Web Analytics and Sentry: see `docs/ANALYTICS.md`.
