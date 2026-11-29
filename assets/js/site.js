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

  /* Service worker (installable app, offline shell) */
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
  }
})();
