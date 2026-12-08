// Saves the app files so the app works offline.
// Bump the cache name on every change so phones pick up the new version.
var CACHE = "expense-tracker-v2";
var FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
});

self.addEventListener("activate", function (e) {
  // Remove old caches and take control of open pages right away.
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  // Pages: try the network first so updates show up, fall back to cache offline.
  if (e.request.mode === "navigate" || e.request.url.endsWith("index.html")) {
    e.respondWith(
      fetch(e.request).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return r;
      }).catch(function () { return caches.match(e.request); })
    );
    return;
  }
  // Icons and other files: cache first.
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); }));
});
