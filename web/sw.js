const CACHE = 'ritmo-web-v23-account-retention';
const FILES = ['./', './index.html', './app.css', './settings.css', './progress.css', './app.js',
  './native.js', './config.js', './firebase-client.js', './exercise-data.js', './i18n.js', './settings.js', './gym-core.js', './progress.js',
  './manifest.json', './ritmo-icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png',
  './privacidad.html', './eliminar-cuenta.html', './legal.css'];
self.addEventListener('install', event => {
  const requests = FILES.map(file => new Request(new URL(file, self.registration.scope), { cache: 'reload' }));
  // Activate only after the new offline shell is complete, even if a tab is still open.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('ritmo-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname.startsWith('/api/') || url.pathname.startsWith('/unsubscribe')) return;
  // Cache only the app shell; credentials and private responses never enter the cache.
  if (!FILES.some(file => new URL(file, self.registration.scope).pathname === url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    if(url.pathname.endsWith('/config.js')) {
      try {
        const fresh=await fetch(event.request);
        if(fresh.ok) { await cache.put(event.request,fresh.clone()); return fresh; }
      } catch {}
    }
    const hit = await cache.match(event.request, {ignoreSearch:true});
    if (hit) return hit;
    return fetch(event.request);
  }));
});
