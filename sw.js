// Offline support. Koi file badlo to 'calc-v1' ko 'calc-v2' kar do
var CACHE = 'calc-v10';
var FILES = ['./', 'shareall.js', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
var FONT_CSS = ['https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1', 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500&family=DM+Mono&family=DM+Sans:wght@400;500;600&display=swap'];

self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(cache) {
    var fonts = Promise.all(FONT_CSS.map(function(url) {
      return fetch(url).then(function(res) {
        var copy = res.clone();
        return res.text().then(function(css) {
          var files = (css.match(/https:\/\/fonts\.gstatic\.com[^)]+/g) || []);
          return cache.put(url, copy).then(function() { return cache.addAll(files); });
        });
      }).catch(function() {});
    }));
    return Promise.all([cache.addAll(FILES), fonts]);
  }).then(function() { return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k) { return k.indexOf('calc-') === 0 && k !== CACHE; })
      .map(function(k) { return caches.delete(k); }));
  }).then(function() { return self.clients.claim(); }));
});

function save(req, res) {
  if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function(c) { c.put(req, copy); }); }
  return res;
}

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin === location.origin) {
    // net ho to nayi file, na ho to saved file
    e.respondWith(fetch(e.request, { cache: "no-cache" }).then(function(res) { return save(e.request, res); })
      .catch(function() { return caches.match(e.request, { ignoreSearch: true }); }));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(e.request).then(function(hit) {
      return hit || fetch(e.request).then(function(res) { return save(e.request, res); });
    }));
  }
});
