const CACHE_NAME = 'fanlink-shell-v2';
const DATA_CACHE = 'fanlink-public-data-v1';
const APP_SHELL = ['/', '/discover', '/manifest.webmanifest'];
const PUBLIC_DATA = ['/api/catalog/listings', '/api/catalog/cities', '/api/catalog/destinations'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => ![CACHE_NAME, DATA_CACHE].includes(key)).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Cache only public catalogue data. Never cache authentication, user profiles,
  // reservations, admin endpoints, or business-owner data.
  if (url.pathname.startsWith('/api/')) {
    if (!PUBLIC_DATA.some(path => url.pathname === path || url.pathname.startsWith(path + '/'))) return;
    event.respondWith((async () => {
      const cache = await caches.open(DATA_CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        const cached = await cache.match(request);
        if (cached) {
          const headers = new Headers(cached.headers);
          headers.set('X-FANLINK-Fallback', 'offline-cache');
          headers.set('Warning', '110 - "Response is stale"');
          return new Response(await cached.arrayBuffer(), { status: cached.status, statusText: cached.statusText, headers });
        }
        return new Response(JSON.stringify({ message: 'This public data is not available offline yet. Reconnect and retry.' }), {
          status: 503, headers: { 'Content-Type': 'application/json', 'X-FANLINK-Fallback': 'unavailable' }
        });
      }
    })());
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then(cached => cached || caches.match('/'))));
    return;
  }

  if (['style', 'script', 'image', 'font'].includes(request.destination)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    })));
  }
});