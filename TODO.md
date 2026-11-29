# TODO — Build the best website for reelmela

> Nothing here is "done" until verified in a real browser.
>
> **STATUS: Source found + restyled in place.** All 32 pages of the live `reelmela.overc.in` static PWA were copied from
> `/Users/gopal/Downloads/ReelMela_Project/git/reelmela-main` → `/Users/gopal/Public/reelmela/site` and restyled with one shared
> design system (`site/assets/css/design-system.css`). `index.html` is the pilot page; the rest were batch-restyled.
>
> **Confirmed model applied:**
> - Brand: shipped dark `#150A26` ground (kept), non-violet accent (gold/orange/cream). Real PWA icons kept.
> - Canonical domain: **`reelmela.overc.in`** (fixed `reelmela.in` mismatch in canonical/og/sitemap/llms.txt).
> - Contact: `admin.reelmela.overc.in` (replaced `vibehai414@gmail.com` everywhere).
> - PRO: **₹99/event or ₹199/month** (₹99/event or ₹199/month). Perks: guaranteed spot, first-15s placement, HD no-watermark, 1.5× earning boost (30% cap), unlimited events.
> - Organizer: Free / ₹4,999 / ₹19,999 per event (kept). Sponsor: ₹3,000–10,000 (kept).
> - **Mela Meet** (renamed from "Meet"): PRO required. Free = counts only, 0 likes, profiles hidden; PRO = view profiles, 3 likes/day, in-app chat after mutual match. Safeguards kept: opt-in default OFF, 18+, no IG/phone/location before match, block+report, DPDP.
> - Unverified stats trimmed (1.2M views, 42 creators, 128 clips, ₹10,000 pool as real stat, 50k views, revenue KPIs).
> - English + Hindi preserved; all ~30 pages restyled (Home, Events, How it works, Earn, Upload, Feed, Aftermovie, Wallet, Leaderboard, Mela Meet, PRO, Pricing, Join, Legal, Hindi Studio, admin, business, organisers, sponsors, creators, shops, harda, indore, bhopal, case-study, welcome + 3 SEO blogs).
>
> Skills available: `design-taste-frontend`, `web-design-guidelines`, `playwright-cli`, `imagegen-frontend-web`, `image-to-code`, `imagegen-frontend-mobile`, `brandkit`, built-in `browser`. Optional `DESIGN.md` bases in `awesome-design-md/design-md/`.
> **Note:** Chrome is NOT installed on this machine, so `design-taste-frontend`'s headless-Chrome gate scripts cannot run. Verify with `browser`/`web-design-guidelines` instead, and report open items honestly.

## ReelMela context (from attached docs in `/Users/gopal/Downloads/ReelMela_Project/` + `/Users/gopal/Documents/reelmela.md`)

**What it is:** ReelMela — *"Don't post alone. Post together, go viral together, earn together."* Mobile-first **event-reels + aftermovie + creator-payout + matching** app (India-first, Tier 2/3: Harda, Indore, Bhopal, Ujjain; 16–28 primary).
**Core loop:** Join Event → Upload 15–30s clip → AI stitches best clips → ONE Collab Reel (all creators tagged) + ONE free 2–3 min Aftermovie → earnings split by watch-time → PRO guaranteed spot/HD → **Mela Meet** opt-in, 18+, mutual-like reveals Instagram handle (never before match).
**MVP scope (Week 1–2):** Google + Phone OTP auth; age gate (18+ Meet, 16+ rest); profile; Events create/join/QR; upload + compress; Reels feed (vertical, like/comment/share/save, filters); Aftermovie page (free watermarked / PRO HD); Wallet (split breakdown, UPI withdraw — fake in MVP); Leaderboard; Meet basic; Admin moderation. Stack per docs: **Next.js PWA + Tailwind + Firebase**, Razorpay test, Python+MoviePy/FFmpeg Aftermovie engine (File 06); 430px mobile shell.
**Design system (File 03):** Dark `#0A0A0F`, cards `#16161F`, accent gradient **Orange `#FF6A00` → Pink `#FF2E63` → Purple `#7C3AED`**, Inter/Plus Jakarta Sans bold headings; bottom nav **Reels | Events | Upload(+) | Meet | Wallet**; top bar logo + location + search + notifications. (No logo file seen; `reelmela_reel.mp4` + `reel_maker_kit.zip` present.) Conflicts with `design-taste-frontend` defaults → confirm which to use.
**12 screens (File 03):** Splash/Onboarding, Login, Reels Feed, Events List, Event Detail, Upload, Aftermovie, Wallet, Meet, Profile, Create Event, PRO Paywall.
**Monetization (File 07):** PRO ₹99/event or ₹199/month or ₹199/mo; Organizer Free/₹4,999/₹19,999; Sponsor ₹3k–10k; Meet PRO ₹199; split `(userWatchTime/totalWatchTime)*pool`, PRO 1.5x capped 30%.
**Safety/legal (File 10, CRITICAL):** Meet opt-in default OFF, 18+, no IG/phone/location before match, block+report, no live location; content rules; right to delete; **India DPDP Act 2023**; Privacy+Terms Hindi+English; storage `asia-south1`; royalty-free music only; Razorpay; no IG scraping.
**GTM (File 09):** launch Harda first, 1 event, 30 creators; later Indore/Bhopal.
**Pitch (File 11)** + **build prompts (File 12)** available. Also `reel_maker_kit.zip` (Python reel maker) + `reelmela_reel.mp4`.
**NOT in this workspace:** no app source; docs reference a separate Meta prototype. Need to confirm deliverable scope (see below).

