/* ReelMela — shared shell behaviour: menu drawer, active links, service worker. */
(function () {
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page.indexOf('.') === -1) page = page ? page + '.html' : 'index.html';

  /* CREATOR / ORGANIZER MODE — one switch, two experiences.
     Mode lives in localStorage 'reelmelaMode' ('creator' | 'organiser').
     Default: the saved profile role ('reelmelaRole'), else 'creator'.
     The bottom-right tab (6th appbar tab) follows the mode: Creator → creators.html,
     Organizer → organisers.html. Long-press the tab to switch; the profile menu
     (avatar menu) has an explicit Switch action. Switching goes to the mode home. */
  var MODE_KEY = 'reelmelaMode';
  function rmLs(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function rmLsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function rmMode() {
    var m = rmLs(MODE_KEY);
    if (m === 'creator' || m === 'organiser') return m;
    return rmLs('reelmelaRole') === 'organiser' ? 'organiser' : 'creator';
  }
  function rmModeHome(m) { return m === 'organiser' ? 'organisers.html' : 'creators.html'; }
  function rmModeLabel(m) { return m === 'organiser' ? 'Organizer' : 'Creator'; }
  function rmModeIcon(m) { return m === 'organiser' ? '🎪' : '✳'; }
  function rmToast(msg) {
    var t = document.getElementById('rmModeToast');
    if (!t) { t = document.createElement('div'); t.id = 'rmModeToast'; t.className = 'rm-mode-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._tm); t._tm = setTimeout(function () { t.classList.remove('show'); }, 3400);
  }
  function rmApplyMode(m) {
    var de = document.documentElement;
    de.classList.remove('rm-mode-creator', 'rm-mode-organiser');
    de.classList.add('rm-mode-' + m);
    var tab = document.querySelector('.appbar a[data-tab="creators.html"], .appbar a[data-tab="organisers.html"]');
    if (tab) {
      var home = rmModeHome(m);
      tab.setAttribute('href', home);
      tab.setAttribute('data-tab', home);
      var ic = tab.querySelector('.ic'); if (ic) ic.textContent = rmModeIcon(m);
      var lb = tab.querySelector('.lbl'); if (lb) lb.textContent = rmModeLabel(m);
      var other = rmModeLabel(m === 'organiser' ? 'creator' : 'organiser');
      tab.setAttribute('aria-label', rmModeLabel(m) + ' mode — long-press to switch to ' + other + ' mode');
      tab.title = 'Long-press to switch to ' + other + ' mode';
      tab.classList.toggle('active', home === page);
      if (home === page) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
    }
    var sw = document.querySelector('.rm-mode-switch');
    if (sw) sw.textContent = (m === 'organiser' ? '⇄ Switch to Creator' : '⇄ Switch to Organizer');
    /* Organizer mode: the Upload CTA becomes "Your events" (organisers manage
       events, they don't upload clips). Creator mode: back to "Upload a clip". */
    var cta = document.querySelector('.topnav-actions .nav-cta');
    if (cta) {
      if (m === 'organiser') { cta.textContent = 'Your events'; cta.setAttribute('href', 'organisers.html'); }
      else { cta.textContent = 'Upload a clip'; cta.setAttribute('href', 'upload.html'); }
    }
    var up = document.querySelector('.appbar a.upload-tab');
    if (up) {
      var upIc = up.querySelector('.ic'), upLb = up.querySelector('.lbl');
      if (m === 'organiser') {
        up.setAttribute('href', 'organisers.html'); up.setAttribute('data-tab', 'organisers.html');
        if (upIc) upIc.textContent = '🎪';
        if (upLb) upLb.textContent = 'Your events';
        up.classList.toggle('active', page === 'organisers.html');
      } else {
        up.setAttribute('href', 'upload.html'); up.setAttribute('data-tab', 'upload.html');
        if (upIc) upIc.textContent = '+';
        if (upLb) upLb.textContent = 'Upload';
        up.classList.toggle('active', page === 'upload.html');
      }
    }
    /* Small mode badge next to the logo — always shows which mode is on. */
    var badge = document.querySelector('.rm-mode-badge');
    if (!badge) {
      var logo = document.querySelector('.topnav-left .logo');
      if (logo) {
        badge = document.createElement('span');
        badge.className = 'rm-mode-badge';
        logo.insertAdjacentElement('afterend', badge);
      }
    }
    if (badge) badge.textContent = rmModeLabel(m) + ' mode';
  }
  function rmSetMode(m, opts) {
    opts = opts || {};
    if (m !== 'creator' && m !== 'organiser') return;
    var prev = rmMode();
    if (prev === m) { rmApplyMode(m); return; }
    rmLsSet(MODE_KEY, m);
    rmApplyMode(m);
    rmToast('Switched to ' + rmModeLabel(m) + ' mode');
    if (window.track) track('mode_switch', { mode: m, via: opts.via || 'tab' });
    var home = rmModeHome(m);
    if (page !== home) location.href = home;
  }
  rmApplyMode(rmMode());
  /* Long-press the bottom-right mode tab to switch (a normal tap still navigates). */
  (function () {
    var tab = document.querySelector('.appbar a[data-tab="creators.html"], .appbar a[data-tab="organisers.html"]');
    if (!tab) return;
    /* Press-and-hold ring: a gold bar fills under the tab over the 600ms
       hold so users see the switch coming (anticipation). */
    if (!tab.querySelector('.rm-hold-bar')) { var bar = document.createElement('span'); bar.className = 'rm-hold-bar'; bar.setAttribute('aria-hidden', 'true'); tab.appendChild(bar); }
    var timer = null, pressed = false;
    function start() { pressed = false; tab.classList.add('rm-holding'); timer = setTimeout(function () { pressed = true; tab.classList.remove('rm-holding'); rmSetMode(rmMode() === 'organiser' ? 'creator' : 'organiser', { via: 'longpress' }); }, 600); }
    function cancel() { if (timer) { clearTimeout(timer); timer = null; } tab.classList.remove('rm-holding'); }
    tab.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { tab.addEventListener(ev, cancel); });
    tab.addEventListener('contextmenu', function (e) { if (pressed) e.preventDefault(); });
    tab.addEventListener('click', function (e) { if (pressed) { e.preventDefault(); e.stopPropagation(); pressed = false; } }, true);
  })();
  /* One-time hint so the long-press switch is discoverable. */
  function rmAppbarVisible() {
    var bar = document.querySelector('.appbar');
    if (!bar) return false;
    var cs = window.getComputedStyle(bar), r = bar.getBoundingClientRect();
    return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.top < window.innerHeight;
  }
  /* Only when the bottom tab bar is actually on screen (phones); on desktop there is
     no bottom-right tab, so the hint waits for a visit where it makes sense. */
  if (!rmLs('reelmelaModeHint')) {
    setTimeout(function () {
      if (!rmAppbarVisible()) return;
      rmLsSet('reelmelaModeHint', '1');
      rmToast('Tip: long-press the ' + rmModeLabel(rmMode()) + ' tab (bottom-right) to switch to ' + rmModeLabel(rmMode() === 'organiser' ? 'creator' : 'organiser') + ' mode');
    }, 1400);
  }

  /* Active link in header, drawer, footer and bottom bar */
  document.querySelectorAll('.primary-nav a, .drawer-group a, .foot-col a').forEach(function (a) {
    if ((a.getAttribute('href') || '').toLowerCase() === page) a.setAttribute('aria-current', 'page');
  });
  document.querySelectorAll('.appbar a').forEach(function (a) {
    if (a.getAttribute('data-tab') === page) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
  });
  /* Header "Sign in" link: mark it current on the sign-in and sign-up pages */
  if (page === 'auth.html' || page === 'signup.html') {
    document.querySelectorAll('.nav-signin').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
  }

  /* Sign-in / create-account links carry the page you were on (?next=), so after signing in
     you land back where you started. Done at click time so the plain href stays as-is
     for the CSS that hides these links when signed in. */
  if (page !== 'auth.html' && page !== 'signup.html' && page !== 'index.html' && page !== 'admin.html' && page !== '404.html' && page !== 'welcome.html') {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="auth.html"], a[href^="/auth.html"], a[href^="signup.html"]');
      if (!a || /[?&]next=/.test(a.getAttribute('href'))) return;
      var h = a.getAttribute('href').replace(/^\//, '');
      a.setAttribute('href', '/' + h + (h.indexOf('?') < 0 ? '?' : '&') + 'next=' + encodeURIComponent('/' + page + location.search));
    }, true);
  }

  /* Organiser / business leads: a tap on email or WhatsApp on the business pages */
  if (/^(organisers|business|hire-creators|sponsors|pricing|shops|aftermovie|social-media-services|event)\.html$/.test(page)) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="mailto:"], a[href*="wa.me/"], a[href*="api.whatsapp.com"]');
      if (a && window.track) track('organiser_lead', { via: /^mailto:/.test(a.getAttribute('href')) ? 'email' : 'whatsapp', from: page.replace('.html', '') });
    }, true);
  }

  /* Menu drawer */
  var toggle = document.getElementById('menuToggle');
  var drawer = document.getElementById('siteDrawer');
  if (toggle && drawer) {
    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      drawer.hidden = false;
      document.body.classList.add('drawer-open');
      toggle.setAttribute('aria-expanded', 'true');
      var c = drawer.querySelector('.drawer-close');
      if (c) c.focus();
    }
    function close() {
      drawer.hidden = true;
      document.body.classList.remove('drawer-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    toggle.addEventListener('click', function () { drawer.hidden ? open() : close(); });
    drawer.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (drawer.hidden) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(drawer.querySelectorAll('a[href], button'), function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }


  /* MELA VIBES — string lights between sections + a small festive ornament by
     each section kicker. Decorative only (aria-hidden), inline SVG, no requests. */
  var ORN = {
    diya: '<svg viewBox="0 0 34 34"><path class="flame" d="M17 5c3 4 4 7 0 11c-4-4-3-7 0-11z" fill="#FFC93C"/><path d="M17 9c1.4 2 1.6 3.6 0 5.4c-1.6-1.8-1.4-3.4 0-5.4z" fill="#FF7A29"/><path d="M4 18h26c-1 7-6 11-13 11S5 25 4 18z" fill="#E8590C"/><path d="M4 18h26" stroke="#FFD97A" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="23" r="1.4" fill="#FFD97A"/><circle cx="17" cy="24" r="1.4" fill="#FFD97A"/><circle cx="22" cy="23" r="1.4" fill="#FFD97A"/></svg>',
    kite: '<svg viewBox="0 0 34 34"><path d="M17 2L29 14L17 26L5 14Z" fill="#E83E8C"/><path d="M17 2L29 14H5Z" fill="#FF9F1C"/><path d="M17 2V26M5 14H29" stroke="#FFF3D6" stroke-width="1" opacity=".7"/><path d="M17 26c-2 3 2 4 0 7" fill="none" stroke="#FFD97A" stroke-width="1.3"/><path d="M15 29l2 1.5l2-1.5" fill="#2ED3B7"/></svg>',
    balloon: '<svg viewBox="0 0 34 34"><ellipse cx="17" cy="12" rx="9" ry="10.5" fill="#FF9F1C"/><ellipse cx="14" cy="8" rx="2.2" ry="3.4" fill="#FFF3D6" opacity=".45"/><path d="M14 22h6l-3 3z" fill="#FF9F1C"/><path d="M17 25c3 3-2 5 1 8" fill="none" stroke="rgba(255,243,214,.7)" stroke-width="1.2"/></svg>',
    rangoli: '<svg viewBox="0 0 34 34"><g fill="#E83E8C"><ellipse cx="17" cy="7" rx="3" ry="6"/><ellipse cx="17" cy="27" rx="3" ry="6"/><ellipse cx="7" cy="17" rx="6" ry="3"/><ellipse cx="27" cy="17" rx="6" ry="3"/></g><g fill="#FF9F1C" transform="rotate(45 17 17)"><ellipse cx="17" cy="8" rx="2.4" ry="5"/><ellipse cx="17" cy="26" rx="2.4" ry="5"/><ellipse cx="8" cy="17" rx="5" ry="2.4"/><ellipse cx="26" cy="17" rx="5" ry="2.4"/></g><circle cx="17" cy="17" r="4.5" fill="#FFC93C"/><circle cx="17" cy="17" r="2" fill="#2ED3B7"/></svg>'
  };
  var ornKeys = ['diya', 'kite', 'balloon', 'rangoli'];
  document.querySelectorAll('.sec-head > .kicker, .acct-head > .kicker').forEach(function (k, i) {
    if (k.nextElementSibling && k.nextElementSibling.classList.contains('mela-orn')) return;
    var key = ornKeys[i % ornKeys.length];
    var s = document.createElement('span');
    s.className = 'mela-orn ' + key; s.setAttribute('aria-hidden', 'true'); s.innerHTML = ORN[key];
    k.insertAdjacentElement('afterend', s);
  });
  var main = document.getElementById('main');
  if (main) {
    var secs = main.querySelectorAll(':scope > section');
    for (var i = 1; i < secs.length; i++) {
      var prev = secs[i].previousElementSibling;
      if (prev && prev.tagName === 'SECTION') {
        var d = document.createElement('div'); d.className = 'mela-string'; d.setAttribute('aria-hidden', 'true');
        secs[i].parentNode.insertBefore(d, secs[i]);
      }
    }
  }

  /* SIGNED-IN SHELL — one place that knows whether the visitor is signed in.
     <head> already set html.rm-in / rm-out / rm-pending from localStorage
     'rm_auth' so nothing flashes; here Firebase Auth confirms it (loading the
     auth SDK on pages that don't have it), then: avatar menu instead of
     Sign in, a short nav with "More", folded explanations, unread dot. */
  var FB_VER = '10.12.2';
  var FB_CFG = {
    apiKey: 'AIzaSyAD6aFTJWoOxHu7qV_IOOcEw4fK_YH0B0M', authDomain: 'reelmela-82217.firebaseapp.com',
    projectId: 'reelmela-82217', storageBucket: 'reelmela-82217.firebasestorage.app',
    messagingSenderId: '155518655931', appId: '1:155518655931:web:ca918d139a2c17799c389e'
  };
  var root = document.documentElement;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function firstName(n) { n = String(n || '').trim(); return n ? n.split(/\s+/)[0] : ''; }
  function setState(st) { /* 'in' | 'out' | 'pending' */
    root.classList.remove('rm-in', 'rm-out', 'rm-pending');
    root.classList.add('rm-' + st);
  }
  function me() {
    return { name: lsGet('rm_name') || '', email: lsGet('rm_email') || '', photo: lsGet('rm_photo') || '' };
  }
  function avHtml(m) {
    if (m.photo && /^https:\/\//.test(m.photo)) return '<img src="' + esc(m.photo) + '" alt="">';
    var ch = (m.name || m.email || 'R').trim().charAt(0).toUpperCase() || 'R';
    return esc(ch);
  }
  function signOut() {
    if (window.RM) { RM.signOut('/index.html'); return; }
    ['rm_auth', 'rm_name', 'rm_email', 'rm_photo', 'rm_uid'].forEach(function (k) { lsSet(k, null); }); lsSet('rm_auth', '0');
    location.href = '/index.html';
  }

  /* Header: avatar menu (hidden by CSS unless html.rm-in) */
  var actions = document.querySelector('.topnav-actions');
  var meEl = null;
  if (actions) {
    meEl = document.createElement('details');
    meEl.className = 'nav-me rm-member';
    meEl.innerHTML = '<summary aria-label="Your account menu"><span class="av"></span><span class="nav-me-name"></span></summary>' +
      '<div class="nav-me-menu" role="menu"><div class="nav-me-hi"><b></b><small></small></div>' +
      '<a href="profile.html" role="menuitem"><span aria-hidden="true">&#128100;</span> My profile</a>' +
      '<a href="wallet.html" role="menuitem"><span aria-hidden="true">&#128176;</span> My wallet</a>' +
      '<a href="profile.html#inbox" role="menuitem"><span aria-hidden="true">&#128233;</span> Messages</a>' +
      '<button type="button" class="rm-mode-switch" role="menuitem">⇄ Switch to Organizer</button>' +
      '<button type="button" class="rm-signout" role="menuitem"><span aria-hidden="true">&#8617;</span> Sign out</button></div>';
    actions.appendChild(meEl);
    meEl.querySelector('.rm-signout').addEventListener('click', signOut);
    var modeBtn = meEl.querySelector('.rm-mode-switch');
    if (modeBtn) modeBtn.addEventListener('click', function () { rmSetMode(rmMode() === 'organiser' ? 'creator' : 'organiser', { via: 'menu' }); });
    rmApplyMode(rmMode());
    /* Dim the page behind the open account menu so it reads as a layer over the
       content (not mixed into the buttons/cards under it); tap outside closes it. */
    var scrim = document.createElement('div');
    scrim.className = 'rm-scrim'; scrim.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scrim);
    meEl.addEventListener('toggle', function () { root.classList.toggle('rm-menu-open', meEl.open); });
    document.addEventListener('click', function (e) {
      document.querySelectorAll('.nav-me[open], .nav-more[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') document.querySelectorAll('.nav-me[open], .nav-more[open]').forEach(function (d) { d.open = false; });
    });
  }

  /* Desktop: short member nav (Events, Feed, Wallet, More) next to the guest nav */
  var guestNav = document.querySelector('.primary-nav');
  if (guestNav) {
    var mn = document.createElement('nav');
    mn.className = 'primary-nav member-nav rm-member';
    mn.setAttribute('aria-label', 'Main navigation');
    mn.innerHTML = '<a href="index.html">Home</a><a href="events.html">Events</a><a href="feed.html">Feed</a><a href="wallet.html">Wallet</a>' +
      '<details class="nav-more"><summary>More</summary><div class="nav-more-menu">' +
      '<h3>Creators</h3><a href="how-it-works.html">How it works</a><a href="earn.html">Earn</a><a href="leaderboard.html">Leaderboard</a><a href="aftermovie.html">Aftermovie</a><a href="meet.html">Mela Meet</a><a href="pro.html">PRO</a>' +
      '<h3>Hire Creators</h3><a href="business.html">For Business</a><a href="my-campaigns.html">My campaigns</a><a href="organisers.html">Organisers</a><a href="sponsors.html">Sponsors</a><a href="pricing.html">Pricing</a>' +
      '<h3>Launch a Swarm</h3><a href="reel-ka-kuan.html">Reel Ka Kuan 🔥</a>' +
      '<h3>Cities</h3><a href="indore.html">Indore</a><a href="bhopal.html">Bhopal</a></div></details>';
    guestNav.insertAdjacentElement('afterend', mn);
    mn.querySelectorAll('a').forEach(function (a) { if ((a.getAttribute('href') || '').toLowerCase() === page) a.setAttribute('aria-current', 'page'); });
  }

  /* Drawer: greeting up top, ALL groups stay visible, sign out at the bottom.
     (No "More" fold — it buried the Creator and Business groups, so the
     Business section and the hire form were hard to find.) */
  if (drawer) {
    var panel = drawer.querySelector('.drawer-panel');
    var groups = panel ? panel.querySelectorAll(':scope > .drawer-group') : [];
    if (panel && groups.length > 2) {
      var hi = document.createElement('a');
      hi.href = 'profile.html'; hi.className = 'drawer-me rm-member';
      hi.innerHTML = '<span class="av"></span><span><b></b><small>Your profile</small></span>';
      groups[0].insertAdjacentElement('beforebegin', hi);
      var acct = groups[groups.length - 1];
      var so = document.createElement('button');
      so.type = 'button'; so.className = 'drawer-signout rm-member'; so.textContent = 'Sign out';
      so.addEventListener('click', signOut);
      acct.appendChild(so);
    }
  }

  /* Fold buttons (.rm-fold > .rm-fold-btn + .rm-fold-body) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.rm-fold-btn') : null;
    if (!b) return;
    var f = b.parentElement;
    var open = !f.classList.contains('open');
    f.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* Footer: signed-in users get the long page list folded behind one tap */
  var footCols = document.querySelector('.site-footer .foot-cols');
  if (footCols) {
    var fb = document.createElement('button');
    fb.type = 'button'; fb.className = 'rm-fold-btn foot-more'; fb.setAttribute('aria-expanded', 'false');
    fb.textContent = 'All pages — creators, business, cities';
    footCols.insertAdjacentElement('beforebegin', fb);
  }

  function paint() {
    var m = me();
    var nm = m.name || (m.email ? m.email.split('@')[0] : '') || 'there';
    document.querySelectorAll('.nav-me .av, .drawer-me .av').forEach(function (a) {
      var dot = a.querySelector('.rm-dot');
      a.innerHTML = avHtml(m);
      if (dot) a.appendChild(dot);
    });
    if (meEl) {
      meEl.querySelector('.nav-me-hi b').textContent = nm;
      meEl.querySelector('.nav-me-hi small').textContent = m.email || 'Signed in';
      /* Name next to the avatar in the top bar (desktop; hidden on narrow
         phones by CSS so the top bar does not crowd). */
      var nmEl = meEl.querySelector('.nav-me-name');
      if (nmEl) nmEl.textContent = firstName(nm);
    }
    document.querySelectorAll('.drawer-me b').forEach(function (b) { b.textContent = 'Hi, ' + firstName(nm) + '!'; });
    document.querySelectorAll('[data-rm-firstname]').forEach(function (el) { el.textContent = firstName(nm); });
    /* Prefill name fields that are still empty (wallet) */
    if (m.name) ['wName', 'wdName', 'upName'].forEach(function (id) { var i = document.getElementById(id); if (i && !i.value) i.value = m.name; });
  }
  if (root.classList.contains('rm-in')) paint();

  /* UNREAD MESSAGES DOT — "Messages from ReelMela" (to == uid or to == 'all')
     not yet read: a small dot on the avatar, the drawer Profile link and the
     Menu button. Needs Firestore on the page; silent if anything fails. */
  var st = document.createElement('style');
  st.textContent = '.rm-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#E83E8C;box-shadow:0 0 0 2px #150A26;margin-left:6px;vertical-align:middle;flex:0 0 auto}.appbar a[data-tab="announcements.html"]{position:relative}.appbar a[data-tab="announcements.html"] .rm-dot{position:absolute;top:8px;right:calc(50% - 18px);margin:0}';
  document.head.appendChild(st);
  var uid = null, db = null;
  function mark(n) {
    document.querySelectorAll('.rm-dot').forEach(function (d) { d.remove(); });
    if (!n) return;
    var label = n + ' unread announcement' + (n === 1 ? '' : 's') + ' from ReelMela';
    document.querySelectorAll('.appbar a[data-tab="announcements.html"]').forEach(function (el) {
      var d = document.createElement('span'); d.className = 'rm-dot'; d.setAttribute('role', 'status'); d.setAttribute('aria-label', label); d.title = label;
      el.appendChild(d);
    });
  }
  function check() {
    if (!uid || !db) { mark(0); return; }
    var mine = uid;
    Promise.all([
      db.collection('messages').where('to', '==', mine).get(),
      db.collection('messages').where('to', '==', 'all').get()
    ]).then(function (res) {
      if (mine !== uid) return;
      var n = 0, seen = {};
      res.forEach(function (snap) { snap.forEach(function (doc) {
        if (seen[doc.id]) return; seen[doc.id] = 1;
        var r = (doc.data() || {}).readBy || [];
        if (r.indexOf(mine) < 0) n++;
      }); });
      mark(n);
    }).catch(function () {});
  }
  window.addEventListener('reelmela:messages-read', check);

  /* One auth listener for the whole site lives in account.js (window.RM); the shell
     just subscribes. On pages without Firebase, the SDK + account.js are loaded lazily
     unless we already know this browser is signed out (no SDK download for guests). */
  var lastUid = null;
  function onUser(u) {
    if (!db && window.RM) db = RM.db();
    /* Unverified email sign-ups stay in the signed-out shell until they verify. */
    if (u && window.RM && RM.needsEmailVerify && RM.needsEmailVerify(u)) u = null;
    uid = u ? u.uid : null;
    if (u) {
      setState('in'); paint();
      if (db && lastUid !== u.uid) {
        lastUid = u.uid;
        db.collection('profiles').doc(u.uid).get().then(function (d) {
          if (!d.exists || uid !== u.uid) return;
          if (window.RM) RM.setHintProfile(d.data() || {});
          paint();
        }).catch(function () {});
      }
    } else { lastUid = null; setState('out'); }
    check();
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  var V = '20261205d';
  (function boot() {
    var flag = lsGet('rm_auth');
    var start = function () { if (window.RM) RM.onUser(onUser); else if (!root.classList.contains('rm-in')) setState('out'); };
    if (window.RM) { start(); return; }
    if (typeof firebase === 'undefined' && flag === '0') { setState('out'); return; }
    var base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    var p = typeof firebase === 'undefined' ? loadScript(base + 'firebase-app-compat.js') : Promise.resolve();
    p.then(function () { return firebase.auth ? null : loadScript(base + 'firebase-auth-compat.js'); })
      .then(function () { return window.RM ? null : loadScript('/assets/js/account.js?v=' + V); })
      .then(start, function () { if (!root.classList.contains('rm-in')) setState('out'); });
  })();
  /* Never leave the Sign in link invisible if auth is slow or blocked */
  setTimeout(function () { if (root.classList.contains('rm-pending')) setState('out'); }, 4000);

  /* First-party funnel analytics (assets/js/track.js): page_view once per page per session */
  if (!window.track && page !== 'admin.html') loadScript('/assets/js/track.js?v=' + V).catch(function () {});

  /* OPTIONAL third-party monitoring — placeholders, OFF until Gopal pastes real values.
     See docs/ANALYTICS.md. Never commit made-up tokens.
     - Cloudflare Web Analytics: dash.cloudflare.com → Analytics & Logs → Web Analytics →
       Add site reelmela.in → copy the token from the JS snippet.
     - Sentry: sentry.io → Project → Settings → Client Keys (DSN) → "Loader Script" → copy
       the key from https://js.sentry-cdn.com/<KEY>.min.js */
  var CF_BEACON_TOKEN = '';   /* TODO(Gopal): Cloudflare Web Analytics token */
  var SENTRY_LOADER_KEY = ''; /* TODO(Gopal): Sentry loader key */
  if (CF_BEACON_TOKEN) {
    var cf = document.createElement('script'); cf.defer = true; cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_BEACON_TOKEN })); document.head.appendChild(cf);
  }
  if (SENTRY_LOADER_KEY) {
    var se = document.createElement('script'); se.src = 'https://js.sentry-cdn.com/' + SENTRY_LOADER_KEY + '.min.js'; se.crossOrigin = 'anonymous';
    document.head.appendChild(se);
  }

  /* Service worker (installable app, offline shell) */
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
  }
})();

