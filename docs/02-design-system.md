# ReelMela — Design System

**Status:** Live, documented 6 Dec 2026 from `assets/css/site.css` (the single stylesheet; `assets/css/account.css` covers auth pages). All values below are the real values in the repo — do not invent new ones. Brand identity: carnival / mela at night — dark purple ground, marigold gold, festival pink and mint.

**Rule for any coding tool:** change a token in `site.css` and every page updates. Never hardcode a colour, font, or radius in a page. Never add Google Fonts — fonts are self-hosted (see §3).

---

## 1. Colour tokens (from `site.css`)

| Token | Value | Use |
|---|---|---|
| `--void` | `#0C0517` | Deepest background (page edges, loader) |
| `--bg` | `#150A26` | Page background (`theme-color` is also `#150A26`) |
| `--panel` | `#1B1024` / `#221243` | Cards, panels, drawer |
| `--line` | `#3D2566` | Borders, dividers |
| `--text` | `#FFF7EA` / `#FFF9F1` | Primary text |
| `--cream` | `#FFF3D6` | Warm text / highlights |
| `--muted` | `#CDBCEC` / `#D0C5D8` | Secondary text |
| `--dim` | `#9D88C9` / `#A99AB3` | Tertiary text, labels |
| `--gold` | `#FFB62E` | Primary accent (CTAs, links, logo) |
| `--genda` | `#FFC93C` | Marigold accent (wheel, highlights) |
| `--marigold` | `#FF9F1C` | Warm accent |
| `--orange` | `#FF7A29` | Strong CTA accent |
| `--saffron` | `#FF9933` | Warm accent |
| `--pink` | `#FF5DA2` | Festival pink |
| `--magenta` | `#E83E8C` | Secondary pink |
| `--purple` | `#8B5CFF` | Purple accent |
| `--mint` / `--teal` | `#2ED3B7` | Success-adjacent accent, teal |
| `--green` | `#3ED97A` | Success |
| `--red` | `#FF4D5E` | Error / danger |

**Dark-first, always.** `color-scheme: dark` in every page head. There is no light theme. Text on dark ground: primary `#FFF7EA`, secondary `#CDBCEC`, tertiary `#9D88C9`. Gold `#FFB62E` is the one accent for primary actions and links; do not use a second accent colour for the same job.

## 2. Typography

Self-hosted woff2 in `assets/fonts/` (no Google Fonts anywhere — verified in the 3 Dec 2026 legal/compliance audit):

| Role | Font | Stack |
|---|---|---|
| Display / headings | **Baloo 2** | `"Baloo 2", Nunito, sans-serif` (files: `baloo-2-latin.woff2`, `baloo-2-devanagari.woff2`) |
| Body | **Nunito** | `Nunito, system-ui, sans-serif` (`nunito-latin.woff2`) |
| Numbers, labels, mono | **JetBrains Mono** | `"JetBrains Mono", monospace` (`jetbrains-mono-latin.woff2`) |

- Headings: Baloo 2, bold. Kicker/eyebrow labels: JetBrains Mono, 12px, uppercase, letter-spacing .06em, colour `--dim`.
- Money and counts: JetBrains Mono where the design uses it (stats, prices). Body copy: Nunito.
- Devanagari is supported via the Baloo 2 Devanagari file (Hindi Studio content).

## 3. Spacing, radius, shadows

- **Border radius (most used, from the stylesheet):** 10px, 12px, 14px, 16px, 18px; pills `999px` / `99px`; circles `50%`. Cards are typically 16px; buttons are pills or 12px; chips are 999px.
- **Section rhythm:** `.wrap` container, `.sec-head` (kicker + h2 + intro paragraph), cards `.plain-card`, call-to-action `.cta-box`.
- **Buttons:** `.btn` base, `.btn-accent` (gold/orange gradient fill), `.btn-sm` small. Primary action = accent fill; secondary = outline on `--line`.
- **Badges:** `.badge` — small pill, coloured border + coloured text (e.g. category badges in `#FFB38A` on `#5A3418` border).
- **Bottom tab bar (mobile):** 6 tabs — Home, Events, Upload (absolutely centred, 6-column grid), Feed, Announcements (loudspeaker icon), Creator/Organiser mode tab. Upload is the centred hero action.
- **Top bar:** logo left, primary nav (Explore / Creator / Business), Sign in + Upload CTA right. First name next to the avatar on desktop; hidden below 760px (phone top bar is too full — name stays in the avatar dropdown).

