/* Service Worker for Your Year Planner — offline-first app shell caching. */
var CACHE = 'yyp-v10';
var SHELL = [
  './',
  './index.html',
  './manifest.json',
  './planner.demo.js',
  './app/styles.css',
  './app/core.js',
  './app/build-target.js',
  './app/icons.js',
  './app/art.js',
  './app/art-summit.js',
  './app/validate.js',
  './app/main.js',
  './app/kit.js',
  './app/seed.js',
  './app/experience.js',
  './app/planning/engine.js',
  './app/sections/planner-assistant.js',
  './app/sections/planner-assistant.css',
  './app/health-bridge.js',
  './app/sync.js',
  './app/firebase-config.js',
  './app/icon-192.svg',
  './app/icon-512.svg',
  './app/brand-mark.svg',
  './app/brand-lockup.svg',
  './app/favicon.svg',
  './app/favicon.ico',
  './app/apple-touch-icon.png',
  './app/icon-192.png',
  './app/icon-512.png',
  './app/maskable-192.png',
  './app/maskable-512.png',
  './themes/meadow.css',
  './themes/blush.css',
  './themes/summit.css',
  './themes/custom.css',
  './themes/collections.css'
];

// The section styles and scripts are part of the offline app shell too.
['today', 'year', 'goals-fx', 'goals', 'habits', 'vision', 'journal', 'review',
 'settings', 'lookback', 'wheel', 'travel', 'things', 'months', 'review-year',
 'money', 'health', 'people', 'home', 'learning', 'library', 'gratitude'].forEach(function (name) {
  SHELL.push('./app/sections/' + name + '.css');
});
['today', 'year-kit', 'year', 'goals-fx', 'goals', 'habits', 'vision', 'journal',
 'review', 'settings', 'lookback', 'wheel', 'travel', 'things', 'months', 'review-year',
 'money', 'health', 'people', 'home', 'learning', 'library', 'gratitude'].forEach(function (name) {
  SHELL.push('./app/sections/' + name + '.js');
});

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(u).catch(function () { /* optional files may not exist yet */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Skip cross-origin API calls (Firebase/Auth/etc.) so live sync always hits the network
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
