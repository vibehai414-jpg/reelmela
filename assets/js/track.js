/* ReelMela — tiny first-party analytics. v20261201a
   window.track(name, props) → one doc in Firestore `events_log`:
     { name, page, uid|null, ts: serverTimestamp, day: 'YYYY-MM-DD' (IST),
       device: 'mobile'|'desktop', ref?, utm?, props? }
   Written through the Firestore REST API (no SDK needed on marketing pages),
   fire-and-forget with keepalive. Only key funnel events are accepted (the
   Firestore rules enforce the same list + shape), so writes stay well inside
   the Spark free tier. page_view fires once per page per browser session.
   Respects Do-Not-Track / Global Privacy Control: nothing is sent. */
(function () {
  'use strict';
  if (window.track) return;
  var NAMES = ['page_view', 'auth_view', 'signup_start', 'signup_complete', 'login_success', 'login_error',
    'upload_start', 'upload_complete', 'event_create', 'waitlist_join', 'organiser_lead', 'mode_switch'];
  var PROJECT = 'reelmela-82217';
  var KEY = 'AIzaSyAD6aFTJWoOxHu7qV_IOOcEw4fK_YH0B0M';
  var BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
  var off = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true
    || /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname) && !/[?&]track=1/.test(location.search);

  function clip(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n) : s; }
  function page() { var p = location.pathname.replace(/\/index\.html$/, '/'); return clip(p || '/', 120); }
  function device() { return (window.matchMedia && matchMedia('(max-width: 760px)').matches) || /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop'; }
  function day() {
    /* IST calendar day, so the admin chart matches Gopal's clock */
    var d = new Date(Date.now() + 330 * 60000);
    return d.toISOString().slice(0, 10);
  }
  function rid() {
    var c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', s = '';
    var a = new Uint8Array(20); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    for (var i = 0; i < 20; i++) s += c[a[i] % c.length];
    return s;
  }
  /* ref + utm captured once per session from the landing URL */
  function source() {
    var s = null;
    try { s = JSON.parse(sessionStorage.getItem('rm_src') || 'null'); } catch (e) {}
    if (s) return s;
    s = {};
    try {
      var q = new URLSearchParams(location.search), u = [];
      ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) u.push(k.slice(4) + '=' + q.get(k)); });
      if (u.length) s.utm = clip(u.join('&'), 150);
      if (q.get('ref')) s.ref = clip(q.get('ref'), 100);
      else if (document.referrer) { var r = new URL(document.referrer); if (r.host !== location.host) s.ref = clip(r.host, 100); }
      sessionStorage.setItem('rm_src', JSON.stringify(s));
    } catch (e) {}
    return s;
  }
  function val(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (typeof v === 'boolean') return { booleanValue: v };
    return { stringValue: clip(v, 120) };
  }
  function currentUser() {
    try { return window.RM && RM.user ? RM.user : null; } catch (e) { return null; }
  }

  function track(name, props) {
    if (off || NAMES.indexOf(name) < 0) return Promise.resolve(false);
    var u = currentUser(), src = source();
    var tok = u && u.getIdToken ? u.getIdToken().catch(function () { return null; }) : Promise.resolve(null);
    return tok.then(function (t) {
      /* uid is only sent with a valid ID token (the rules check uid == auth.uid) */
      var f = { name: val(name), page: val(page()), uid: val(u && t ? u.uid : null), device: val(device()), day: val(day()) };
      if (src.ref) f.ref = val(src.ref);
      if (src.utm) f.utm = val(src.utm);
      if (props && typeof props === 'object') {
        var pf = {}, n = 0;
        Object.keys(props).forEach(function (k) { if (n < 5 && /^[a-z_]{1,20}$/.test(k)) { pf[k] = val(props[k]); n++; } });
        if (n) f.props = { mapValue: { fields: pf } };
      }
      var body = JSON.stringify({ writes: [{
        update: { name: 'projects/' + PROJECT + '/databases/(default)/documents/events_log/' + rid(), fields: f },
        updateTransforms: [{ fieldPath: 'ts', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { exists: false }
      }] });
      var h = { 'Content-Type': 'application/json' };
      if (t) h.Authorization = 'Bearer ' + t;
      return fetch(BASE + ':commit?key=' + KEY, { method: 'POST', headers: h, body: body, keepalive: true, credentials: 'omit' })
        .then(function (r) { return r.ok; }, function () { return false; });
    });
  }
  window.track = track;

  /* page_view: once per page per session, after auth has had a moment to resolve
     (so signed-in visits carry the uid). */
  function pv() {
    var k = 'rm_pv', seen = {};
    try { seen = JSON.parse(sessionStorage.getItem(k) || '{}'); } catch (e) {}
    var p = page(); if (seen[p]) return;
    seen[p] = 1; try { sessionStorage.setItem(k, JSON.stringify(seen)); } catch (e) {}
    track('page_view');
  }
  if (!/\/admin(\.html)?$/.test(location.pathname)) {
    if (window.RM && RM.whenKnown && localStorage.getItem('rm_auth') === '1') {
      var done = false, t = setTimeout(function () { if (!done) { done = true; pv(); } }, 2500);
      RM.whenKnown().then(function () { if (!done) { done = true; clearTimeout(t); pv(); } }, function () {});
    } else setTimeout(pv, 300);
  }
})();
