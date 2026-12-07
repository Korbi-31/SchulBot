const CACHE = "schulwissen-v2";
const SHELL = ["./", "index.html", "manifest.webmanifest", "wissen.json", "bot.json",
               "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

function key(url) {
  const u = new URL(url, location.href);
  u.search = "";
  return u.toString();
}

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Online: immer frische Dateien holen und im Cache ablegen.
// Offline: gespeicherte Version ausliefern.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(key(req.url), copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(key(req.url)).then(m => m || caches.match(key("index.html")))
      )
  );
});