## 0. Discovery & inputs (before building)
- [ ] Decide **greenfield vs existing**: existing site location/repo, or build from scratch
- [ ] Pick a **stack**: static HTML/CSS, React, Next.js, Vue, Svelte, Astro, Tailwind, …
- [ ] **What is reelmela?** one-paragraph product description `[fill in]`
- [ ] **Target audience** and their core job-to-be-done `[fill in]`
- [ ] **Primary goal** of the site: signups / waitlist / download / sale / demo / inform `[fill in]`
- [ ] **Scope**: landing page only, or which pages/sections `[fill in]`
- [ ] Choose **design system base**: one `DESIGN.md` from `awesome-design-md/` (e.g. `linear.app`, `apple`, `stripe`, `vercel`, `x.ai`, `notion`, `nike`, `voltagent`, …) or custom/none
- [ ] Collect **brand assets**: logo (SVG + variants), brand colors, fonts/licenses, voice & tone guide `[fill in]`
- [ ] Gather **real imagery**: photographs and real product UI screenshots (no stock clichés, no generated fakes); know licenses `[fill in]`
- [ ] Gather **real content**: headline copy, value props, feature details, pricing, testimonials (real, attributable), stats (sourced), FAQ, contact `[fill in]`
- [ ] References & **anti-preferences**: inspiration links, screenshots/Figma, patterns to avoid `[fill in]`
- [ ] Constraints: **language(s)**, light/dark, target a11y (WCAG 2.2 AA), browser support, hosting, budget, deadline `[fill in]`
- [ ] Verification plan: how to run (dev command/URL) for real-browser checks `[fill in]`
- [ ] Process choice: straight to code, or design-reference images first (`imagegen-frontend-web`, one per section) then `image-to-code`

## 1. Strategy & research
- [ ] Competitor & reference audit (3–5 best sites; note structure, tone, what to beat)
- [ ] Define **single conversion goal** and clear CTA hierarchy
- [ ] **Information architecture**: sitemap + section list; one section per screen
- [ ] Keyword/topic research for SEO intent `[if SEO matters]`
- [ ] **Voice & copy strategy**: plain words in a voice of its own; no filler/marketing slop
- [ ] Content inventory & gap list (what real content must be created/collected)

## 2. Design system (one system, no ad-hoc styling)
- [ ] Apply chosen `DESIGN.md` base or document custom system
- [ ] **Typography**: type scale, families (licensed), weights, line-height, measure, hierarchy; real text not image text
- [ ] **Color**: palette + semantic tokens, contrast ≥ WCAG AA, light/dark, accent rules, no random gradients
- [ ] **Spacing & grid**: consistent scale, **equal edges**, alignment, section rhythm, "one section per screen"
- [ ] **Components**: buttons, links, cards, forms, nav, footer, badges, tables, media; states (default/hover/focus/active/disabled/loading/error)
- [ ] **Motion**: quiet micro-interactions; hero entrance + 1–2 "dealt" moments; honor `prefers-reduced-motion`; shaders/scenes only for tech/gaming/software pages
- [ ] **Iconography** & logo usage; clear space; no unlabeled icon-only actions
- [ ] **Imagery**: real photographs/product UI; consistent treatment; no cards-inside-cards; no fake data, no lorem
- [ ] Component library choice & code structure

## 3. Scaffold
- [ ] Initialize project in chosen stack; TS where applicable; lint + format + tests scaffolding
- [ ] Set up design tokens (CSS variables / theme); global styles; reset; font loading (preload, `font-display`, fallbacks + metric overrides)
- [ ] Set up routing; layout shell (header/nav/footer); 404 + error pages
- [ ] Set up SEO plumbing skeleton (meta, sitemap, robots, structured data)
- [ ] Set up analytics + error monitoring (privacy-respecting) `[choose]`

## 4. Implement pages & sections
- [ ] Header/nav (responsive, accessible, keyboard, focus trap for menus)
- [ ] **Hero**: clear value prop, one strong CTA, real imagery, hero entrance; clean/spacious; works on small laptop
- [ ] Value props / features (specific, not generic)
- [ ] **Social proof**: real testimonials/logos/stats (no invented claims) or omit
- [ ] How-it-works / product UI showcase (real product screenshots; one strong idea per section)
- [ ] Pricing (if applicable; accurate, clear terms)
- [ ] FAQ
- [ ] Final CTA
- [ ] Footer (links, contact, legal, language)
- [ ] `[add reelmela-specific sections]`

