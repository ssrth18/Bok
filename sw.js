/* Little Space Bookmarks — service worker
 * Bump CACHE_VERSION whenever any file below changes so clients refresh. */
const CACHE_VERSION = "v1";
const SHELL_CACHE = "ls-shell-" + CACHE_VERSION;
const FONT_CACHE = "ls-fonts-" + CACHE_VERSION;
const SHELL = [
  "./",
  "index.html",
  "manifest-bookmarks.webmanifest",
  "icons/bookmarks-180.png",
  "icons/bookmarks-192.png",
  "icons/bookmarks-512.png",
  "icons/bookmarks-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![SHELL_CACHE, FONT_CACHE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: stale-while-revalidate
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(req, FONT_CACHE));
    return;
  }

  // Other origins (Supabase, noembed, favicons, tweets...): never intercept, always live data
  if (url.origin !== location.origin) return;

  // Page loads: network first, fall back to the cached app shell when offline
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(SHELL_CACHE).then((c) => c.put("index.html", copy)); return res; })
        .catch(() => caches.match("index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  // Own static files: stale-while-revalidate
  event.respondWith(staleWhileRevalidate(req, SHELL_CACHE));
});

function staleWhileRevalidate(req, cacheName) {
  return caches.open(cacheName).then((cache) =>
    cache.match(req).then((hit) => {
      const net = fetch(req).then((res) => { if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })
  );
}
