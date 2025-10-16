/*
 * A simple service worker that pre-caches all application assets so that
 * the app can function offline once it has loaded at least once.  If any
 * of the listed files change, update the cache name to force the new
 * content to be cached.
 */

const CACHE_NAME = 'de-grammar-pwa-v1';

// Files that should be cached for offline use.  Include the root and
// ensure relative paths are correct with respect to the service worker
// location.
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  // Pre-cache defined assets during the installation phase.
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

self.addEventListener('activate', (event) => {
  // Remove any old caches that do not match the current version.
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Try to serve content from the cache first.  If it is not in the
  // cache, fetch it from the network and cache it for the next time.
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((response) => {
        // Check for valid response before caching.
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return response;
      });
    })
  );
});