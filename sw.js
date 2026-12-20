// Spare parts app – offline shell. Only this site's own files are cached;
// Supabase (login + stock) always goes to the network.
const C = "spare-parts-v2";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  // Network first and skip the 10-minute browser cache, so a new version shows up as soon as you're online; cache when offline.
  e.respondWith(fetch(r, { cache: "no-cache" }).then(res => {
    const copy = res.clone(); caches.open(C).then(c => c.put(r, copy)); return res;
  }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
});
