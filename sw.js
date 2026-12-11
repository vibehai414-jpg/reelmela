/* ReelMela app shell service worker.
   Pages: network-first (so a new deploy shows up on the next visit), cache as offline fallback.
   Auth-sensitive pages (auth, signup, welcome, admin, admin-login, /site/*) are never
   served from or written to the cache — always the network (Auth v2, Dec 2026).
   CSS/JS/images: stale-while-revalidate. Bump CACHE when the shell changes. */
var CACHE = 'reelmela-shell-v31';
var SHELL = [
  '/', '/index.html', '/404.html', '/manifest.json',
  '/assets/css/site.css', '/assets/js/site.js', '/assets/js/wheel-loader.js', '/assets/js/coaster-loader.js',
  '/icon.svg', '/icon-192.png', '/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

function put(req, res) {
  if (res && res.ok) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
  }
  return res;
}

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  var isPage = e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (/^\/(auth|signup|welcome|admin|admin-login)(\.html)?$/.test(url.pathname) || url.pathname.indexOf('/site/') === 0) {
    return; /* browser default: straight to the network, nothing cached by us */
  }
  if (isPage) {
    e.respondWith(
      fetch(e.request).then(function (res) { return put(e.request, res); })
        .catch(function () { return caches.match(e.request).then(function (hit) { return hit || caches.match('/index.html'); }); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var net = fetch(e.request).then(function (res) { return put(e.request, res); }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
