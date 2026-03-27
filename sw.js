const CACHE_NAME = 'shuddhi-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/login.html',
  '/user-dashboard.html',
  '/dashboard-style.css',
  '/style.css',
  '/config.js',
  '/dashboard-script.js',
  '/script.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
