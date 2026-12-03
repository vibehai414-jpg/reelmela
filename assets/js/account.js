/* ReelMela — account core (window.RM). v20261203b
   The ONE place that owns Firebase Auth on every page:
   - initialises Firebase once (compat SDK 10.12.2) and registers the only
     onAuthStateChanged listener; pages subscribe with RM.onUser(cb)
   - keeps a tiny localStorage "signed-in hint" (rm_auth, rm_name, rm_email,
     rm_photo) so the header never flashes Sign in → avatar on load
   - RM.requireLogin()  for private pages (upload, wallet, profile, meet…):
       signed out          → auth.html?next=<this page>
       email not verified  → auth.html?verify=1&next=<this page>
       profile incomplete  → welcome.html?next=<this page>
   - RM.signOut(), RM.isAdmin(), RM.safeNext(), RM.authUrl()
   It never signs anyone in by itself and never redirects away from auth.html.
   Load it after firebase-app-compat.js + firebase-auth-compat.js (+ firestore). */
(function () {
  'use strict';
  if (window.RM) return;

  var CFG = {
    apiKey: 'AIzaSyAD6aFTJWoOxHu7qV_IOOcEw4fK_YH0B0M',
    authDomain: 'reelmela-82217.firebaseapp.com',
    projectId: 'reelmela-82217',
    storageBucket: 'reelmela-82217.firebasestorage.app',
    messagingSenderId: '155518655931',
    appId: '1:155518655931:web:ca918d139a2c17799c389e'
  };
  var SITE = 'https://reelmela.overc.in';
  var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  /* TODO(transition): remove once admins/{uid} exists for Gopal — see docs/AUTH.md */
  var FALLBACK_ADMIN_EMAIL = 'agrawalgopal777@gmail.com';
  var HINT_KEYS = ['rm_auth', 'rm_name', 'rm_email', 'rm_photo', 'rm_uid'];
  var root = document.documentElement;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function setState(st) { root.classList.remove('rm-in', 'rm-out', 'rm-pending'); root.classList.add('rm-' + st); }

  /* ---------- ?next= (same-site paths only) ---------- */
  /* Accepts "upload.html", "/admin.html", "wallet.html?x=1#y". Rejects other hosts,
     protocol-relative "//x", schemes, backslashes, ".." and loops back to auth/signup. */
  function safeNext(raw) {
    var n = String(raw == null ? '' : raw).trim();
    if (!n) return '';
    if (/^[a-z][a-z0-9+.\-]*:/i.test(n) || n.indexOf('//') === 0 || n.indexOf('\\') >= 0 || n.indexOf('..') >= 0) return '';
    n = n.replace(/^\/+/, '');
    if (!n) return '/index.html';
    if (!/^[A-Za-z0-9][A-Za-z0-9._\-\/]*(?:\.html)?(?:[?#][^\s<>"']*)?$/.test(n)) return '';
    var path = n.split(/[?#]/)[0];
    if (/(^|\/)(auth|signup|admin-login)(\.html)?$/i.test(path)) return '';
    return '/' + n;
  }
  function nextFromUrl() {
    try { return safeNext(new URLSearchParams(location.search).get('next')); } catch (e) { return ''; }
  }
  function herePath() { return location.pathname + location.search + location.hash; }
  function authUrl(next, extra) {
    var n = safeNext(next == null ? herePath() : next);
    var q = [];
    if (n) q.push('next=' + encodeURIComponent(n));
    if (extra) q.push(extra);
    return '/auth.html' + (q.length ? '?' + q.join('&') : '');
  }

  /* ---------- Firebase ---------- */
  var auth = null, db = null, user, subs = [], readyFns = [];
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }
  function init() {
    if (auth) return true;
    if (typeof firebase === 'undefined' || !firebase.auth) return false;
    try {
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      auth = firebase.auth();
      try { auth.useDeviceLanguage(); } catch (e) {}
      if (firebase.firestore) { try { db = firebase.firestore(); } catch (e) { db = null; } }
      /* The one and only auth listener. */
      auth.onAuthStateChanged(function (u) {
        user = u || null;
        /* An email/password account that hasn't verified its email yet is not
           "signed in" for the header/nav: no avatar, no member nav, no hint. */
        var shown = user && !needsEmailVerify(user) ? user : null;
        writeHint(shown);
        setState(shown ? 'in' : 'out');
        subs.slice().forEach(function (cb) { try { cb(user); } catch (e) { setTimeout(function () { throw e; }); } });
        var fns = readyFns; readyFns = [];
        fns.forEach(function (f) { f(user); });
      });
      return true;
    } catch (e) { return false; }
  }
  /* Make sure the SDK + listener exist (loads app+auth from gstatic on pages that don't have them). */
  var loading = null;
  function ensure(opts) {
    if (init()) {
      if (opts && opts.firestore && !db) {
        return loadScript(FB + 'firebase-firestore-compat.js').then(function () { try { db = firebase.firestore(); } catch (e) {} return auth; }, function () { return auth; });
      }
      return Promise.resolve(auth);
    }
    if (!loading) {
      var p = typeof firebase === 'undefined' ? loadScript(FB + 'firebase-app-compat.js') : Promise.resolve();
      loading = p.then(function () { return firebase.auth ? null : loadScript(FB + 'firebase-auth-compat.js'); })
        .then(function () { return opts && opts.firestore && !firebase.firestore ? loadScript(FB + 'firebase-firestore-compat.js') : null; })
        .then(function () { if (!init()) throw new Error('auth-unavailable'); return auth; });
    }
    return loading;
  }
  function whenKnown() {
    return ensure().then(function () {
      return user !== undefined ? user : new Promise(function (res) { readyFns.push(res); });
    });
  }
  function onUser(cb) {
    subs.push(cb);
    if (user !== undefined) { try { cb(user); } catch (e) { setTimeout(function () { throw e; }); } }
    else ensure().catch(function () { if (!root.classList.contains('rm-in')) setState('out'); });
    return function () { subs = subs.filter(function (f) { return f !== cb; }); };
  }

  /* ---------- signed-in hint (no header flash) ---------- */
  function writeHint(u) {
    if (u) {
      if (lsGet('rm_uid') && lsGet('rm_uid') !== u.uid) { lsSet('rm_name', null); lsSet('rm_photo', null); }
      lsSet('rm_auth', '1'); lsSet('rm_uid', u.uid);
      lsSet('rm_email', u.email || u.phoneNumber || '');
      if (!lsGet('rm_name') && u.displayName) lsSet('rm_name', u.displayName);
      if (!lsGet('rm_photo') && u.photoURL) lsSet('rm_photo', u.photoURL);
    } else {
      lsSet('rm_auth', '0');
      ['rm_name', 'rm_email', 'rm_photo', 'rm_uid'].forEach(function (k) { lsSet(k, null); });
    }
  }
  function hint() {
    return { signedIn: lsGet('rm_auth') === '1', name: lsGet('rm_name') || '', email: lsGet('rm_email') || '', photo: lsGet('rm_photo') || '' };
  }
  function setHintProfile(p) {
    if (!p) return;
    if (p.name) lsSet('rm_name', p.name);
    if (p.photoUrl) lsSet('rm_photo', p.photoUrl);
  }

  /* ---------- profiles ---------- */
  function getProfile(uid) {
    if (!db) return Promise.resolve(null);
    return db.collection('profiles').doc(uid).get().then(function (d) { return d.exists ? (d.data() || {}) : null; });
  }
  /* Complete = has a name, a role (any answer, incl. prefer-not-to-say) and confirmed 18+. */
  function profileComplete(p) { return !!(p && p.name && p.role && p.age18 === true); }
  function providerOf(u) {
    var p = (u && u.providerData && u.providerData[0] && u.providerData[0].providerId) || '';
    return p === 'google.com' ? 'google' : p === 'phone' ? 'phone' : p === 'password' ? 'password' : (p || 'unknown');
  }
  function needsEmailVerify(u) {
    return !!(u && !u.emailVerified && u.email && (u.providerData || []).every(function (p) { return p.providerId === 'password'; }));
  }

  /* ---------- guards ---------- */
  var NEVER = new Promise(function () {});
  function go(url) { try { location.replace(url); } catch (e) { location.href = url; } }
  function requireLogin(opts) {
    opts = opts || {};
    var here = opts.next || herePath();
    return ensure({ firestore: opts.profile !== false }).then(whenKnown).then(function (u) {
      if (!u) { go(authUrl(here)); return NEVER; }
      if (needsEmailVerify(u)) { go(authUrl(here, 'verify=1')); return NEVER; }
      if (opts.profile === false || !db) return u;
      return getProfile(u.uid).then(function (p) {
        setHintProfile(p);
        if (!profileComplete(p)) { go('/welcome.html?next=' + encodeURIComponent(safeNext(here) || '/index.html')); return NEVER; }
        return u;
      }, function () { return u; /* offline / rules hiccup: don't lock people out */ });
    }, function () { return null; });
  }

  /* Admin = verified email AND (admins/{uid} exists OR the transition email).
     The Firestore rules enforce the same thing server-side; this is only the UI gate. */
  function isAdmin(u) {
    u = u || user;
    if (!u || !u.emailVerified) return Promise.resolve(false);
    var byEmail = (u.email || '').toLowerCase() === FALLBACK_ADMIN_EMAIL; /* TODO(transition) */
    if (!db) return Promise.resolve(byEmail);
    return db.collection('admins').doc(u.uid).get().then(function (d) { return d.exists || byEmail; }, function () { return byEmail; });
  }

  function signOut(to) {
    writeHint(null);
    try { sessionStorage.removeItem('rm_pv'); } catch (e) {}
    var done = function () { location.href = to || '/index.html'; };
    return ensure().then(function () { return auth.signOut(); }).then(done, done);
  }

  /* first paint: trust the hint until Firebase answers; never leave "pending" forever */
  if (!root.classList.contains('rm-in') && !root.classList.contains('rm-out') && !root.classList.contains('rm-pending')) {
    var h = lsGet('rm_auth'); setState(h === '1' ? 'in' : h === '0' ? 'out' : 'pending');
  }
  setTimeout(function () { if (root.classList.contains('rm-pending')) setState('out'); }, 4000);

  window.RM = {
    config: CFG, site: SITE, adminEmail: FALLBACK_ADMIN_EMAIL,
    ensure: ensure, init: init, onUser: onUser, whenKnown: whenKnown,
    get user() { return user; },
    auth: function () { init(); return auth; },
    db: function () { init(); return db; },
    requireLogin: requireLogin, isAdmin: isAdmin, signOut: signOut,
    getProfile: getProfile, profileComplete: profileComplete, providerOf: providerOf, needsEmailVerify: needsEmailVerify,
    safeNext: safeNext, nextFromUrl: nextFromUrl, authUrl: authUrl, herePath: herePath,
    hint: hint, setHintProfile: setHintProfile, writeHint: writeHint, esc: esc, loadScript: loadScript
  };
  init();
})();
