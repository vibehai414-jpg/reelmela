/* ReelMela — shared shell behaviour: menu drawer, active links, service worker. */
(function () {
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page.indexOf('.') === -1) page = page ? page + '.html' : 'index.html';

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
        var f = drawer.querySelectorAll('a[href], button');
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

  /* UNREAD MESSAGES DOT — on pages that already load Firebase Auth + Firestore,
     count "Messages from ReelMela" (messages where to == uid or to == 'all')
     the signed-in user has not read yet, and put a small dot on the Profile /
     account links and the Menu button. Silent if anything fails. */
  (function () {
    if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore) return;
    var auth, db;
    try {
      if (!firebase.apps.length) firebase.initializeApp({
        apiKey: 'AIzaSyAD6aFTJWoOxHu7qV_IOOcEw4fK_YH0B0M', authDomain: 'reelmela-82217.firebaseapp.com',
        projectId: 'reelmela-82217', storageBucket: 'reelmela-82217.firebasestorage.app',
        messagingSenderId: '155518655931', appId: '1:155518655931:web:ca918d139a2c17799c389e'
      });
      auth = firebase.auth(); db = firebase.firestore();
    } catch (e) { return; }
    var st = document.createElement('style');
    st.textContent = '.rm-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#E83E8C;box-shadow:0 0 0 2px #150A26;margin-left:6px;vertical-align:middle;flex:0 0 auto}#menuToggle{position:relative}#menuToggle .rm-dot{position:absolute;top:4px;right:4px;margin:0}';
    document.head.appendChild(st);
    function mark(n) {
      document.querySelectorAll('.rm-dot').forEach(function (d) { d.remove(); });
      if (!n) return;
      var label = n + ' unread message' + (n === 1 ? '' : 's') + ' from ReelMela';
      document.querySelectorAll('.nav-signin, .drawer-group a[href="profile.html"], #menuToggle').forEach(function (el) {
        var d = document.createElement('span'); d.className = 'rm-dot'; d.setAttribute('role', 'status'); d.setAttribute('aria-label', label); d.title = label;
        el.appendChild(d);
      });
    }
    var uid = null;
    function check() {
      if (!uid) { mark(0); return; }
      var me = uid;
      Promise.all([
        db.collection('messages').where('to', '==', me).get(),
        db.collection('messages').where('to', '==', 'all').get()
      ]).then(function (res) {
        if (me !== uid) return;
        var n = 0, seen = {};
        res.forEach(function (snap) { snap.forEach(function (doc) {
          if (seen[doc.id]) return; seen[doc.id] = 1;
          var r = (doc.data() || {}).readBy || [];
          if (r.indexOf(me) < 0) n++;
        }); });
        mark(n);
      }).catch(function () {});
    }
    auth.onAuthStateChanged(function (u) { uid = u ? u.uid : null; check(); });
    window.addEventListener('reelmela:messages-read', check);
  })();

  /* Service worker (installable app, offline shell) */
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
  }
})();
