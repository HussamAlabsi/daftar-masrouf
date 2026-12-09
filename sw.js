// service worker بسيط: يخزّن نسخة من التطبيق محليًا ليعمل حتى بدون إنترنت،
// ويُحدَّث تلقائيًا كل مرة يتغيّر فيها اسم الإصدار CACHE_NAME أدناه.
var CACHE_NAME = "daftar-masrouf-v9";
var ASSETS = ["./", "./index.html", "./manifest.json?v=5", "./icon-v5-192.png", "./icon-v5-512.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      var fetchPromise = fetch(event.request)
        .then(function (response) {
          if (response && response.status === 200 && event.request.method === "GET") {
            var copy = response.clone();
            caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, copy); });
          }
          return response;
        })
        .catch(function () { return cached; });
      return cached || fetchPromise;
    })
  );
});
