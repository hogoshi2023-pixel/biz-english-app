const CACHE_NAME = "bea-cache-v1";
const ASSETS = ["./", "index.html", "css/style.css", "js/data.js", "js/app.js"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(ASSETS); }));
});

self.addEventListener("fetch", function (event) {
  event.respondWith(
    caches.match(event.request).then(function (cached) { return cached || fetch(event.request); })
  );
});
