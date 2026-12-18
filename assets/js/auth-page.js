/* ReelMela — the one sign-in / create-account page (auth.html). v20261218a
   Uses window.RM (assets/js/account.js) for Firebase. Rules of this page:
   - Google sign-in only. Email/password and mobile OTP are not offered here
     (the Firebase email/password provider stays enabled in the backend for
     internal use; it is simply not a sign-in path on this page).
   - Nothing is prefilled. No auto-redirect: if a session already exists we say
     "Signed in as X · Continue · Use a different account" and wait for a tap.
   - ?next= (same-site path) is honoured after every successful sign-in.
   - New / incomplete accounts go to welcome.html (name, role, 18+, DPDP) first.
   - ?next=/admin.html → Google only, admin checked after sign-in. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.RM;
  var track = window.track || function () {};
  var esc = RM ? RM.esc : function (s) { return String(s); };
  var Q = new URLSearchParams(location.search);
  var NEXT = RM ? RM.nextFromUrl() : '';
  var ADMIN_FLOW = /^\/admin(\.html)?([?#]|$)/.test(NEXT);
  var mode = Q.get('mode') === 'signup' && !ADMIN_FLOW ? 'signup' : 'signin';
  var flow = false; /* true once the person starts a sign-in on this page */

  /* ---------- messages ---------- */
  var msgBox = $('acctMsg');
  function say(type, html) { if (!msgBox) return; msgBox.className = 'msg msg-' + type; msgBox.innerHTML = html; msgBox.hidden = false; }
  function hush() { if (msgBox) { msgBox.hidden = true; msgBox.innerHTML = ''; } }

  var FRIENDLY = {
    'auth/account-exists-with-different-credential': 'This email is already registered with another sign-in method. Please use \u201cContinue with Google\u201d.',
    'auth/credential-already-in-use': 'That sign-in is already linked to another ReelMela account.',
    'auth/too-many-requests': 'Too many attempts from this device. Please wait a few minutes and try again.',
    'auth/network-request-failed': 'No connection. Please check your internet and try again.',
    'auth/popup-closed-by-user': 'The Google window was closed. Tap \u201cContinue with Google\u201d to try again.',
    'auth/cancelled-popup-request': 'The Google window was closed. Tap \u201cContinue with Google\u201d to try again.',
    'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, or we\u2019ll open Google in this tab.',
    'auth/user-disabled': 'This account has been switched off. Write to support@reelmela.in for help.',
    'auth/unauthorized-domain': 'Sign-in isn\u2019t enabled for this web address yet. Please open reelmela.in.',
    'auth/operation-not-allowed': 'This sign-in method isn\u2019t switched on yet. Please use \u201cContinue with Google\u201d for now.',
    'auth/requires-recent-login': 'For your safety, please sign in again and retry.',
    'auth/web-storage-unsupported': 'Your browser is blocking storage (private mode?). Allow cookies for this site and try again.',
    'auth/internal-error': 'Something went wrong on our side. Please try again.'
  };
  function friendly(err) {
    var code = (err && err.code) || '';
    return FRIENDLY[code] || ('Something went wrong' + (code ? ' (' + esc(code.replace('auth/', '')) + ')' : '') + '. Please try again.');
  }
  function fail(err, method) {
    var code = (err && err.code) || 'unknown';
    track('login_error', { code: code.replace('auth/', ''), method: method || '' });
    say('err', friendly(err));
  }

  if (!RM || !RM.init()) {
    say('err', 'Sign-in could not load. Please check your connection and refresh the page.');
    track('login_error', { code: 'sdk-load' });
    return;
  }
  var auth = RM.auth();
  var db = RM.db();
  var TS = function () { return firebase.firestore.FieldValue.serverTimestamp(); };

  /* ---------- helpers ---------- */
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) {
      if (!btn.hasAttribute('data-html')) btn.setAttribute('data-html', btn.innerHTML);
      btn.disabled = true; btn.setAttribute('aria-busy', 'true');
      btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + esc(label || 'Please wait\u2026');
    } else {
      btn.disabled = false; btn.removeAttribute('aria-busy');
      if (btn.hasAttribute('data-html')) { btn.innerHTML = btn.getAttribute('data-html'); btn.removeAttribute('data-html'); }
    }
  }
  var STEPS = ['stepStart', 'stepSignedIn'];
  function show(id) {
    STEPS.forEach(function (s) { var el = $(s); if (el) el.hidden = (s !== id); });
    var tabs = $('modeTabs'); if (tabs) tabs.hidden = (id !== 'stepStart') || ADMIN_FLOW;
    setHead(id);
  }
  /* Page heading + tab title follow the step, so a signed-in screen
     never reads "Welcome back / Sign in". */
  function setHead(id) {
    var t = $('acctTitle'), sub = $('acctSub');
    if (!t || !sub) return;
    if (id === 'stepSignedIn' && !ADMIN_FLOW) {
      t.textContent = 'You\u2019re signed in'; sub.hidden = true;
      document.title = 'You\u2019re signed in \u2014 ReelMela';
    } else {
      t.innerHTML = ADMIN_FLOW ? 'Admin sign in' : TEXT[mode].title;
      sub.textContent = ADMIN_FLOW ? 'Use the Google account that runs ReelMela.' : TEXT[mode].sub;
      sub.hidden = false;
      document.title = (ADMIN_FLOW ? 'Admin sign in' : TEXT[mode].doc) + ' \u2014 ReelMela';
    }
  }
  /* An email with a soft break before "@" so long addresses wrap cleanly. */
  function emailHtml(v) { v = String(v || ''); var i = v.lastIndexOf('@'); return i > 0 ? esc(v.slice(0, i)) + '<wbr>' + esc(v.slice(i)) : esc(v); }

  /* ---------- sign-in / create-account toggle ---------- */
  var TEXT = {
    signin: { title: 'Welcome back to Reel<i>Mela</i>', doc: 'Sign in', sub: 'Sign in to upload clips and track your earnings.', google: 'Continue with Google' },
    signup: { title: 'Join Reel<i>Mela</i>', doc: 'Create account', sub: 'Create your free account \u2014 it takes 30 seconds.', google: 'Sign up with Google' }
  };
  function setMode(m, keepMsg) {
    mode = m === 'signup' && !ADMIN_FLOW ? 'signup' : 'signin';
    document.querySelectorAll('#modeTabs [role=tab]').forEach(function (t) {
      var on = t.getAttribute('data-tab') === mode;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    if (!$('stepStart').hidden) setHead('stepStart');
    $('googleLbl').textContent = TEXT[mode].google;
    if ($('ageGate')) $('ageGate').style.display = mode === 'signup' ? 'flex' : 'none';
    try { var u = new URL(location.href); if (mode === 'signup') u.searchParams.set('mode', 'signup'); else u.searchParams.delete('mode'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
    if (!keepMsg) hush();
    if (mode === 'signup') track('signup_start', { step: 'tab' });
  }
  document.querySelectorAll('#modeTabs [role=tab]').forEach(function (t, i, all) {
    t.addEventListener('click', function () { setMode(t.getAttribute('data-tab')); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var n = all[(i + 1) % all.length]; n.focus(); n.click();
    });
  });

  /* ---------- after any successful sign-in ---------- */
  function dest() { return NEXT || '/index.html'; }
  function go(url, delay) { setTimeout(function () { location.href = url; }, delay == null ? 500 : delay); }
  function ensureProfileDoc(user) {
    if (!db) return Promise.resolve(null);
    var ref = db.collection('profiles').doc(user.uid);
    return ref.get().then(function (d) {
      var ex = d.exists ? (d.data() || {}) : null;
      var out = { uid: user.uid, updatedAt: TS(), lastLoginAt: TS(), authProvider: RM.providerOf(user) };
      if (!ex) out.createdAt = TS();
      if (user.email && !(ex && ex.email)) out.email = user.email;
      if (user.phoneNumber && !(ex && ex.phone)) out.phone = user.phoneNumber;
      if (user.displayName && !(ex && ex.name)) out.name = user.displayName;
      if (user.email) out.emailVerified = !!user.emailVerified;
      return ref.set(out, { merge: true }).then(function () { return { existed: !!ex, profile: ex || {} }; });
    });
  }
  function finish(user, isNew, method, btn) {
    flow = true;
    if (RM.needsEmailVerify(user)) {
      /* Legacy email/password session: that path is closed on this page. */
      flow = false;
      say('info', 'Please sign in with Google to continue.');
      show('stepStart');
      return;
    }
    var first = String(user.displayName || '').split(' ')[0];
    if (ADMIN_FLOW) {
      track('login_success', { method: method || RM.providerOf(user), admin: true });
      say('ok', 'Signed in. Opening the admin dashboard\u2026'); go(dest(), 300); return;
    }
    if (btn) busy(btn, true, 'Checking your profile\u2026');
    ensureProfileDoc(user).then(function (r) {
      if (btn) busy(btn, true, 'Opening\u2026');
      var fresh = isNew || !r || !r.existed;
      track(fresh ? 'signup_complete' : 'login_success', { method: method || RM.providerOf(user) });
      if (!RM.profileComplete(r && r.profile)) {
        say('ok', (fresh ? 'Account created! ' : 'Signed in! ') + 'One quick step to finish\u2026');
        go('/welcome.html?next=' + encodeURIComponent(dest()), 150);
      } else {
        RM.setHintProfile(r.profile);
        say('ok', 'Welcome back' + (r.profile.name ? ', ' + esc(String(r.profile.name).split(' ')[0]) : first ? ', ' + esc(first) : '') + '! Taking you in\u2026');
        go(dest(), 150);
      }
    }).catch(function () {
      track(isNew ? 'signup_complete' : 'login_success', { method: method || RM.providerOf(user) });
      say('ok', 'Signed in! Taking you in\u2026'); go(isNew ? '/welcome.html?next=' + encodeURIComponent(dest()) : dest());
    });
  }

  /* ---------- already signed in: say so, never auto-continue ---------- */
  function showSignedIn(u) {
    var who = u.email || u.phoneNumber || '';
    var label = u.displayName || who || 'Your account';
    $('signedWho').innerHTML = u.displayName && who ? esc(label) + ' (' + emailHtml(who) + ')' : emailHtml(label);
    var av = $('signedAv');
    if (av) av.innerHTML = u.photoURL && /^https:\/\//.test(u.photoURL) ? '<img src="' + esc(u.photoURL) + '" alt="">' : esc((u.displayName || u.email || 'R').charAt(0).toUpperCase());
    show('stepSignedIn'); hush();
  }
  $('continueBtn').addEventListener('click', function () {
    var u = auth.currentUser; if (!u) { show('stepStart'); return; }
    if (this.disabled) return;
    busy(this, true, 'Opening\u2026'); finish(u, false, 'session', this);
  });
  $('switchAcct').addEventListener('click', function () {
    var b = this; busy(b, true, 'Signing out\u2026');
    RM.writeHint(null);
    auth.signOut().then(function () { busy(b, false); flow = false; show('stepStart'); say('info', 'Signed out. Continue with Google to sign in.'); });
  });

  /* ---------- Google ---------- */
  function google() {
    hush();
    if (mode === 'signup' && $('ageCheck') && !$('ageCheck').checked) { say('err', 'Please confirm you are 18 years or older to create an account.'); $('ageCheck').focus(); return; }
    flow = true;
    var gb = $('googleBtn'); busy(gb, true, 'Opening Google\u2026');
    if (mode === 'signup') track('signup_start', { method: 'google' });
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' }); /* always let people pick — no silent reuse of the last Google account */
    auth.signInWithPopup(provider).then(function (r) {
      busy(gb, false);
      finish(r.user, r.additionalUserInfo && r.additionalUserInfo.isNewUser, 'google');
    }).catch(function (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        try { sessionStorage.setItem('rm_redirect', '1'); } catch (e) {}
        auth.signInWithRedirect(provider); return;
      }
      flow = false; busy(gb, false); fail(err, 'google');
    });
  }
  $('googleBtn').addEventListener('click', google);
  /* Only look at a redirect result when THIS page started a redirect. */
  var startedRedirect = false;
  try { startedRedirect = sessionStorage.getItem('rm_redirect') === '1'; sessionStorage.removeItem('rm_redirect'); } catch (e) {}
  if (startedRedirect) {
    flow = true; say('info', '<span class="spin" aria-hidden="true"></span> Finishing Google sign-in\u2026');
    auth.getRedirectResult().then(function (r) {
      if (r && r.user) finish(r.user, r.additionalUserInfo && r.additionalUserInfo.isNewUser, 'google');
      else { flow = false; hush(); }
    }).catch(function (err) { flow = false; fail(err, 'google'); });
  }

  /* ---------- page start ---------- */
  if (ADMIN_FLOW) {
    document.body.classList.add('acct-admin');
    var note = $('adminNote'); if (note) note.hidden = false;
  }
  setMode(mode, true);
  track('auth_view', { mode: mode });

  RM.onUser(function (u) {
    if (flow) return;
    if (!u) { if (!$('stepSignedIn').hidden) show('stepStart'); return; }
    if (RM.needsEmailVerify(u)) {
      show('stepStart');
      say('info', 'Please sign in with Google to continue.');
      return;
    }
    showSignedIn(u);
  });
})();
