/* ReelMela — Firebase email action handler (auth-action.html). v20261203b
   Firebase Console → Authentication → Templates → "Customize action URL" points
   every auth email here instead of the default firebaseapp.com page, so links
   from "Verify your email", "Reset your password" and "Email changed" emails
   open on reelmela.overc.in, ReelMela-branded, with a way back into the site.
   Handles ?mode=verifyEmail | resetPassword | recoverEmail | verifyAndChangeEmail
   &oobCode=…&continueUrl=…  Uses window.RM (account.js) for Firebase. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var RM = window.RM;
  var track = window.track || function () {};
  var esc = RM ? RM.esc : function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var Q = new URLSearchParams(location.search);
  var MODE = Q.get('mode') || '';
  var CODE = Q.get('oobCode') || '';
  var body = $('actBody');

  /* Where to go afterwards: ?next= inside the same-site continueUrl, else home. */
  var NEXT = '/index.html';
  (function () {
    var c = Q.get('continueUrl');
    if (!c || !RM) return;
    try {
      var u = new URL(c, location.origin);
      if (u.origin !== location.origin && u.origin !== RM.site) return;
      var n = RM.safeNext(u.searchParams.get('next'));
      if (n) NEXT = n;
    } catch (e) {}
  })();
  var HOME = '/index.html';
  function welcomeUrl() { return '/welcome.html?next=' + encodeURIComponent(NEXT); }
  function signInUrl(extra) { return RM ? RM.authUrl(NEXT, extra) : '/auth.html'; }

  function head(title, sub) {
    $('actTitle').innerHTML = title;
    $('actSub').textContent = sub || '';
    $('actSub').hidden = !sub;
    if (title) document.title = String(title).replace(/<[^>]+>/g, '') + ' \u2014 ReelMela';
  }
  function render(html) { body.innerHTML = html; }
  function msg(type, html) { return '<div class="msg msg-' + type + '" role="status">' + html + '</div>'; }
  function btnLink(href, label, cls) { return '<a class="btn ' + (cls || 'btn-accent') + ' btn-block" href="' + esc(href) + '">' + label + '</a>'; }
  function backBtn() { return btnLink(HOME, 'Back to ReelMela', 'btn-line act-back'); }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.setAttribute('data-html', btn.innerHTML); btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spin" aria-hidden="true"></span>' + esc(label || 'Please wait\u2026'); }
    else { btn.disabled = false; btn.removeAttribute('aria-busy'); if (btn.hasAttribute('data-html')) { btn.innerHTML = btn.getAttribute('data-html'); btn.removeAttribute('data-html'); } }
  }
  var autoTimer = null;
  function autoGo(url, ms) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(function () { location.replace(url); }, ms || 1600);
  }
  function codeOf(err) { return String((err && err.code) || '').replace('auth/', ''); }

  if (!RM || !RM.init()) {
    head('Something went wrong', 'This page could not load. Check your connection and refresh.');
    render(backBtn());
    return;
  }
  var auth = RM.auth();
  if (!CODE || !MODE) {
    head('This link isn\u2019t complete', 'Open the newest email from ReelMela and tap its button again.');
    render(btnLink(signInUrl(), 'Go to sign in') + backBtn());
    return;
  }

  /* The person who is signed in on THIS device, if any (null if a different email). */
  function me(email) {
    return RM.whenKnown().then(function (u) {
      if (!u) return null;
      if (email && u.email && u.email.toLowerCase() !== String(email).toLowerCase()) return null;
      return u.reload().then(function () { return auth.currentUser; }, function () { return u; });
    }).catch(function () { return null; });
  }

  /* ---------- verify email ---------- */
  function verifiedScreen(u, already) {
    track('auth_view', { mode: already ? 'verified_already' : 'verified' });
    head(already ? 'Your email is already verified' : 'Email verified! \uD83C\uDF89',
      u ? 'Taking you back to ReelMela\u2026' : 'Sign in to finish setting up your account.');
    if (u) {
      render('<p class="act-wait"><span class="spin" aria-hidden="true"></span> Opening your account\u2026</p>' + btnLink(welcomeUrl(), 'Continue \u2192'));
      u.getIdToken(true).catch(function () {}).then(function () { autoGo(welcomeUrl(), 1200); });
    } else {
      render(btnLink(signInUrl('verified=1'), 'Sign in to continue \u2192') + backBtn());
    }
  }
  function verifyFailed(err) {
    me(null).then(function (u) {
      if (u && u.emailVerified) { verifiedScreen(u, true); return; }
      track('login_error', { code: codeOf(err) || 'action', method: 'verify-link' });
      var expired = /expired|invalid-action-code|invalid-oob-code/.test(codeOf(err));
      head('This link has expired', expired
        ? 'Verification links work once and expire after a while. If you already tapped it, you\u2019re probably verified \u2014 otherwise get a new one.'
        : 'We couldn\u2019t verify your email with this link.');
      var html = '';
      if (u && RM.needsEmailVerify(u)) {
        html += '<button type="button" class="btn btn-accent btn-block" id="actResend">Send a new verification link</button>';
        html += '<p class="fine fine-c">We\u2019ll send it to <b class="act-email">' + esc(u.email) + '</b></p>';
      } else if (!u) {
        html += btnLink(signInUrl('verify=1'), 'Sign in to get a new link');
      }
      html += backBtn();
      render(html);
      var rb = $('actResend');
      if (rb) rb.addEventListener('click', function () {
        busy(rb, true, 'Sending\u2026');
        u.sendEmailVerification({ url: RM.site + '/auth.html?verified=1&next=' + encodeURIComponent(NEXT) }).then(function () {
          busy(rb, false); rb.disabled = true; rb.textContent = 'Sent \u2014 check your inbox';
          body.insertAdjacentHTML('beforeend', msg('ok', 'A new link is on its way. Check Spam and the Promotions tab too.'));
        }).catch(function (e) {
          busy(rb, false);
          body.insertAdjacentHTML('beforeend', msg('err', codeOf(e) === 'too-many-requests' ? 'Too many emails sent. Please wait a few minutes and try again.' : 'Couldn\u2019t send the email. Please try again.'));
        });
      });
    });
  }
  function verifyEmail() {
    head('Verifying your email\u2026', '');
    auth.checkActionCode(CODE).then(function (info) {
      var email = info && info.data && info.data.email;
      return auth.applyActionCode(CODE).then(function () { return me(email); }).then(function (u) { verifiedScreen(u, false); });
    }).catch(verifyFailed);
  }

  /* ---------- reset password ---------- */
  function resetPassword() {
    head('Set a new password', '');
    auth.verifyPasswordResetCode(CODE).then(function (email) {
      $('actSub').hidden = false;
      $('actSub').innerHTML = 'For <b class="act-email">' + esc(email) + '</b>';
      render('<form id="actResetForm" novalidate>' +
        '<input type="email" name="username" autocomplete="username" value="' + esc(email) + '" hidden readonly>' +
        '<div class="field"><label for="actPw">New password</label><div class="pw-wrap"><input type="password" id="actPw" name="new-password" autocomplete="new-password" minlength="8" placeholder="8+ characters" aria-describedby="actPwErr"><button type="button" class="pw-toggle" id="actPwToggle" aria-controls="actPw" aria-pressed="false" aria-label="Show password">Show</button></div><span class="err-line" id="actPwErr" aria-live="polite"></span></div>' +
        '<button type="submit" class="btn btn-accent btn-block" id="actPwBtn">Save new password</button></form>' +
        '<div class="row-center"><a class="link-btn link-sm" href="' + HOME + '">Back to ReelMela</a></div>');
      $('actPwToggle').addEventListener('click', function () {
        var i = $('actPw'), showing = i.type === 'text';
        i.type = showing ? 'password' : 'text'; this.textContent = showing ? 'Show' : 'Hide';
        this.setAttribute('aria-pressed', showing ? 'false' : 'true');
      });
      $('actResetForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var pw = $('actPw').value, b = $('actPwBtn');
        if (pw.length < 8) { $('actPwErr').textContent = 'Use at least 8 characters.'; $('actPw').setAttribute('aria-invalid', 'true'); $('actPw').focus(); return; }
        $('actPwErr').textContent = ''; busy(b, true, 'Saving\u2026');
        auth.confirmPasswordReset(CODE, pw).then(function () {
          track('auth_view', { mode: 'password_reset_done' });
          head('Password changed', 'Sign in with your new password.');
          render(btnLink(signInUrl('reset=1&method=email'), 'Sign in \u2192') + backBtn());
        }).catch(function (err) {
          busy(b, false);
          $('actPwErr').textContent = codeOf(err) === 'weak-password' ? 'Please choose a stronger password.' : 'Couldn\u2019t save it. The link may have expired \u2014 ask for a new one.';
        });
      });
      try { $('actPw').focus(); } catch (e) {}
    }).catch(function () {
      head('This reset link has expired', 'Reset links work once and expire after an hour. Ask for a new one.');
      render(btnLink('/auth.html?method=email', 'Get a new reset link') + backBtn());
    });
  }

  /* ---------- undo an email change ---------- */
  function recoverEmail() {
    head('Restoring your email\u2026', '');
    var restored = '';
    auth.checkActionCode(CODE).then(function (info) {
      restored = (info && info.data && info.data.email) || '';
      return auth.applyActionCode(CODE);
    }).then(function () {
      head('Email restored', '');
      render(msg('ok', 'Your sign-in email is back to <b class="act-email">' + esc(restored) + '</b>. If you didn\u2019t ask for the change, reset your password now.') +
        '<button type="button" class="btn btn-accent btn-block" id="actReset">Send me a password reset link</button>' + backBtn());
      $('actReset').addEventListener('click', function () {
        var b = this; busy(b, true, 'Sending\u2026');
        auth.sendPasswordResetEmail(restored).then(function () { busy(b, false); b.disabled = true; b.textContent = 'Sent \u2014 check your inbox'; })
          .catch(function () { busy(b, false); body.insertAdjacentHTML('beforeend', msg('err', 'Couldn\u2019t send it. Please try again.')); });
      });
    }).catch(function () {
      head('This link has expired', 'It may already have been used. If something looks wrong with your account, write to vibehai414@gmail.com.');
      render(backBtn());
    });
  }

  /* ---------- confirm a new email ---------- */
  function verifyAndChangeEmail() {
    head('Updating your email\u2026', '');
    auth.applyActionCode(CODE).then(function () {
      head('Email updated', 'Sign in again with your new email.');
      render(btnLink(signInUrl(), 'Sign in \u2192') + backBtn());
    }).catch(function () {
      head('This link has expired', 'It may already have been used. Try changing your email again from your profile.');
      render(backBtn());
    });
  }

  track('auth_view', { mode: 'action_' + MODE });
  if (MODE === 'verifyEmail') verifyEmail();
  else if (MODE === 'resetPassword') resetPassword();
  else if (MODE === 'recoverEmail') recoverEmail();
  else if (MODE === 'verifyAndChangeEmail') verifyAndChangeEmail();
  else { head('This link isn\u2019t supported', 'Open ReelMela and try again.'); render(backBtn()); }
})();