/* Google Analytics 4 (Firebase project reelmela-82217, enabled 13 Dec 2026).
   Consent Mode v2 (19 Dec 2026): gtag always loads with consent DENIED by
   default, so GA gets cookieless pings (no _ga cookie, no personal data)
   and reports are not blank. Cookie only after visitor taps Accept.
   First-party events_log (track.js) uses no cookie and stores no IP. */
(function () {
  var KEY = 'rm_cookie_consent', choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  var id = 'G-7R7ES1YWR2';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: choice === 'yes' ? 'granted' : 'denied',
    wait_for_update: 500
  });
  gtag('js', new Date());
  gtag('config', id);
  var sc = document.createElement('script');
  sc.async = true;
  sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(sc);
  if (choice === 'yes' || choice === 'no') return;
  var show = function () {
    if (document.getElementById('rmConsent')) return;
    var b = document.createElement('div'); b.id = 'rmConsent'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie consent');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:9999;background:#1A0826;color:#FFF7EA;border:1px solid rgba(255,182,46,.5);border-radius:14px;padding:14px 16px;font:500 14px/1.45 Nunito,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5);max-width:520px;margin:0 auto';
    b.innerHTML = 'Hum visit ginne ke liye Google Analytics use karte hain — kahan se aaye, konsa page dekha. Accept karne par cookie lagegi, naam/IP nahi lete. <button type="button" id="rmConsentYes" style="margin:8px 8px 0 0;padding:9px 18px;border:0;border-radius:10px;background:#FFB62E;color:#1A0826;font:800 14px Nunito,sans-serif;cursor:pointer">Accept</button><button type="button" id="rmConsentNo" style="margin-top:8px;padding:9px 18px;border:1px solid rgba(255,247,234,.4);border-radius:10px;background:none;color:#FFF7EA;font:700 14px Nunito,sans-serif;cursor:pointer">No thanks</button>';
    document.body.appendChild(b);
    document.getElementById('rmConsentYes').onclick = function () {
      try { localStorage.setItem(KEY, 'yes'); } catch (e) {}
      b.remove();
      gtag('consent', 'update', { analytics_storage: 'granted' });
      gtag('event', 'page_view', { page_location: location.href, page_title: document.title });
    };
    document.getElementById('rmConsentNo').onclick = function () { try { localStorage.setItem(KEY, 'no'); } catch (e) {} b.remove(); };
  };
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
