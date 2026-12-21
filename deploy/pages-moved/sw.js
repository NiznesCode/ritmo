'use strict';

// Replace the original offline shell while Pages displays the move notice.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('ritmo-')).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
