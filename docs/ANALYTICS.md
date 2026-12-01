# ReelMela — analytics (Dec 2026)

## First-party funnel: `assets/js/track.js`

`track(name, props)` adds one document to the Firestore collection `events_log`:

```
{ name, page, uid | null, ts: serverTimestamp, day: 'YYYY-MM-DD' (IST),
  device: 'mobile' | 'desktop', ref?, utm?, props? (max 5 small fields) }
```

* It writes through the Firestore REST API, so marketing pages don't download the Firestore
  SDK. The write is fire-and-forget (`keepalive`).
* `uid` is sent only with a valid ID token, because the rules check that `uid == request.auth.uid`.
* **Events tracked** (the rules reject anything else):

| Event | Where |
|---|---|
| `page_view` | Every page that loads `site.js`, once per page per browser session |
| `auth_view` | `/auth.html` opened |
| `signup_start` | Create-account tab, or a sign-up method chosen |
| `signup_complete` | New account created (Google, email or phone) |
| `login_success` | Existing account signed in |
| `login_error` | Any sign-in error, with `props.code` (e.g. `popup-closed-by-user`) |
| `upload_start` / `upload_complete` | `upload.html` |
| `event_create` | `events.html` create form |
| `waitlist_join` | `join.html` |
| `organiser_lead` | Email or WhatsApp taps on the business pages, the hire-creators form, and Reel Ka Kuan orders |

* **Not sent**: when Do-Not-Track or Global Privacy Control is on, and on `localhost`
  (add `?track=1` to test locally).
* **Cost (Spark plan)**: roughly one write per page per visit, plus a few per sign-up or upload.
  The free tier allows 20k writes and 50k reads a day.

## Admin → Insights

* KPI tiles and the funnel use **Firestore aggregation** (`runAggregationQuery` count, through
  REST with the admin's ID token). That costs about 1 read per 1,000 matching docs, so the tab
  costs about **11 reads** to open. Results are cached for 5 minutes per tab.
* Funnel queries use `name == X` plus `day in [last 7 / 30 days]`. Both are equality filters, so
  **no composite index** is needed.
* "Sign-ups per day" comes from the Users list the dashboard already loads (`profiles.createdAt`).
* "Top pages" and "Top login errors" read up to 800 page views and 300 errors for the range,
  grouped in the browser.
* Tracking starts when this PR goes live, so the funnel is empty before that.

## Optional: Cloudflare Web Analytics + Sentry (need your tokens)

The placeholders are in `assets/js/site.js`, and they are **off** while the values are empty:

```js
var CF_BEACON_TOKEN = '';   /* TODO(Gopal): Cloudflare Web Analytics token */
var SENTRY_LOADER_KEY = ''; /* TODO(Gopal): Sentry loader key */
```

* **Cloudflare Web Analytics**: dash.cloudflare.com → *Analytics & Logs → Web Analytics → Add
  a site* → `reelmela.overc.in` → copy the `token` from the JS snippet into `CF_BEACON_TOKEN`. It
  works even though the site is hosted on GitHub Pages. It is free and uses no cookies.
* **Sentry** (JS errors): sentry.io → create a *Browser JavaScript* project → *Settings → Client
  Keys (DSN) → Loader Script* → copy the key from `https://js.sentry-cdn.com/<KEY>.min.js` into
  `SENTRY_LOADER_KEY`.
* Then bump `?v=` on `site.js` in the pages, or wait for the browser cache to expire.
