# Reelmela Website Redesign Plan

## Goal and implementation approach

Redesign the existing static Reelmela website in place, preserving its current routes, account flows, event information, commercial details, and brand recognition while making creator tasks easier to find and the overall presentation feel confident and scalable. The website exists as two separate static trees: the primary root site and a `/site` mirror. Reuse the existing shared CSS/JavaScript systems in each tree and keep both versions aligned; do not introduce a framework, a second project, or backend changes.

## Information architecture

- **Creator**: creator onboarding/how it works, upload, earnings, wallet, aftermovie, Mela Meet, PRO, and Hindi Studio. Upload and Wallet must sit in this group, never in a generic App section.
- **Explore**: home, events, community feed, and leaderboard discovery.
- **Business**: business overview, organisers, sponsors, hiring creators, shops, and pricing.
- **Account**: sign-in, create account, profile, and legal pages.

Use the same information scent in the desktop primary navigation, mobile drawer, mobile bottom navigation, and footer. Preserve each existing route and the current menu keyboard/focus behavior. Keep the mobile Upload shortcut clearly identified as a Creator action, and make Creator the route to the complete Creator hub, including Wallet; do not leave Wallet as a standalone App function. In the Creator menu, show only four choices—Creator hub, Create & publish, Earnings & Wallet, and Creator tools—and nest the remaining links inside those categories.

## Design system

### Design Movement

Editorial product design meets contemporary Indian event culture: a dark, cinematic interface with disciplined color, confident typography, and small, purposeful bursts of mela energy.

### Core Principles

1. Lead with a clear outcome and one dominant action.
2. Make creator tasks obvious and close together across every viewport.
3. Use festive cues as branded accents rather than wallpaper; preserve legibility and content hierarchy.
4. Make details feel deliberate: consistent spacing, restrained borders, accessible states, and motion that never blocks use.

### Color Philosophy

Retain Reelmela's deep aubergine ground and warm cream text, but replace widespread gold outlines and scattered rainbow accents with an ownable saffron-to-coral action gradient used sparingly. Use muted lavender only for secondary text; reserve teal/green for positive or verified states. Maintain strong text contrast and clear focus indicators.

### Layout Paradigm

Use a wide editorial canvas with asymmetric headline/product/event composition, a consistent content measure, generous whitespace, and section transitions that reveal a narrative rather than a dashboard grid. On mobile, put the primary creator action within thumb reach and make navigation labels explicit.

### Signature Elements

- A compact ReelMela wheel/starburst mark paired with a saffron-coral accent rail.
- A single clean, oversized creator headline with one highlighted phrase.
- A low-contrast ticket/perforation motif only on event-oriented content, not on every panel.

### Interaction Philosophy

Navigation should communicate category and current location; buttons should state their task; no action should depend on color alone. Drawer open/close must retain accessible focus, Escape handling, backdrop dismissal, and reduced-motion behavior. Touch controls should remain comfortably tappable.

### Animation

Use short opacity/position transitions for the drawer and hover/tap feedback only. Keep decorative movement subtle, pause under `prefers-reduced-motion`, and remove continuous bunting/string-light shimmer from global surfaces. No essential information may depend on animation.

### Typography System

Use the site's already loaded Nunito family for readable body copy and Baloo 2 for a restrained, brand-specific display voice. Use JetBrains Mono only for small data labels. Increase headline scale/line-height discipline, keep paragraphs at readable line lengths, and limit uppercase tracking to concise metadata.

### Brand Essence

Reelmela helps event-goers become creators together: capture the moment, publish as a community, and share verified-view earnings. Personality: electric, generous, direct.

### Brand Voice

Lead with concrete action, not generic platform language. CTAs are short, specific, and energetic. Examples: “Make the moment yours.” and “Upload your clip.”

### Wordmark & Logo

Keep the existing custom wheel symbol and two-tone Reelmela wordmark; increase breathing room and use it consistently without adding a second logo treatment.

### Signature Brand Color

Saffron `#FFB62E`—an unmistakable warm festival signal, used as the primary navigational/action highlight rather than as a blanket border color.

## Project structure

- `/home/ubuntu/reelmela/index.html`: primary homepage, main navigation/drawer, footer, and mobile bottom bar.
- `/home/ubuntu/reelmela/assets/css/site.css`: shared styles for all pages in the root tree; add/update shared shell and visual-system rules here.
- `/home/ubuntu/reelmela/assets/js/site.js`: shared menu and progressive enhancement behaviors; preserve accessibility and existing event logic.
- `/home/ubuntu/reelmela/site/index.html`: mirrored homepage and navigation implementation.
- `/home/ubuntu/reelmela/site/assets/css/design-system.css`: shared styles for the `/site` mirror.
- `/home/ubuntu/reelmela/site` page files: update shared navigation consistently where each page has its own nav markup.
- `/home/ubuntu/reelmela/UI_UX_AUDIT.md`: prior audit evidence and unresolved backend risks; do not imply those risks are fixed by visual work.

## Scope boundaries

This is a front-end information architecture and visual redesign. Keep existing paths and content claims; do not invent traction, valuation, testimonials, payout guarantees, or business metrics. Do not modify Firestore rules, payout logic, Mela Meet privacy, authentication, payment integrations, or other backend behavior. Keep the prior audit's Mela Meet and payout-validation risks explicit in final reporting if material.
