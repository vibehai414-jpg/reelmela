/* ReelMela helper — RULE-BASED chatbot (no backend, no API key, no paid service).
   Answers come only from the site's true facts via keyword matching below.
   It is NOT a live AI: anything it cannot answer falls back to the official
   email. A real LLM can be plugged in later via a Cloudflare Worker + free
   Gemini key — this file would then call that Worker instead of reelmelaAnswer().
   One include adds the widget to any page: <script src="assets/chatbot.js"></script> */

var RM_EMAIL = 'admin@reelmela.overc.in';

function reelmelaAnswer(q) {
  var s = String(q || '').toLowerCase().trim();
  if (!s) return 'Ask me something — for example: how does ReelMela work, or how much can I earn?';

  /* Greeting */
  if (/^(hi|hii+|hello|hey|namaste|namaskar|yo)\b/.test(s) || s === 'hi' || s === 'hello') {
    return 'Hi! I am the ReelMela helper — I answer from the site\u2019s facts, not a live AI. Ask me how ReelMela works, what you can earn, PRO or organiser prices, or how to create an event or join as a creator.';
  }

  /* Aftermovie */
  if (s.indexOf('aftermovie') !== -1 || s.indexOf('after movie') !== -1) {
    return 'The aftermovie is free for every event — ReelMela edits the best clips into one film and posts it. It pays \u20B90 to creators; payout is only on the one video you post on your own account.';
  }

  /* Create an event */
  if ((s.indexOf('create') !== -1 || s.indexOf('host') !== -1 || s.indexOf('organise') !== -1 || s.indexOf('organize') !== -1) && s.indexOf('event') !== -1) {
    return 'Sign in with Google on the Events page, fill in your event name, date, venue, event type and prize pool, and submit. Your event saves as pending — the ReelMela admin approves it, then it goes live on the public list. Organiser Growth is \u20B94,999 per event and Premium is \u20B919,999 per event.';
  }

  /* Hire creators */
  if (s.indexOf('hire') !== -1 || s.indexOf('hiring') !== -1 || s.indexOf('book creator') !== -1) {
    return 'You can hire star creators (big reach) or rising local creators in one go, with one budget, paid by verified views. As an example, \u20B95,000 hires about 3\u20135 star creators or about 20 rising creators — examples, not fixed rates. See the Hire Creators page, or write to ' + RM_EMAIL + '.';
  }

  /* Join as a creator */
  if ((s.indexOf('join') !== -1 || s.indexOf('become') !== -1 || s.indexOf('sign up') !== -1 || s.indexOf('signup') !== -1) && (s.indexOf('creator') !== -1 || s.indexOf('reelmela') !== -1)) {
    return 'Fill in the creator signup form on the Creators page — your name, Instagram ID, WhatsApp number, city, creator group (star or rising), content type, follower range, and UPI ID for payouts (optional). No approval needed — you are in as soon as you submit.';
  }

  /* PRO */
  if (s.indexOf('pro') !== -1) {
    return 'PRO is \u20B999 per event or \u20B9199 per month. You get a badge, first-15-seconds placement in the reel, HD download, and a 1.5\u00D7 earning boost — still capped at \u20B93,000 per event.';
  }

  /* Pricing */
  if (s.indexOf('pricing') !== -1 || s.indexOf('price') !== -1 || s.indexOf('cost') !== -1) {
    return 'Organiser Basic is free, Growth \u20B94,999 per event, Premium \u20B919,999 per event. PRO is \u20B999 per event or \u20B9199 per month. Hiring creators starts at about \u20B95,000 — about 20 rising creators or about 3\u20135 star creators, paid by verified views. See the Pricing page for the full list.';
  }

  /* Payout / earnings */
  if (s.indexOf('earn') !== -1 || s.indexOf('payout') !== -1 || s.indexOf('pay') !== -1 || s.indexOf('money') !== -1 || s.indexOf('pool') !== -1 || s.indexOf('cap') !== -1 || s.indexOf('minimum') !== -1 || s.indexOf('views') !== -1 || s.indexOf('kitna') !== -1 || s.indexOf('paise') !== -1 || s.indexOf('kamaye') !== -1) {
    return 'Each event has a \u20B910,000 prize pool, split by verified views: your verified views \u00F7 total verified views \u00D7 \u20B910,000. One creator can earn at most \u20B93,000 (30%) per event. Payouts start at \u20B9100 — below \u20B9100 rolls over to your next event. The aftermovie pays \u20B90, and PRO members get a 1.5\u00D7 boost that is still capped at \u20B93,000.';
  }

  /* Organiser pricing */
  if (s.indexOf('organiser') !== -1 || s.indexOf('organizer') !== -1 || s.indexOf('organiser price') !== -1 || s.indexOf('sponsor') !== -1 || s.indexOf('growth') !== -1 || s.indexOf('premium') !== -1) {
    return 'Organiser Growth is \u20B94,999 per event and Premium is \u20B919,999 per event. Every event gets a QR at the gate, one collab reel and one free aftermovie, plus a \u20B910,000 prize pool for creators. Sponsor placements are \u20B93,000\u2013\u20B910,000 per event.';
  }

  /* Events list — no event names or pool figures here: the live list is on
     the Events page, and seeded numbers must never be quoted as live. */
  if (s.indexOf('event') !== -1 || s.indexOf('fest') !== -1 || s.indexOf('garba') !== -1 || s.indexOf('bhopal') !== -1 || s.indexOf('indore') !== -1) {
    return 'The live and upcoming events are on the Events page — Indore and Bhopal. Open an event to see its date, venue, creator quota and prize pool, then apply with your Instagram handle.';
  }

  /* Wallet / withdrawal */
  if (s.indexOf('wallet') !== -1 || s.indexOf('withdraw') !== -1 || s.indexOf('upi') !== -1) {
    return 'Your earnings land in your Wallet, and you withdraw via UPI. Payouts start at \u20B9100 — anything below that rolls over to your next event.';
  }

  /* Mela Meet */
  if (s.indexOf('meet') !== -1 || s.indexOf('dating') !== -1 || s.indexOf('match') !== -1) {
    return 'Mela Meet is opt-in and 18+ only — your Instagram ID is revealed only after a mutual like.';
  }

  /* Contact */
  if (s.indexOf('contact') !== -1 || s.indexOf('email') !== -1 || s.indexOf('support') !== -1 || s.indexOf('help') !== -1 || s.indexOf('talk to') !== -1 || s.indexOf('human') !== -1) {
    return 'Write to us at ' + RM_EMAIL + ' — that is the official ReelMela email.';
  }

  /* How it works / what is ReelMela */
  if (s.indexOf('how') !== -1 || s.indexOf('work') !== -1 || s.indexOf('kaise') !== -1 || s.indexOf('what is reelmela') !== -1 || s.indexOf('about') !== -1 || s.indexOf('process') !== -1) {
    return 'You attend an event, film a 15\u201330 second clip and upload it with the event QR. ReelMela turns everyone\u2019s clips into one collab reel and one free aftermovie. Then you post one video on your own account — ReelMela mentioned, tagged and collaged in — and earn from its verified views.';
  }

  /* Fallback — never invents facts */
  return 'I don\u2019t know that yet — write to us at ' + RM_EMAIL + ' and a human will answer.';
}

