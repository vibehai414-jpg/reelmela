/* ReelMela — the one sign-in / create-account page (auth.html). v20261203b
   Uses window.RM (assets/js/account.js) for Firebase. Rules of this page:
   - Google is the main path; email & password and mobile OTP sit behind buttons.
   - Nothing is prefilled. No auto-redirect: if a session already exists we say
     "Signed in as X · Continue · Use a different account" and wait for a tap.
   - ?next= (same-site path) is honoured after every successful sign-in.
   - New / incomplete accounts go to welcome.html (name, role, 18+, DPDP) first.
   - ?next=/admin.html → Google only (admin never uses a password form). */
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
  function withNext(u) { return NEXT ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'next=' + encodeURIComponent(NEXT) : u; }

  var FRIENDLY = {
    'auth/wrong-password': 'That email and password don\u2019t match. Try again, or tap \u201cForgot password?\u201d',
    'auth/invalid-credential': 'That email and password don\u2019t match. Try again, or tap \u201cForgot password?\u201d',
    'auth/invalid-login-credentials': 'That email and password don\u2019t match. Try again, or tap \u201cForgot password?\u201d',
    'auth/user-not-found': 'No ReelMela account uses this email yet. <button type="button" class="link-btn" data-mode="signup">Create an account</button>',
    'auth/email-already-in-use': 'This email already has a ReelMela account. <button type="button" class="link-btn" data-mode="signin">Sign in instead</button>',
    'auth/account-exists-with-different-credential': 'This email is already registered with another sign-in method. Try \u201cContinue with Google\u201d or email & password.',
    'auth/credential-already-in-use': 'That sign-in is already linked to another ReelMela account.',
    'auth/weak-password': 'Please choose a stronger password \u2014 at least 8 characters.',
    'auth/invalid-email': 'That email address doesn\u2019t look right. Please check it.',
    'auth/missing-email': 'Please enter your email.',
    'auth/missing-password': 'Please enter your password.',
    'auth/too-many-requests': 'Too many attempts from this device. Please wait a few minutes and try again.',
    'auth/invalid-phone-number': 'That mobile number doesn\u2019t look right. Enter a 10-digit number.',
    'auth/missing-phone-number': 'That mobile number doesn\u2019t look right. Enter a 10-digit number.',
    'auth/invalid-verification-code': 'That code isn\u2019t right. Check the SMS and enter the 6 digits again.',
    'auth/missing-verification-code': 'Enter the 6-digit code from the SMS.',
    'auth/code-expired': 'That code has expired. Tap \u201cResend code\u201d for a new one.',
    'auth/quota-exceeded': 'We\u2019ve hit today\u2019s SMS limit. Please use Google or email for now.',
    'auth/billing-not-enabled': 'Mobile number sign-in isn\u2019t available yet. Please use Google or email for now.',
    'auth/captcha-check-failed': 'The security check didn\u2019t go through. Refresh the page and try again.',
    'auth/invalid-app-credential': 'The security check didn\u2019t go through. Refresh the page and try again.',
    'auth/network-request-failed': 'No connection. Please check your internet and try again.',
    'auth/popup-closed-by-user': 'The Google window was closed. Tap \u201cContinue with Google\u201d to try again.',
    'auth/cancelled-popup-request': 'The Google window was closed. Tap \u201cContinue with Google\u201d to try again.',
    'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, or we\u2019ll open Google in this tab.',
    'auth/user-disabled': 'This account has been switched off. Write to vibehai414@gmail.com for help.',
    'auth/unauthorized-domain': 'Sign-in isn\u2019t enabled for this web address yet. Please open reelmela.overc.in.',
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
  msgBox && msgBox.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mode]');
    if (b) setMode(b.getAttribute('data-mode'), true);
  });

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
  function fieldErr(id, text) {
    var input = $(id), line = $(id + 'Err');
    if (input) input.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (line) line.textContent = text || '';
    return !text;
  }
  function clearErrs() {
    document.querySelectorAll('.err-line').forEach(function (l) { l.textContent = ''; });
    document.querySelectorAll('[aria-invalid=true]').forEach(function (i) { i.setAttribute('aria-invalid', 'false'); });
  }
  var STEPS = ['stepStart', 'stepSignedIn', 'stepOtp', 'stepVerify', 'stepReset'];
  function show(id) {
    STEPS.forEach(function (s) { var el = $(s); if (el) el.hidden = (s !== id); });
    var tabs = $('modeTabs'); if (tabs) tabs.hidden = (id !== 'stepStart') || ADMIN_FLOW;
    if (id !== 'stepVerify') stopVerifyPoll();
    setHead(id);
  }
  /* Page heading + tab title follow the step, so a signed-in or verify screen
     never reads "Welcome back / Sign in". */
  var STEP_HEAD = {
    stepSignedIn: { title: 'You\u2019re signed in', doc: 'You\u2019re signed in' },
    stepVerify: { title: 'Almost there!', doc: 'Verify your email' },
    stepOtp: { title: 'Enter the code', doc: 'Enter the code' },
    stepReset: { title: 'Reset your password', doc: 'Reset your password' }
  };
  function setHead(id) {
    var t = $('acctTitle'), sub = $('acctSub'), h = STEP_HEAD[id];
    if (!t || !sub) return;
    if (h && !ADMIN_FLOW) {
      t.textContent = h.title; sub.hidden = true;
      document.title = h.doc + ' \u2014 ReelMela';
    } else {
      t.innerHTML = ADMIN_FLOW ? 'Admin sign in' : TEXT[mode].title;
      sub.textContent = ADMIN_FLOW ? 'Use the Google account that runs ReelMela.' : TEXT[mode].sub;
      sub.hidden = false;
      document.title = (ADMIN_FLOW ? 'Admin sign in' : TEXT[mode].doc) + ' \u2014 ReelMela';
    }
  }
  /* An email with a soft break before "@" so long addresses wrap cleanly. */
  function emailHtml(v) { v = String(v || ''); var i = v.lastIndexOf('@'); return i > 0 ? esc(v.slice(0, i)) + '<wbr>' + esc(v.slice(i)) : esc(v); }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function focusFirst(el) { if (el) try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }

  /* ---------- sign-in / create-account toggle ---------- */
  var TEXT = {
    signin: { title: 'Welcome back to Reel<i>Mela</i>', doc: 'Sign in', sub: 'Sign in to upload clips and track your earnings.', google: 'Continue with Google', email: 'Email &amp; password' },
    signup: { title: 'Join Reel<i>Mela</i>', doc: 'Create account', sub: 'Create your free account \u2014 it takes 30 seconds.', google: 'Sign up with Google', email: 'Sign up with email' }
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
    $('emailPickLbl').innerHTML = TEXT[mode].email;
    /* if a form is open, swap to the matching one */
    if (!$('methodForms').hidden && current === 'email') pick('email', true);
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

  /* ---------- method chooser ---------- */
  var current = '';
  function pick(m, noFocus) {
    current = m;
    var formId = m === 'phone' ? 'phoneForm' : (mode === 'signup' ? 'signupForm' : 'signinForm');
    ['signinForm', 'signupForm', 'phoneForm'].forEach(function (id) {
      var f = $(id), on = id === formId;
      f.hidden = !on;
      f.querySelectorAll('input,select').forEach(function (i) { i.disabled = !on; });
    });
    $('methodPick').hidden = true; $('methodForms').hidden = false;
    clearErrs(); hush();
    if (mode === 'signup') track('signup_start', { method: m });
    if (!noFocus) focusFirst($(formId).querySelector('input:not([disabled])'));
  }
  function unpick() {
    current = ''; clearErrs(); hush();
    $('methodForms').hidden = true; $('methodPick').hidden = false;
    focusFirst($('googleBtn'));
  }
  document.querySelectorAll('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-pick')); }); });
  $('backToPick').addEventListener('click', unpick);

  /* password show/hide */
  document.querySelectorAll('.pw-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = $(b.getAttribute('aria-controls')), showing = i.type === 'text';
      i.type = showing ? 'password' : 'text';
      b.textContent = showing ? 'Show' : 'Hide';
      b.setAttribute('aria-pressed', showing ? 'false' : 'true');
      b.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  /* ---------- after any successful sign-in ---------- */
  function dest() { return NEXT || '/index.html'; }
  function go(url, delay) { setTimeout(function () { location.href = url; }, delay == null ? 500 : delay); }
  function ensureProfileDoc(user, extra) {
    if (!db) return Promise.resolve(null);
    var ref = db.collection('profiles').doc(user.uid);
    return ref.get().then(function (d) {
      var ex = d.exists ? (d.data() || {}) : null;
      var out = { uid: user.uid, updatedAt: TS(), lastLoginAt: TS(), authProvider: RM.providerOf(user) };
      if (!ex) out.createdAt = TS();
      if (user.email && !(ex && ex.email)) out.email = user.email;
      if (user.phoneNumber && !(ex && ex.phone)) out.phone = user.phoneNumber;
      var nm = (extra && extra.name) || user.displayName;
      if (nm && !(ex && ex.name)) out.name = nm;
      if (user.email) out.emailVerified = !!user.emailVerified;
      return ref.set(out, { merge: true }).then(function () { return { existed: !!ex, profile: Object.assign({}, ex || {}, extra || {}) }; });
    });
  }
  function finish(user, isNew, method, btn) {
    flow = true;
    if (RM.needsEmailVerify(user)) { showVerify(user); say('info', 'Please verify your email to finish. Tap \u201cResend email\u201d if you can\u2019t find it.'); return; }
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
    $('signedName').textContent = u.displayName || who || 'Your account';
    $('signedWho').innerHTML = u.displayName && who ? emailHtml(who) : '';
    $('signedWho').hidden = !(u.displayName && who);
    var av = $('signedAv');
    if (av) av.innerHTML = u.photoURL && /^https:\/\//.test(u.photoURL) ? '<img src="' + esc(u.photoURL) + '" alt="">' : esc((u.displayName || u.email || 'R').charAt(0).toUpperCase());
    show('stepSignedIn'); hush();
    if (Q.get('verified') === '1') say('ok', 'Email verified! Tap Continue to finish setting up.');
  }
  $('continueBtn').addEventListener('click', function () {
    var u = auth.currentUser; if (!u) { show('stepStart'); return; }
    if (this.disabled) return;
    busy(this, true, 'Opening\u2026'); finish(u, false, 'session', this);
  });
  $('switchAcct').addEventListener('click', function () {
    var b = this; busy(b, true, 'Signing out\u2026');
    RM.writeHint(null);
    auth.signOut().then(function () { busy(b, false); flow = false; show('stepStart'); unpick(); say('info', 'Signed out. Choose how to sign in.'); });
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

  /* ---------- email: sign in ---------- */
  $('signinForm').addEventListener('submit', function (e) {
    e.preventDefault(); hush();
    var em = $('siEmail').value.trim(), pw = $('siPassword').value, btn = $('siBtn');
    var a = fieldErr('siEmail', validEmail(em) ? '' : 'Please enter a valid email address.');
    var b = fieldErr('siPassword', pw ? '' : 'Please enter your password.');
    if (!a) { $('siEmail').focus(); return; }
    if (!b) { $('siPassword').focus(); return; }
    flow = true; busy(btn, true, 'Signing in\u2026');
    auth.signInWithEmailAndPassword(em, pw).then(function (cred) { finish(cred.user, false, 'password'); })
      .catch(function (err) { flow = false; busy(btn, false); fail(err, 'password'); });
  });

  /* ---------- email: create account ---------- */
  function verifySettings() { return { url: RM.site + withNext('/auth.html?verified=1') }; }
  $('signupForm').addEventListener('submit', function (e) {
    e.preventDefault(); hush();
    var name = $('suName').value.trim(), em = $('suEmail').value.trim(), pw = $('suPassword').value, btn = $('suBtn');
    var ok = fieldErr('suName', name.length >= 2 ? '' : 'Please enter your name.');
    ok = fieldErr('suEmail', validEmail(em) ? '' : 'Please enter a valid email address.') && ok;
    ok = fieldErr('suPassword', pw.length >= 8 ? '' : 'Use at least 8 characters.') && ok;
    if ($('ageCheck') && !$('ageCheck').checked) { say('err', 'Please confirm you are 18 years or older to create an account.'); $('ageCheck').focus(); return; }
    if (!ok) { focusFirst(document.querySelector('#signupForm [aria-invalid=true]')); return; }
    if (btn.disabled) return; /* no double taps */
    flow = true; busy(btn, true, 'Creating your account\u2026');
    track('signup_start', { method: 'password', step: 'submit' });
    var created = null;
    auth.createUserWithEmailAndPassword(em, pw).then(function (cred) {
      var user = created = cred.user;
      busy(btn, true, 'Saving your name\u2026');
      /* displayName first (the avatar and the verification email use it), then the
         email and the profile doc in parallel — the verify screen waits only for the email. */
      return user.updateProfile({ displayName: name }).catch(function () {}).then(function () {
        busy(btn, true, 'Sending verification email\u2026');
        ensureProfileDoc(user, { name: name }).catch(function () {});
        return user.sendEmailVerification(verifySettings()).then(function () { return null; }, function (e) { return e; });
      }).then(function (sendErr) {
        track('signup_complete', { method: 'password' });
        busy(btn, false); showVerify(user);
        if (sendErr) say('err', 'Your account is ready, but the verification email didn\u2019t send. Tap \u201cResend email\u201d.');
        else say('ok', 'Account created! We sent a verification link to your email.');
      });
    }).catch(function (err) { flow = false; busy(btn, false); if (created) { showVerify(created); } fail(err, 'password'); });
  });

  /* ---------- email verification ---------- */
  var verifyCooldown = null, verifyPoll = null, verifyPollUntil = 0, verifyChecking = false, verifyDone = false;
  function showVerify(user) {
    $('verifyTo').innerHTML = emailHtml(user.email); show('stepVerify');
    verifyDone = false; startVerifyPoll();
  }
  /* While the "Check your inbox" screen is open, notice the verification by itself
     (every few seconds while the tab is visible, and as soon as the person comes
     back to this tab), so nobody has to find and tap "I've verified". */
  function pollVerifiedOnce() {
    var u = auth.currentUser;
    if (!u || verifyChecking || verifyDone || $('stepVerify').hidden) return;
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    if (Date.now() > verifyPollUntil) { stopVerifyPoll(); return; }
    verifyChecking = true;
    u.reload().then(function () {
      verifyChecking = false;
      var cu = auth.currentUser;
      if (!cu || !cu.emailVerified || verifyDone) return;
      verifyDone = true; stopVerifyPoll();
      busy($('checkVerified'), true, 'Email verified \u2014 opening\u2026');
      return cu.getIdToken(true).then(function () { say('ok', 'Email verified!'); finish(cu, false, 'password'); });
    }, function () { verifyChecking = false; });
  }
  function startVerifyPoll() {
    stopVerifyPoll(); verifyPollUntil = Date.now() + 10 * 60 * 1000;
    verifyPoll = setInterval(pollVerifiedOnce, 5000);
  }
  function stopVerifyPoll() { if (verifyPoll) { clearInterval(verifyPoll); verifyPoll = null; } }
  document.addEventListener('visibilitychange', function () { if (verifyPoll) pollVerifiedOnce(); });
  window.addEventListener('focus', function () { if (verifyPoll) pollVerifiedOnce(); });
  $('resendVerify').addEventListener('click', function () {
    var u = auth.currentUser, b = this; if (!u) return;
    b.disabled = true;
    u.sendEmailVerification(verifySettings()).then(function () {
      say('ok', 'Sent again. Check your inbox (and the Spam / Promotions tab).');
    }).catch(function (err) { fail(err, 'verify'); }).then(function () {
      var left = 30; clearInterval(verifyCooldown);
      b.textContent = 'Resend email in ' + left + 's';
      verifyCooldown = setInterval(function () {
        left--; if (left <= 0) { clearInterval(verifyCooldown); b.disabled = false; b.textContent = 'Resend email'; }
        else b.textContent = 'Resend email in ' + left + 's';
      }, 1000);
    });
  });
  $('checkVerified').addEventListener('click', function () {
    var u = auth.currentUser, b = this; if (!u) { say('err', 'Your session ended. Please sign in again.'); show('stepStart'); return; }
    if (b.disabled || verifyDone) return;
    busy(b, true, 'Checking\u2026'); hush();
    u.reload().then(function () {
      var cu = auth.currentUser;
      if (!cu.emailVerified) { busy(b, false); say('info', 'Not verified yet. Open the email from ReelMela and tap the link, then tap this button again.'); return; }
      verifyDone = true; stopVerifyPoll();
      return cu.getIdToken(true).then(function () { say('ok', 'Email verified!'); finish(cu, false, 'password', b); });
    }).catch(function (err) { busy(b, false); fail(err, 'verify'); });
  });
  $('otherEmail').addEventListener('click', function () {
    RM.writeHint(null);
    auth.signOut().then(function () { flow = false; show('stepStart'); pick('email'); });
  });

  /* ---------- forgot password ---------- */
  $('forgotBtn').addEventListener('click', function () { hush(); $('resetEmail').value = $('siEmail').value.trim(); show('stepReset'); focusFirst($('resetEmail')); });
  $('backToSignin').addEventListener('click', function () { hush(); show('stepStart'); });
  $('resetForm').addEventListener('submit', function (e) {
    e.preventDefault(); hush();
    var em = $('resetEmail').value.trim();
    if (!fieldErr('resetEmail', validEmail(em) ? '' : 'Please enter a valid email address.')) return;
    var btn = $('resetBtn'); busy(btn, true, 'Sending\u2026');
    auth.sendPasswordResetEmail(em, { url: RM.site + withNext('/auth.html?reset=1') }).then(function () {
      busy(btn, false);
      say('ok', 'If an account uses <b>' + esc(em) + '</b>, a reset link is on its way. Check your inbox and Spam folder.');
    }).catch(function (err) { busy(btn, false); fail(err, 'reset'); });
  });

  /* ---------- mobile OTP ---------- */
  var verifier = null, confirmation = null, pendingPhone = '', timerId = null;
  function cleanPhone() {
    var cc = $('cc').value, raw = ($('phone').value || '').replace(/[^\d]/g, '');
    if (cc === '+91') {
      if (raw.length === 12 && raw.indexOf('91') === 0) raw = raw.slice(2);
      if (raw.length === 11 && raw.charAt(0) === '0') raw = raw.slice(1);
      if (!/^[6-9]\d{9}$/.test(raw)) return null;
    } else if (!/^\d{6,14}$/.test(raw)) return null;
    return cc + raw;
  }
  function freshVerifier() {
    if (verifier) { try { verifier.clear(); } catch (e) {} verifier = null; }
    var old = $('recaptcha-box'), box = document.createElement('div');
    box.id = 'recaptcha-box'; old.parentNode.replaceChild(box, old);
    verifier = new firebase.auth.RecaptchaVerifier('recaptcha-box', { size: 'invisible' });
    return verifier;
  }
  function startTimer() {
    var left = 30, rb = $('resendOtp'); rb.disabled = true; clearInterval(timerId);
    rb.textContent = 'Resend code in ' + left + 's';
    timerId = setInterval(function () {
      left--;
      if (left <= 0) { clearInterval(timerId); rb.disabled = false; rb.textContent = 'Resend code'; }
      else rb.textContent = 'Resend code in ' + left + 's';
    }, 1000);
  }
  function sendOtp(phone, btn) {
    busy(btn, true, 'Sending code\u2026');
    return auth.signInWithPhoneNumber(phone, freshVerifier()).then(function (c) {
      confirmation = c; pendingPhone = phone; busy(btn, false);
      $('otpTo').textContent = phone.slice(0, phone.length - 10) + ' ' + phone.slice(-10, -5) + ' ' + phone.slice(-5);
      show('stepOtp'); hush(); $('otp').value = ''; focusFirst($('otp')); startTimer();
    }).catch(function (err) {
      busy(btn, false); flow = false; fail(err, 'phone');
      try { verifier && verifier.clear(); } catch (e) {} verifier = null;
    });
  }
  $('phoneForm').addEventListener('submit', function (e) {
    e.preventDefault(); hush();
    var phone = cleanPhone();
    if (!fieldErr('phone', phone ? '' : ($('cc').value === '+91' ? 'Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8 or 9).' : 'Enter a valid mobile number.'))) { $('phone').focus(); return; }
    flow = true; sendOtp(phone, $('phoneSubmit'));
  });
  $('otp').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 6); });
  $('otpForm').addEventListener('submit', function (e) {
    e.preventDefault(); hush();
    var code = $('otp').value.trim();
    if (!fieldErr('otp', /^\d{6}$/.test(code) ? '' : 'Enter the 6-digit code from the SMS.')) { $('otp').focus(); return; }
    var btn = $('otpBtn'); busy(btn, true, 'Verifying\u2026');
    confirmation.confirm(code).then(function (r) {
      clearInterval(timerId); finish(r.user, r.additionalUserInfo && r.additionalUserInfo.isNewUser, 'phone');
    }).catch(function (err) { busy(btn, false); fail(err, 'phone'); });
  });
  $('resendOtp').addEventListener('click', function () { hush(); sendOtp(pendingPhone, $('resendOtp')).then(function () { say('ok', 'A new code is on its way.'); }); });
  $('changeNumber').addEventListener('click', function () { clearInterval(timerId); show('stepStart'); pick('phone'); });

  /* ---------- page start ---------- */
  if (ADMIN_FLOW) {
    document.body.classList.add('acct-admin');
    $('altMethods').hidden = true; $('altOr').hidden = true;
    $('adminNote').hidden = false;
  }
  setMode(mode, true);
  if (Q.get('method') === 'email' || Q.get('method') === 'phone') pick(Q.get('method'), true);
  if (Q.get('verified') === '1') say('ok', 'Email verified. Sign in to continue.');
  if (Q.get('reset') === '1') { pick('email', true); say('ok', 'Password changed. Sign in with your new password.'); }
  track('auth_view', { mode: mode });

  RM.onUser(function (u) {
    if (flow) return;
    if (!u) { if (!$('stepSignedIn').hidden) show('stepStart'); return; }
    if (RM.needsEmailVerify(u)) {
      showVerify(u);
      if (Q.get('verify') === '1') say('info', 'Please verify your email to continue.');
      else if (Q.get('verified') === '1') { hush(); pollVerifiedOnce(); } /* back from the link: re-check right away */
      return;
    }
    showSignedIn(u);
  });
})();
