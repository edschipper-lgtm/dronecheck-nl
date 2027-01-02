const CACHE = 'dronecheck-v2.1.10-rf4';
const ASSETS = [
  './',
  'index.html',
  'app.js?v=74',
  'report-v2.1.10.js?v=74',
  'rf-coverage.js?v=74',
  'rf-catalog.json',
  'map.js?v=74',
  'manifest.webmanifest',
  'assets/drones/mavic4pro.png',
  'assets/drones/avata360.png',
  'assets/drones/mini5pro.png',
  'assets/drones/neo2.png',
  'assets/drones/neo.png',
  'assets/logo.png',
  'assets/app-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