## 4. Responsive breakpoints (from `site.css`)

| Breakpoint | What changes |
|---|---|
| `max-width: 359px` | Smallest phones |
| `max-width: 520px` / `560px` | Phone layout tweaks |
| `max-width: 700px` | Tablet-down |
| `max-width: 760px` | Phone: top-bar name hidden; mobile nav rules |
| `min-width: 760px` | Desktop top-bar name shown |
| `min-width: 900px` / `960px` / `980px` / `1000px` | Desktop grids, multi-column layouts |

**Mobile-first reality:** the audience is on phones. Every new page must be checked at phone width on a real phone (the owner's phone screenshot beats a desktop check). Known phone-width items still unverified: My Campaigns / My Work pages, the 4-column stats grid on My Work, drawer → Announcements tap, centred Upload button, loudspeaker tab, guides page.

## 5. Components (live patterns — reuse, don't reinvent)

- **Wheel loader:** giant-wheel loading screen on every page (`assets/js/wheel-loader.js`, SW shell). Home init text: "Loading ReelMela".
- **Logo:** Ferris-wheel SVG (`logo-wheel`, spinning `.lw-spin` group) + "Reel*Mela*" wordmark. Gold wheel, cream spokes, coloured cabins.
- **Drawer:** `#siteDrawer` — groups: Explore / Creator / Hire Creators / Launch a Swarm / Account & resources. "Guides" and "Announcements" links live in Account & resources on all 36 drawer pages. Homepage has a 3-route section at the top: 01 Events / 02 Hire Creators / 03 Launch a Swarm.
- **Cards:** `.plain-card`, `.price-card`, `.clip-card`, `.legal-card`, `.feat`, `.calc`, `.vs`, `.moment`, `.hi-script`, `.todo-shell`, `.phone` — all share the scroll-reveal animation (transform-only, `IntersectionObserver`, 550ms, `cubic-bezier(.2,.7,.2,1)`; content is never hidden without JS).
- **Forms:** labels above inputs, 13px bold, `--muted` colour. Inline inputs — never `prompt()` popups (replaced 5 Dec 2026: draft link, revision reason, post link are inline forms).
- **Stats strip:** homepage stats strip + how-it-works stat row read `siteStats/display` (saved values win over real counts).
- **PWA:** `manifest.json` — name "ReelMela — One Event. One Reel. Everyone In It.", `display: standalone`, `orientation: portrait`, theme `#150A26`, icons 192/512. Install prompt via `installBtn`/`installPanel` on index.

## 6. Imagery & social cards

- **Hero/social images:** 1200×675 JPG, ~150–205 KB, in `assets/img/`: `social-default-1200x675.jpg` (college fest golden hour, Ferris wheel — default), `guide-promote-event-1200x675.jpg`, `guide-hire-influencers-1200x675.jpg`, `guide-aftermovie-cost-1200x675.jpg`. Never use the 512px logo (`icon-512.png`) as an og:image — Google says not to.
- **Every public page:** `<meta name="robots" content="max-image-preview:large">` (straight quotes), og:image + twitter:image at 1200×675 with width/height, `twitter:card` = `summary_large_image`.
- **Article images:** clean subject, no text clutter, no stock-photo cliché, not the logo. Headlines: specific number or price + a real surprise + an open loop — but no clickbait or sensationalism (Feb 2026 Discover core update targets exactly that).

## 7. Copy tone

- Short, direct, plain words. Numbers everywhere ("₹10,000 pool", "2,000 views ≈ ₹200–₹350").
- Never promise what the product doesn't do: no "guaranteed" reach, no "escrow", no algorithm/viral claims (fixed 5 Dec 2026). The only "guaranteed" on the site is the disclaimer "not guaranteed".
- Never mention the dropped geography (see PRD §3). Never present seeded/demo numbers as real traction.
- Contact email everywhere: vibehai414@gmail.com. Footer: "Made in India."
