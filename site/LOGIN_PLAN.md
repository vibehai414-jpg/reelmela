> **Implemented as Auth v2 (Dec 2026)** in the live root pages — see `docs/AUTH.md`. Changes from this plan: no auto-navigation for returning users (they get "Signed in as X · Continue · Use a different account"), the 18+ / DPDP / role step moved to `welcome.html` for every new account (Google included), and admin is Google-only via `/auth.html?next=/admin.html`.

# ReelMela — Login / Signup System Plan

## Goals
- Single unified entry point (`auth.html`) for both sign-in and sign-up
- Google OAuth **plus** email/password (no user locked out)
- Fix race conditions / silent errors in the current login
- Enforce confirmed model: 18+, DPDP opt-in default OFF, Mela Meet PRO-gated, contact `admin.reelmela.overc.in`, PRO ₹199/month
- Static PWA (GitHub Pages), Firebase Auth + Firestore (Spark)

## Pages
| Page | Purpose |
|------|---------|
| `auth.html` | Sign in / Create account (Google + email/password), forgot password, role step for new accounts |
| `profile.html` | My profile, role, PRO status, wallet, Sign out |
| `welcome.html` | Post-signup welcome (exists) |
| All pages | Nav shows Profile + Sign out when signed in; Sign in when not |

## Auth flow (no race conditions)
1. `getRedirectResult()` handled first and wins (redirect sign-in return).
2. One `onAuthStateChanged` handler with a `navigating` lock.
3. `onAuthStateChanged` only auto-navigates **returning** users (idle state) after a short grace — never double-navigates with a redirect/popup already in progress.
4. New account → role step (Creator / Organiser / Prefer not to say / Skip) → `welcome.html`.
5. Returning user → `profile.html`.
6. Every auth error maps to a friendly message; nothing is silently swallowed.

## Forms
**Sign in**
- [ ] Continue with Google
- [ ] Email + password (toggle)
- [ ] Forgot password → Firebase reset email
- [ ] "New to ReelMela? Create account"

**Create account**
- [ ] Continue with Google
- [ ] Name, email, password, confirm password
- [ ] 18+ checkbox — **required**
- [ ] I agree to ReelMela Terms & Privacy (link)
- [ ] I consent to data sharing / marketing — **default OFF (opt-in default OFF)**, DPDP
- [ ] "Already have an account? Sign in"

## Role step (new accounts only)
Creator — earn from events | Organiser — run an event | Prefer not to say | Skip for now
Saved to Firestore `profiles` (doc id = uid) + localStorage fallback; best-effort but user-visible if it fails.

## Security / safety
- Firebase Auth: password hashing, rate limiting, email verification
- 18+ enforced client + stored in profile
- DPDP consent boolean + timestamp stored per user (default OFF)
- No IG / phone / location collected before match
- Mela Meet: PRO required; free = counts only / 0 likes; PRO = view profiles, 3 likes/day, in-app chat after mutual match; block + report
- Contact: `admin.reelmela.overc.in` (footer + legal + JSON-LD)

## Files to change
1. `auth.html` — rewrite script + add email/password forms + consent checkboxes + sign-out link
2. `profile.html` — add Sign out + auth-aware UI
3. Every page nav — show signed-in state (Profile / Sign out)
4. Firestore security rules — profiles writable only by owner, readable publicly
