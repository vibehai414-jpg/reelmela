/* ReelMela pricing — the single source of truth for every price on the site.
   Change a value here and every page that reads this config updates.
   Do NOT change a price value without the owner's say-so.
   Definitions (shown on pricing.html):
   - Platform fee: what a creator (PRO) or organiser pays ReelMela to use it.
   - Campaign budget: what a business spends to hire creators for one shop/event.
   - Creator pool: the prize pool split among creators by verified views.
   - Payout: what one creator earns from the pool (share, cap, minimum). */
window.RM_PRICING = {
  pro: { perEvent: 99, perMonth: 199, boost: 1.5 },
  organiser: { basic: 0, growth: 4999, premium: 19999 },
  sponsor: { min: 3000, max: 10000 },
  pool: { perEvent: 10000, capPct: 0.30, cap: 3000, minimum: 100 },
  referralGiftPct: 0.10,
  /* Sasta Model — Ek Video, 20 Channel (18 Dec 2026): shop records own video
     (or AI video), creators post it on their own channel. Pool = 80% of tier
     price to creators, 20% ReelMela. Payout by % share of total verified
     views counted over 7 days, 30% cap, ₹100 minimum, PRO 1.5x. */
  sasta: { creatorSharePct: 0.80, viewWindowDays: 7, tiers: [
    { name: 'Starter', price: 1999, creators: 5, video: 'shop' },
    { name: 'Growth', price: 4999, creators: 15, video: 'shop+variants' },
    { name: 'AI Video', price: 7999, creators: 20, video: 'ai' }
  ] }
};
window.RM_PRICING.fmt = function (n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); };
window.RM_PRICING.fmtRange = function (a, b) { return window.RM_PRICING.fmt(a) + '–' + window.RM_PRICING.fmt(b); };
