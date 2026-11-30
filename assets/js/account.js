/* ReelMela — accounts: sign up (signup.html) and sign in (auth.html).
   Firebase compat SDK 10.12.2. Profiles live in Firestore 'profiles/{uid}'.
   Methods: Google, email + password (verified by email link), phone + SMS OTP. */
(function () {
  var PAGE = document.body.getAttribute('data-acct'); // 'signup' | 'signin'
  var SITE = 'https://reelmela.overc.in';
  var ROLE_KEY = 'reelmelaRole';
  var CONSENT_VERSION = 'terms-privacy-2026-11';
  var $ = function (id) { return document.getElementById(id); };

  /* Where to go after signing in: ?next=<same-site page> if given, else the signed-in home.
     Only plain same-site .html paths are accepted (no other hosts, no auth/signup/admin loops). */
  function safeNext() {
    var n = '';
    try { n = new URLSearchParams(location.search).get('next') || ''; } catch (e) {}
    n = n.replace(/^\/+/, '');
    if (!/^[A-Za-z0-9][A-Za-z0-9._\-\/]*\.html(?:[?#][^\s]*)?$/.test(n)) return '';
    if (/(^|\/)(auth|signup|admin)\.html/i.test(n) || n.indexOf('//') >= 0 || n.indexOf('..') >= 0) return '';
    return n;
  }
  var NEXT = safeNext();
  var HOME = NEXT || 'index.html';
  function withNext(u) { return NEXT ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'next=' + encodeURIComponent(NEXT) : u; }
  document.querySelectorAll('.acct-alt a, .msg a').forEach(function (a) {
    var h = a.getAttribute('href');
    if (h === 'auth.html' || h === 'signup.html') a.setAttribute('href', withNext(h));
  });

  var firebaseConfig = {
    apiKey: "AIzaSyAD6aFTJWoOxHu7qV_IOOcEw4fK_YH0B0M",
    authDomain: "reelmela-82217.firebaseapp.com",
    projectId: "reelmela-82217",
    storageBucket: "reelmela-82217.firebasestorage.app",
    messagingSenderId: "155518655931",
    appId: "1:155518655931:web:ca918d139a2c17799c389e"
  };

  /* ---------- messages ---------- */
  var msgBox = $('acctMsg');
  function say(type, html) {
    if (!msgBox) return;
    msgBox.className = 'msg msg-' + type;
    msgBox.innerHTML = html;
    msgBox.hidden = false;
  }
  function hush() { if (msgBox) { msgBox.hidden = true; msgBox.innerHTML = ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function friendly(err, method) {
    var code = (err && err.code) || '';
    var em = ($('email') && $('email').value.trim()) || '';
    switch (code) {
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
      case 'auth/invalid-login-credentials':
        return 'That email and password don\u2019t match. Try again, or tap \u201cForgot password?\u201d';
      case 'auth/user-not-found':
        return 'No ReelMela account uses this email yet. <a href="' + withNext('signup.html') + '">Create an account</a>';
      case 'auth/email-already-in-use':
        return 'This email already has a ReelMela account. <a href="' + withNext('auth.html' + (em ? '?email=' + encodeURIComponent(em) : '')) + '">Sign in instead</a>';
      case 'auth/weak-password': return 'Please choose a stronger password \u2014 at least 8 characters.';
      case 'auth/invalid-email': return 'That email address doesn\u2019t look right. Please check it.';
      case 'auth/missing-password': return 'Please enter your password.';
      case 'auth/too-many-requests': return 'Too many attempts from this device. Please wait a few minutes and try again.';
      case 'auth/invalid-phone-number':
      case 'auth/missing-phone-number': return 'That mobile number doesn\u2019t look right. Enter a 10-digit number.';
      case 'auth/invalid-verification-code':
      case 'auth/missing-verification-code': return 'That code isn\u2019t right. Check the SMS and enter the 6 digits again.';
      case 'auth/code-expired': return 'That code has expired. Tap \u201cResend code\u201d for a new one.';
      case 'auth/quota-exceeded': return 'We\u2019ve hit today\u2019s SMS limit. Please use Google or email for now.';
      case 'auth/billing-not-enabled': return 'Phone sign-in isn\u2019t available yet. Please use Google or email for now.';
      case 'auth/captcha-check-failed':
      case 'auth/invalid-app-credential': return 'The security check didn\u2019t go through. Refresh the page and try again.';
      case 'auth/network-request-failed': return 'No connection. Please check your internet and try again.';
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request': return 'The Google window was closed. Tap \u201cContinue with Google\u201d to try again.';
      case 'auth/user-disabled': return 'This account has been switched off. Write to vibehai414@gmail.com for help.';
      case 'auth/unauthorized-domain': return 'Sign-in isn\u2019t enabled for this web address yet. Please try again later.';
      case 'auth/operation-not-allowed':
        if (method === 'email') return 'Email ' + (PAGE === 'signup' ? 'sign-up' : 'sign-in') + ' isn\u2019t switched on yet. Please use \u201cContinue with Google\u201d for now.';
        if (method === 'phone') return 'Phone ' + (PAGE === 'signup' ? 'sign-up' : 'sign-in') + ' isn\u2019t switched on yet. Please use \u201cContinue with Google\u201d for now.';
        return 'This sign-in method isn\u2019t switched on yet. Please use \u201cContinue with Google\u201d for now.';
      default:
        return 'Something went wrong' + (code ? ' (' + esc(code.replace('auth/', '')) + ')' : '') + '. Please try again.';
    }
  }

  /* ---------- firebase ---------- */
  var auth = null, db = null;
  try {
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    auth.useDeviceLanguage();
    db = firebase.firestore();
  } catch (e) {
    say('err', 'Sign-in could not load. Please check your connection and refresh the page.');
    return;
  }
  var TS = function () { return firebase.firestore.FieldValue.serverTimestamp(); };

  function providerOf(user) {
    var p = (user.providerData && user.providerData[0] && user.providerData[0].providerId) || '';
    if (p === 'google.com') return 'google';
    if (p === 'phone') return 'phone';
    if (p === 'password') return 'password';
    return p || 'unknown';
  }

  /* Write/merge profiles/{uid}. Fields that already have a value are never overwritten. */
  function saveProfile(user, extra) {
    extra = extra || {};
    var ref = db.collection('profiles').doc(user.uid);
    var prov = providerOf(user);
    var base = {
      name: extra.name || user.displayName || '',
      email: user.email || '',
      phone: user.phoneNumber || '',
      authProvider: prov,
      city: extra.city || '',
      role: extra.role || '',
      instagramId: extra.instagramId || ''
    };
    return ref.get().then(function (d) {
      var ex = d.exists ? (d.data() || {}) : null;
      var out = { uid: user.uid, updatedAt: TS() };
      Object.keys(base).forEach(function (k) {
        if (base[k] && !(ex && ex[k])) out[k] = base[k];
      });
      if (prov === 'password' || user.email) out.emailVerified = !!user.emailVerified;
      if (prov === 'phone') out.phoneVerified = true;
      if (extra.consent && !(ex && ex.consentAt)) {
        out.consentAt = TS(); out.consentVersion = CONSENT_VERSION; out.ageConfirmed16 = true;
      }
      if (!ex) out.createdAt = TS();
      if (extra.role) { try { localStorage.setItem(ROLE_KEY, extra.role); } catch (e) {} }
      return ref.set(out, { merge: true }).then(function () { return { existed: !!ex, profile: ex }; });
    });
  }
  function getProfile(user) {
    return db.collection('profiles').doc(user.uid).get().then(function (d) { return d.exists ? (d.data() || {}) : null; });
  }
  function go(url, delay) { setTimeout(function () { window.location.href = url; }, delay == null ? 900 : delay); }

  /* ---------- small helpers ---------- */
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
  function show(id) { ['stepStart', 'stepSignedIn', 'stepOtp', 'stepVerify', 'stepReset'].forEach(function (s) { var el = $(s); if (el) el.hidden = (s !== id); }); }
  function cleanPhone() {
    var cc = $('cc') ? $('cc').value : '+91';
    var raw = ($('phone').value || '').replace(/[^\d]/g, '');
    if (cc === '+91') {
      if (raw.length === 12 && raw.indexOf('91') === 0) raw = raw.slice(2);
      if (raw.length === 11 && raw.charAt(0) === '0') raw = raw.slice(1);
      if (!/^[6-9]\d{9}$/.test(raw)) return null;
    } else if (!/^\d{6,14}$/.test(raw)) return null;
    return cc + raw;
  }
  function maskPhone(p) { return p.slice(0, p.length - 10) + ' ' + p.slice(-10, -5) + ' ' + p.slice(-5); }
  function cleanInsta(v) {
    v = (v || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@+/, '').replace(/\/.*$/, '').replace(/\s+/g, '');
    return v;
  }

  /* password show/hide */
  document.querySelectorAll('.pw-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = $(b.getAttribute('aria-controls'));
      var showing = i.type === 'text';
      i.type = showing ? 'password' : 'text';
      b.textContent = showing ? 'Show' : 'Hide';
      b.setAttribute('aria-pressed', showing ? 'false' : 'true');
      b.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });
  });

  /* Method chooser: Google is the main path; mobile number and email open their own form. */
  var method = 'email';
  var pickBox = $('methodPick'), formsBox = $('methodForms');
  function setMethod(m) {
    method = m;
    document.querySelectorAll('[data-method]').forEach(function (p) {
      var on = p.getAttribute('data-method') === m;
      p.hidden = !on;
      p.querySelectorAll('input,select').forEach(function (i) { i.disabled = !on; });
    });
    var sb = $('submitBtn');
    if (sb && PAGE === 'signup') sb.textContent = m === 'phone' ? 'Send code' : m === 'finish' ? 'Finish sign-up' : 'Create account';
    hush();
  }
  function pick(m, noFocus) {
    setMethod(m);
    if (pickBox) pickBox.hidden = true;
    if (formsBox) formsBox.hidden = false;
    if ($('backToPick')) $('backToPick').hidden = false;
    if (noFocus) return;
    var first = PAGE === 'signup' ? $('name') : document.querySelector('[data-method="' + m + '"] input:not([disabled])');
    if (first && first.value && m === 'email' && $('password')) first = $('password');
    if (first) try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
  }
  function unpick() {
    hush();
    document.querySelectorAll('.err-line').forEach(function (l) { l.textContent = ''; });
    document.querySelectorAll('[aria-invalid=true]').forEach(function (i) { i.setAttribute('aria-invalid', 'false'); });
    if (formsBox) formsBox.hidden = true;
    if (pickBox) pickBox.hidden = false;
    if ($('googleBtn')) $('googleBtn').focus();
  }
  document.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () { pick(b.getAttribute('data-pick')); });
  });
  if ($('backToPick')) $('backToPick').addEventListener('click', unpick);

  /* Already signed in when the page opens: say so and let them continue or switch,
     instead of silently carrying an existing session (e.g. an admin session) into the public sign-in. */
  function showSignedIn(u) {
    $('signedWho').textContent = u.email || u.phoneNumber || u.displayName || 'your account';
    show('stepSignedIn'); hush();
  }
  if ($('continueBtn')) $('continueBtn').addEventListener('click', function () {
    var u = auth.currentUser; if (!u) { show('stepStart'); return; }
    flow = true; busy(this, true, 'Opening\u2026'); routeSignedIn(u, false);
  });
  if ($('switchAcct')) $('switchAcct').addEventListener('click', function () {
    try { localStorage.setItem('rm_auth', '0'); localStorage.removeItem('rm_name'); localStorage.removeItem('rm_email'); localStorage.removeItem('rm_photo'); } catch (e) {}
    auth.signOut().then(function () { flow = false; show('stepStart'); unpick(); say('info', 'Signed out. Choose how to sign in.'); });
  });

  /* ---------- phone OTP ---------- */
  var verifier = null, confirmation = null, pendingPhone = '', timerId = null;
  function freshVerifier() {
    if (verifier) { try { verifier.clear(); } catch (e) {} verifier = null; }
    var old = $('recaptcha-box'), box = document.createElement('div');
    box.id = 'recaptcha-box'; old.parentNode.replaceChild(box, old);
    verifier = new firebase.auth.RecaptchaVerifier('recaptcha-box', { size: 'invisible' });
    return verifier;
  }
  function startTimer() {
    var left = 30, rb = $('resendOtp');
    rb.disabled = true;
    clearInterval(timerId);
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
      confirmation = c; pendingPhone = phone;
      busy(btn, false);
      $('otpTo').textContent = maskPhone(phone);
      show('stepOtp'); hush();
      $('otp').value = ''; $('otp').focus();
      startTimer();
    }).catch(function (err) {
      busy(btn, false);
      say('err', friendly(err, 'phone'));
      try { verifier && verifier.clear(); } catch (e) {}
      verifier = null;
    });
  }
  if ($('resendOtp')) $('resendOtp').addEventListener('click', function () { hush(); sendOtp(pendingPhone, $('resendOtp')).then(function () { say('ok', 'A new code is on its way.'); }); });
  if ($('changeNumber')) $('changeNumber').addEventListener('click', function () { clearInterval(timerId); show('stepStart'); hush(); $('phone').focus(); });
  if ($('otp')) $('otp').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 6); });

  /* ---------- email verification ---------- */
  var verifyCooldown = null;
  function verifySettings() { return { url: SITE + '/' + withNext('auth.html?verified=1') }; }
  function showVerify(user) {
    $('verifyTo').textContent = user.email || '';
    show('stepVerify');
  }
  if ($('resendVerify')) $('resendVerify').addEventListener('click', function () {
    var u = auth.currentUser, b = this; if (!u) return;
    b.disabled = true;
    u.sendEmailVerification(verifySettings()).then(function () {
      say('ok', 'Sent again. Check your inbox (and the Spam / Promotions tab).');
    }).catch(function (err) { say('err', friendly(err, 'email')); }).then(function () {
      var left = 30; clearInterval(verifyCooldown);
      b.textContent = 'Resend email in ' + left + 's';
      verifyCooldown = setInterval(function () {
        left--; if (left <= 0) { clearInterval(verifyCooldown); b.disabled = false; b.textContent = 'Resend email'; }
        else b.textContent = 'Resend email in ' + left + 's';
      }, 1000);
    });
  });
  if ($('checkVerified')) $('checkVerified').addEventListener('click', function () {
    var u = auth.currentUser, b = this; if (!u) { say('err', 'Your session ended. Please sign in again.'); return; }
    busy(b, true, 'Checking\u2026'); hush();
    u.reload().then(function () {
      var cu = auth.currentUser;
      if (!cu.emailVerified) { busy(b, false); say('info', 'Not verified yet. Open the email from ReelMela and tap the link, then come back and tap this button.'); return; }
      return cu.getIdToken(true).then(function () { return saveProfile(cu, {}); }).then(function (r) {
        say('ok', 'Email verified \u2014 welcome to ReelMela!');
        go(PAGE === 'signup' ? (NEXT || 'welcome.html') : (r && r.existed ? HOME : withNext('signup.html')));
      }).catch(function () { say('ok', 'Email verified!'); go(NEXT || 'welcome.html'); });
    }).catch(function (err) { busy(b, false); say('err', friendly(err, 'email')); });
  });
  if ($('otherEmail')) $('otherEmail').addEventListener('click', function () {
    auth.signOut().then(function () { flow = false; busy($('emailSubmit'), false); show('stepStart'); pick('email'); });
  });

  /* ---------- Google ---------- */
  var flow = false; // true once the user starts a sign-in on this page
  function google() {
    hush(); flow = true;
    var gb = $('googleBtn'); busy(gb, true, 'Opening Google\u2026');
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    auth.signInWithPopup(provider).then(function (r) {
      busy(gb, false);
      afterGoogle(r.user, r.additionalUserInfo && r.additionalUserInfo.isNewUser);
    }).catch(function (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) { auth.signInWithRedirect(provider); return; }
      flow = false; busy(gb, false);
      say('err', friendly(err, 'google'));
    });
  }
  if ($('googleBtn')) $('googleBtn').addEventListener('click', google);
  auth.getRedirectResult().then(function (r) {
    if (r && r.user) { flow = true; afterGoogle(r.user, r.additionalUserInfo && r.additionalUserInfo.isNewUser); }
  }).catch(function (err) { if (err && err.code) say('err', friendly(err, 'google')); });

  /* ================= SIGN UP PAGE ================= */
  function readCommon() {
    var ok = true;
    var name = $('name').value.trim();
    ok = fieldErr('name', name.length < 2 ? 'Please enter your name.' : '') && ok;
    var city = $('city').value;
    ok = fieldErr('city', city ? '' : 'Please pick your city.') && ok;
    var roleEl = document.querySelector('input[name=role]:checked');
    $('roleErr').textContent = roleEl ? '' : 'Please choose Creator or Organiser.';
    ok = !!roleEl && ok;
    var ig = cleanInsta($('insta').value);
    ok = fieldErr('insta', ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig) ? 'Instagram usernames use only letters, numbers, dots and underscores.' : '') && ok;
    $('ageErr').textContent = $('age').checked ? '' : 'You need to be 16 or older to join.';
    ok = $('age').checked && ok;
    $('consentErr').textContent = $('consent').checked ? '' : 'Please agree to the Terms & Privacy Policy.';
    ok = $('consent').checked && ok;
    return ok ? { name: name, city: city, role: roleEl.value, instagramId: ig, consent: true } : null;
  }
  function firstInvalid() {
    var el = document.querySelector('[aria-invalid=true]');
    if (!el) { var line = Array.prototype.find.call(document.querySelectorAll('.err-line'), function (l) { return l.textContent; }); if (line) el = line; }
    if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (el.focus) el.focus(); }
  }
  function enterFinish(user) {
    pick('finish', true);
    if ($('backToPick')) $('backToPick').hidden = true;
    $('finishNote').hidden = false;
    $('finishWho').textContent = user.email || user.phoneNumber || 'your account';
    if (!$('name').value && user.displayName) $('name').value = user.displayName;
    show('stepStart');
  }
  function afterGoogle(user, isNew) {
    if (PAGE === 'signin') return routeSignedIn(user, isNew);
    getProfile(user).then(function (p) {
      if (p && !isNew) { say('ok', 'You already have an account \u2014 welcome back!'); go(HOME, 700); }
      else { enterFinish(user); say('info', 'Signed in with Google. Add a few details to finish.'); }
    }).catch(function () { enterFinish(user); });
  }

  if (PAGE === 'signup') {
    setMethod('email');
    var params = new URLSearchParams(location.search);
    if (params.get('method') === 'phone' || params.get('method') === 'email') pick(params.get('method'), true);

    $('acctForm').addEventListener('submit', function (e) {
      e.preventDefault(); hush();
      var btn = $('submitBtn');
      var common = readCommon();
      if (method === 'email') {
        var em = $('email').value.trim(), pw = $('password').value;
        var a = fieldErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? '' : 'Please enter a valid email address.');
        var b = fieldErr('password', pw.length >= 8 ? '' : 'Use at least 8 characters.');
        if (!common || !a || !b) { firstInvalid(); return; }
        flow = true; busy(btn, true, 'Creating account\u2026');
        auth.createUserWithEmailAndPassword(em, pw).then(function (cred) {
          var user = cred.user;
          return user.updateProfile({ displayName: common.name }).then(function () {
            return saveProfile(user, common).catch(function (err) {
              say('info', 'Account created, but your details didn\u2019t save (' + esc(err && err.code || 'error') + '). You can add them later on your profile.');
            });
          }).then(function () {
            return user.sendEmailVerification(verifySettings());
          }).then(function () {
            busy(btn, false); showVerify(user);
            say('ok', 'Account created! We sent a verification link to your email.');
          });
        }).catch(function (err) { flow = false; busy(btn, false); say('err', friendly(err, 'email')); });
      } else if (method === 'phone') {
        var phone = cleanPhone();
        var c = fieldErr('phone', phone ? '' : ($('cc').value === '+91' ? 'Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8 or 9).' : 'Enter a valid mobile number.'));
        if (!common || !c) { firstInvalid(); return; }
        flow = true;
        sendOtp(phone, btn);
      } else if (method === 'finish') {
        var u = auth.currentUser;
        if (!common) { firstInvalid(); return; }
        if (!u) { say('err', 'Your sign-in ended. Please tap \u201cContinue with Google\u201d again.'); location.reload(); return; }
        busy(btn, true, 'Saving\u2026');
        var p = u.displayName ? Promise.resolve() : u.updateProfile({ displayName: common.name });
        p.then(function () { return saveProfile(u, common); }).then(function () {
          say('ok', 'You\u2019re in \u2014 welcome to ReelMela, ' + esc(common.name) + '!');
          go(NEXT || 'welcome.html');
        }).catch(function (err) {
          busy(btn, false);
          say('info', 'Signed in, but your details didn\u2019t save (' + esc(err && err.code || 'error') + '). Taking you on \u2014 you can add them on your profile.');
          go(NEXT || 'welcome.html', 2600);
        });
      }
    });

    $('otpForm').addEventListener('submit', function (e) {
      e.preventDefault(); hush();
      var code = $('otp').value.trim();
      if (!/^\d{6}$/.test(code)) { fieldErr('otp', 'Enter the 6-digit code from the SMS.'); $('otp').focus(); return; }
      fieldErr('otp', '');
      var btn = $('otpBtn'); busy(btn, true, 'Verifying\u2026');
      confirmation.confirm(code).then(function (r) {
        clearInterval(timerId);
        var isNew = r.additionalUserInfo && r.additionalUserInfo.isNewUser;
        var common = readCommon() || {};
        var p = r.user.displayName || !common.name ? Promise.resolve() : r.user.updateProfile({ displayName: common.name });
        return p.then(function () { return saveProfile(r.user, common); }).then(function (res) {
          if (isNew || !res.existed) { say('ok', 'Number verified \u2014 welcome to ReelMela!'); go(NEXT || 'welcome.html'); }
          else { say('ok', 'This number already had an account \u2014 welcome back!'); go(HOME); }
        }, function (err) {
          say('info', 'Number verified, but your details didn\u2019t save (' + esc(err && err.code || 'error') + '). You can add them on your profile.');
          go(isNew ? (NEXT || 'welcome.html') : HOME, 2600);
        });
      }).catch(function (err) { busy(btn, false); say('err', friendly(err, 'phone')); });
    });

    /* Already signed in when the page opens */
    auth.onAuthStateChanged(function (u) {
      if (!u) return;
      setTimeout(function () {
        if (flow) return;
        if (providerOf(u) === 'password' && !u.emailVerified) { showVerify(u); say('info', 'Your email isn\u2019t verified yet.'); return; }
        getProfile(u).then(function (p) {
          if (p && p.consentAt) showSignedIn(u);
          else { enterFinish(u); if (p) { if (p.city) $('city').value = p.city; if (p.instagramId) $('insta').value = p.instagramId; if (p.role) { var r = document.querySelector('input[name=role][value="' + p.role + '"]'); if (r) r.checked = true; } } }
        }).catch(function () { enterFinish(u); });
      }, 900);
    });
  }

  /* ================= SIGN IN PAGE ================= */
  function routeSignedIn(user, isNew) {
    if (providerOf(user) === 'password' && !user.emailVerified) {
      showVerify(user);
      say('info', 'Please verify your email to finish signing in. Tap \u201cResend email\u201d if you can\u2019t find it.');
      return;
    }
    getProfile(user).then(function (p) {
      if (!p || isNew) { say('ok', 'Signed in! Add a few details to finish your account\u2026'); go(withNext('signup.html')); return; }
      var upd = { updatedAt: TS() };
      if (user.email) upd.emailVerified = !!user.emailVerified;
      if (providerOf(user) === 'phone') upd.phoneVerified = true;
      db.collection('profiles').doc(user.uid).set(upd, { merge: true }).catch(function () {});
      say('ok', 'Welcome back' + (p.name ? ', ' + esc(p.name.split(' ')[0]) : '') + '! Taking you in\u2026');
      go(HOME, 600);
    }).catch(function () { say('ok', 'Signed in! Taking you in\u2026'); go(HOME, 600); });
  }

  if (PAGE === 'signin') {
    setMethod('email');
    var q = new URLSearchParams(location.search);
    /* Only ever prefill the email the person typed themselves (carried in the link from sign-up / reset). */
    var qEmail = (q.get('email') || '').trim();
    if (qEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(qEmail)) { $('email').value = qEmail; pick('email', true); }
    else if (q.get('method') === 'phone' || q.get('method') === 'email') pick(q.get('method'), true);
    if (q.get('verified') === '1') { pick('email', true); say('ok', 'Email verified. Sign in to continue.'); }
    if (q.get('reset') === '1') { pick('email', true); say('ok', 'Password changed. Sign in with your new password.'); }

    $('emailForm').addEventListener('submit', function (e) {
      e.preventDefault(); hush();
      var btn = $('emailSubmit');
      var em = $('email').value.trim(), pw = $('password').value;
      var a = fieldErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? '' : 'Please enter a valid email address.');
      var b = fieldErr('password', pw ? '' : 'Please enter your password.');
      if (!a) { $('email').focus(); return; }
      if (!b) { $('password').focus(); return; }
      flow = true; busy(btn, true, 'Signing in\u2026');
      auth.signInWithEmailAndPassword(em, pw).then(function (cred) {
        routeSignedIn(cred.user, false);
      }).catch(function (err) { flow = false; busy(btn, false); say('err', friendly(err, 'email')); });
    });
    $('phoneForm').addEventListener('submit', function (e) {
      e.preventDefault(); hush();
      var phone = cleanPhone();
      if (!fieldErr('phone', phone ? '' : ($('cc').value === '+91' ? 'Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8 or 9).' : 'Enter a valid mobile number.'))) { $('phone').focus(); return; }
      flow = true; sendOtp(phone, $('phoneSubmit'));
    });
    $('otpForm').addEventListener('submit', function (e) {
      e.preventDefault(); hush();
      var code = $('otp').value.trim();
      if (!/^\d{6}$/.test(code)) { fieldErr('otp', 'Enter the 6-digit code from the SMS.'); return; }
      fieldErr('otp', '');
      var btn = $('otpBtn'); busy(btn, true, 'Verifying\u2026');
      confirmation.confirm(code).then(function (r) {
        clearInterval(timerId);
        routeSignedIn(r.user, r.additionalUserInfo && r.additionalUserInfo.isNewUser);
      }).catch(function (err) { busy(btn, false); say('err', friendly(err, 'phone')); });
    });

    /* Forgot password */
    $('forgotBtn').addEventListener('click', function () {
      hush(); $('resetEmail').value = $('email').value.trim(); show('stepReset'); $('resetEmail').focus();
    });
    $('backToSignin').addEventListener('click', function () { hush(); show('stepStart'); });
    $('resetForm').addEventListener('submit', function (e) {
      e.preventDefault(); hush();
      var em = $('resetEmail').value.trim();
      if (!fieldErr('resetEmail', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? '' : 'Please enter a valid email address.')) return;
      var btn = $('resetBtn'); busy(btn, true, 'Sending\u2026');
      auth.sendPasswordResetEmail(em, { url: SITE + '/' + withNext('auth.html?reset=1&email=' + encodeURIComponent(em)) }).then(function () {
        busy(btn, false);
        say('ok', 'If an account uses <b>' + esc(em) + '</b>, a reset link is on its way. Check your inbox and Spam folder.');
      }).catch(function (err) { busy(btn, false); say('err', friendly(err, 'email')); });
    });

    auth.onAuthStateChanged(function (u) {
      if (!u) return;
      setTimeout(function () { if (!flow) showSignedIn(u); }, 1000);
    });
  }
})();
