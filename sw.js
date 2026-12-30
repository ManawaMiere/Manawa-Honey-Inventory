/* Manawa Honey — service worker.
   Strategy: NETWORK-FIRST for the app itself (index.html and same-origin files) so the
   newest version always shows when online; falls back to cache only when offline.
   v1.24: the app page never waits more than 3 s for the internet (weak signal used to leave
   the installed app stuck on its logo).
   CACHE-FIRST for the big third-party libraries (they rarely change). */
const CACHE = "manawa-v8";
const PAGE_TIMEOUT_MS = 3000;   // weak signal: stop waiting after 3 s and open the saved copy
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2",
  "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",
  "https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js",
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap"
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(u => c.add(u)));
    self.skipWaiting();                 // take over as soon as installed
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();         // control open pages immediately
  })());
});

const isLib = url => /cdn\.jsdelivr\.net|cdn\.sheetjs\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url);

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = req.url;

  // Supabase data calls: always network (the app's queue handles offline writes).
  if (url.includes(".supabase.co")) return;

  // Third-party libraries + fonts: cache-first (fast, and they rarely change).
  if (isLib(url)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(resp => {
        const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy));
        return resp;
      }).catch(() => hit))
    );
    return;
  }

  // The app itself (index.html, sw, icons, same-origin): NETWORK-FIRST, but never wait more than 3 s.
  // Online you get the newest copy; weak signal opens the saved copy after 3 s; no signal opens it at once.
  e.respondWith((async () => {
    const saved = (await caches.match(req)) ||
                  (req.mode === "navigate" ? await caches.match("./index.html") : undefined);
    const net = fetch(req, { cache: "no-store" }).then(resp => {
      if (resp && resp.ok) { const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return resp;
    });
    if (!saved) return net;                                  // nothing saved yet: wait for the internet
    if (self.navigator && self.navigator.onLine === false) { net.catch(() => {}); return saved; }  // no signal: open now
    try {
      const resp = await Promise.race([net, new Promise(r => setTimeout(() => r(null), PAGE_TIMEOUT_MS))]);
      if (resp && resp.ok) return resp;                      // fresh copy arrived in time
    } catch (err) {}
    net.catch(() => {});                                     // slow: let it finish in the background (refreshes the saved copy)
    return saved;
  })());
});
