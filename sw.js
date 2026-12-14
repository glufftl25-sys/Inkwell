// Keeps a copy of the app so it opens without internet. Notes and GitHub requests are never cached here.
const CACHE = "inkwell-1";
const HOSTS = [self.location.hostname, "cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
const FILES = ["./", "manifest.webmanifest", "icon-192.png",
  "https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js",
  "https://cdn.jsdelivr.net/npm/dompurify@3.5.0/dist/purify.min.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(f)))));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// Network first, so updates show up; the saved copy is used when offline.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !HOSTS.includes(new URL(e.request.url).hostname)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then((hit) => hit || Response.error())),
  );
});