if (typeof module !== 'undefined' && module.exports) { module.exports = { reelmelaAnswer: reelmelaAnswer }; }

if (typeof document !== 'undefined') (function () {
  var CSS = '.rm-chat-btn{position:fixed;right:16px;bottom:18px;z-index:120;width:56px;height:56px;border-radius:50%;border:3px solid #150A26;background:linear-gradient(180deg,#FF8A3D,#F43F4E);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(255,77,94,.55);padding:0}'
    + '.rm-chat-btn svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}'
    + '.rm-chat-panel{position:fixed;right:16px;bottom:86px;z-index:120;width:min(360px,calc(100vw - 32px));max-height:min(520px,calc(100vh - 120px));background:#221243;border:2px solid #51337F;border-radius:18px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 24px 48px -12px rgba(0,0,0,.7)}'
    + '.rm-chat-panel.open{display:flex}'
    + '.rm-chat-head{padding:14px 16px;background:#2A1749;border-bottom:1px solid #3D2566;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}'
    + '.rm-chat-head b{font-family:"Baloo 2",sans-serif;font-size:17px}'
    + '.rm-chat-head small{display:block;color:#9D88C9;font-size:12px;font-weight:600}'
    + '.rm-chat-close{background:none;border:0;color:#CDBCEC;font-size:22px;cursor:pointer;padding:0;min-width:44px;min-height:44px;line-height:1}'
    + '.rm-chat-msgs{padding:14px;display:flex;flex-direction:column;gap:10px;overflow-y:auto}'
    + '.rm-msg{max-width:88%;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.5;font-weight:600}'
    + '.rm-msg.bot{background:#180C2E;border:1px solid #3D2566;color:#EDE4FF;align-self:flex-start;border-bottom-left-radius:4px}'
    + '.rm-msg.user{background:linear-gradient(180deg,#FF8A3D,#F43F4E);color:#fff;align-self:flex-end;border-bottom-right-radius:4px}'
    + '.rm-msg a{color:#FFB62E;text-decoration:underline}'
    + '.rm-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}'
    + '.rm-chips button{background:#180C2E;border:1px solid #51337F;color:#CDBCEC;border-radius:999px;padding:7px 12px;font-size:12.5px;font-weight:700;cursor:pointer;font-family:Nunito,sans-serif}'
    + '.rm-chips button:hover{border-color:#FFB62E;color:#FFF7EA}'
    + '.rm-chat-form{display:flex;gap:8px;padding:12px 14px;border-top:1px solid #3D2566;background:#1D0F36}'
    + '.rm-chat-form input{flex:1;background:#180C2E;border:1px solid #51337F;color:#fff;border-radius:12px;padding:11px 12px;font-size:15px;min-height:44px;font-family:Nunito,sans-serif;font-weight:600}'
    + '.rm-chat-form button{background:linear-gradient(180deg,#FF8A3D,#F43F4E);color:#fff;border:0;border-radius:12px;padding:0 16px;font-weight:800;cursor:pointer;font-family:"Baloo 2",sans-serif;font-size:15px;min-height:44px}'
    + '@media(max-width:899px){.rm-chat-btn{bottom:calc(84px + env(safe-area-inset-bottom));width:52px;height:52px}.rm-chat-panel{width:calc(100vw - 32px);bottom:calc(146px + env(safe-area-inset-bottom));max-height:calc(100vh - 230px)}}';
  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'rm-chat-btn';
  btn.setAttribute('aria-label', 'Chat with the ReelMela helper');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v11H9l-5 4z"/></svg>';

  var panel = document.createElement('div');
  panel.className = 'rm-chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'ReelMela helper chat');
  panel.innerHTML = '<div class="rm-chat-head"><div><b>ReelMela helper</b><small>Rule-based answers from the site\u2019s facts — not a live AI.</small></div><button type="button" class="rm-chat-close" aria-label="Close chat">\u2715</button></div>'
    + '<div class="rm-chat-msgs"></div>'
    + '<div class="rm-chips"></div>'
    + '<form class="rm-chat-form"><input type="text" placeholder="Ask about earning, PRO, events…" aria-label="Your question" autocomplete="off"><button type="submit">Send</button></form>';

  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var msgs = panel.querySelector('.rm-chat-msgs');
  var chips = panel.querySelector('.rm-chips');
  var form = panel.querySelector('.rm-chat-form');
  var input = form.querySelector('input');
  var greeted = false;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function linkify(text) {
    return esc(text).replace(/admin@reelmela\.overc\.in/g, '<a href="mailto:admin@reelmela.overc.in">admin@reelmela.overc.in</a>');
  }
  function addMsg(text, who) {
    var d = document.createElement('div');
    d.className = 'rm-msg ' + who;
    d.innerHTML = who === 'bot' ? linkify(text) : esc(text);
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function ask(text) {
    if (!text) return;
    addMsg(text, 'user');
    addMsg(reelmelaAnswer(text), 'bot');
  }
  var QUICK = [
    'See live events',
    'Hire creators',
    'Become a creator',
    'Pricing',
    'Talk to a human',
    'How does ReelMela work?',
    'How much can I earn?'
  ];
  QUICK.forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = q;
    b.addEventListener('click', function () { ask(q); });
    chips.appendChild(b);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!v) return;
    input.value = '';
    ask(v);
  });
  function toggle(open) {
    var willOpen = typeof open === 'boolean' ? open : !panel.classList.contains('open');
    panel.classList.toggle('open', willOpen);
    if (willOpen && !greeted) {
      greeted = true;
      addMsg(reelmelaAnswer('hi'), 'bot');
    }
    if (willOpen) input.focus();
  }
  btn.addEventListener('click', function () { toggle(); });
  panel.querySelector('.rm-chat-close').addEventListener('click', function () { toggle(false); });
})();
