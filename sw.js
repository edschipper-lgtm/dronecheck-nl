const CACHE = 'dronecheck-v57';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([
    './',
    'index.html',
    'app.js?v=57',
    'map.js?v=57',
    'manifest.webmanifest',
    'assets/drones/mavic4pro.png',
    'assets/drones/avata360.png',
    'assets/drones/mini5pro.png',
    'assets/drones/neo2.png',
    'assets/drones/neo.png'
  ])));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(() => caches.match(e.request)));
});
