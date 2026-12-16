/* Service worker Arcade Hub — cache app-shell pour PWA */
const CACHE = 'arcade-hub-v8';
const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/lib/games.js',
  '/lib/arcade-hub.js',
  '/lib/arcade-controls.js',
  '/lib/turbo-meta.js',
  '/lib/turbo-car3d.js',
  '/games/party-net.js',
  '/assets/icons/icon.svg',
  '/assets/icons/icon-192.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/ws') return;

  event.respondWith((async () => {
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok && url.protocol.startsWith('http')) {
        const cache = await caches.open(CACHE);
        cache.put(req, fresh.clone());
      }
      return fresh;
    } catch (e) {
      const cached = await caches.match(req);
      if (cached) return cached;
      if (req.mode === 'navigate') return caches.match('/index.html');
      throw e;
    }
  })());
});
