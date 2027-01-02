/* 큰글씨 달력 — minimal offline cache service worker (cache v9: share link → honeytippost.tistory.com/29; icons stay v8 pure-yellow gold-border) */
const CACHE = 'cal2027-v9';
const OLD_CACHES = ['cal2027-v1', 'cal2027-v2', 'cal2027-v3', 'cal2027-v4', 'cal2027-v5', 'cal2027-v6', 'cal2027-v7', 'cal2027-v8'];
const ASSETS = [
  './',
  './index.html',
  './manifest.json?v=8',
  './icon-192.png?v=8',
  './icon-512.png?v=8',
  './icon-512-maskable.png?v=8',
  './og-800x420.png'
];

function purgeStaleCaches() {
  return caches.keys().then((keys) => {
    const stale = keys.filter((k) => k !== CACHE).concat(OLD_CACHES);
    const unique = stale.filter((k, i) => stale.indexOf(k) === i);
    return Promise.all(unique.map((k) => caches.delete(k)));
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => purgeStaleCaches())   /* old v1..v8 caches gone as soon as v9 installs */
      .then(() => self.skipWaiting())    /* new worker takes over immediately */
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    purgeStaleCaches()
      .then(() => self.clients.claim())  /* control open pages right away */
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.ok && new URL(req.url).origin === self.location.origin) {
          const copy = resp.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