## 5. Content
- [ ] **No lorem / placeholder**; real, accurate copy; plain language; scannable
- [ ] Honest claims; **no invented testimonials/stats/logos**; sourced numbers
- [ ] **Alt text** for meaningful images; decorative images `alt=""`
- [ ] Microcopy: buttons, errors, empty states, form labels, success messages
- [ ] Legal pages: Privacy, Terms, Cookie/consent, Accessibility statement, Contact
- [ ] Correct `lang`, spelling, i18n readiness

## 6. Responsive + Accessibility (WCAG 2.2 AA target)
- [ ] Mobile-first; test small laptop → large; no horizontal scroll; fluid type; touch targets ≥ 24px (44px comfortable)
- [ ] **Semantic HTML**; logical heading order; landmarks; skip link
- [ ] **Keyboard**: full operability, visible focus, logical order, no keyboard traps
- [ ] **Contrast**: text ≥ 4.5:1 (3:1 large); non-text ≥ 3:1; don't rely on color alone
- [ ] Forms: real `<label>`, `autocomplete`, input types, inline error messages, `aria-describedby`, required/`aria-invalid`
- [ ] Reduced motion; no autoplaying audio/video; captions/transcripts for media
- [ ] `aria` used correctly & sparingly; icon-only buttons labeled; screen-reader test
- [ ] Run `web-design-guidelines` audit

## 7. Performance (Core Web Vitals: LCP, INP, CLS)
- [ ] Optimize images (modern formats, responsive `srcset`/`sizes`, `width`/`height`, lazy-load below fold, priority for LCP)
- [ ] Font performance (subset, preload, `font-display`, no layout shift)
- [ ] Minimize JS; code-split; no render-blocking; tree-shake; compression (gzip/brotli); caching headers
- [ ] Avoid layout shift (reserve space, stable dimensions)
- [ ] Lighthouse + field metrics; budget for JS/CSS/images; test on mid-tier device + slow network
- [ ] No `console` errors; clean network (no 4xx/5xx, no mixed content)

## 8. SEO
- [ ] Unique `<title>` + meta description per page; `<link rel="canonical">`
- [ ] Open Graph + Twitter cards (+ generated social images); correct `og:image`
- [ ] `sitemap.xml` + `robots.txt`; submit; `lang`; hreflang if multilingual
- [ ] **JSON-LD structured data** (Organization, WebSite, Product/Article, BreadcrumbList, FAQ as relevant)
- [ ] Clean URLs; internal linking; no orphan pages; meaningful anchor text
- [ ] Favicon + app icons + `manifest`; `theme-color`
- [ ] No broken links (internal + external); 404 handling; redirects if re-launching

## 9. Real-browser verification (`playwright-cli` + `web-design-guidelines` + `browser`)
- [ ] Screenshots across viewports (mobile/tablet/desktop) & light/dark; compare against design
- [ ] Console clean; network clean; no layout shift on load/interaction
- [ ] Interaction test: nav, CTA, forms, modals, carousel, scroll behaviors; reduced-motion path
- [ ] Keyboard-only walkthrough; focus visible; screen-reader smoke test
- [ ] Cross-browser smoke (Chromium/WebKit/Firefox) `[as feasible]`
- [ ] Run **design-taste-frontend checker + finish gate** in a real browser
- [ ] Run **web-design-guidelines** audit; fix findings
- [ ] Link check; forms test end-to-end

## 10. Content & policy review
- [ ] Real contact info; working forms/mailto; social links correct
- [ ] Privacy/cookie compliance; analytics consent `[per region]`
- [ ] Accessibility review; alt text final pass; claims fact-checked

## 11. Launch & ops
- [ ] Hosting + **domain** + **HTTPS**; redirects www/apex; security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy)
- [ ] CI/CD; preview deploys; **backups**; rollback plan
- [ ] Monitoring: uptime, errors, Web Vitals; analytics verified
- [ ] Final QA checklist run; stakeholder review; launch; post-launch check; changelog/README

## Definition of done (the "best website" gate)
- [ ] One coherent design system; no ad-hoc styling; equal edges; one section per screen
- [ ] Real copy & real photography/product UI; no slop, no fake data, no lorem
- [ ] WCAG 2.2 AA; keyboard + screen-reader verified
- [ ] Core Web Vitals green; fast on slow networks
- [ ] SEO + social + structured data in place
- [ ] **web-design-guidelines audit passes**; **playwright-cli real-browser checks pass**; no console/network errors
- [ ] Legal pages + accessibility statement present; secure hosting; analytics/monitoring live
