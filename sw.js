/* EthioSync Service Worker — caches local shell and tools for offline use; excludes ads and external APIs. */
var CACHE_VERSION = 'ethiosync-v2026-12-09-r3';
var CORE_ASSETS = [
  './',
  './index.html',
  './404.html',
  './ethiopian-calendar.html',
  './ethiopian-date-converter.html',
  './ethiopian-age-calculator.html',
  './ethiopian-holidays.html',
  './amharic-keyboard.html',
  './amharic-numbers.html',
  './amharic-text-tools.html',
  './ethiopia-income-tax-calculator.html',
  './ethiopia-overtime-calculator.html',
  './ethiopia-annual-leave-calculator.html',
  './currency-converter.html',
  './time-in-ethiopia.html',
  './ethiopian-baby-names.html',
  './resources.html',
  './blog.html',
  './blog/thirteen-months.html',
  './blog/why-fasika-moves.html',
  './blog/ethiopian-time.html',
  './blog/amharic-captions.html',
  './blog/ethiopian-year-difference.html',
  './blog/aksum-obelisk-chronology.html',
  './blog/battle-of-adwa-history.html',
  './blog/geez-script-history.html',
  './blog/geez-numerals-history.html',
  './blog/enkutatash-new-year-traditions.html',
  './blog/gondar-fasil-ghebbi-era.html',
  './blog/eat-utc3-vs-solar-time.html',
  './blog/ethiopian-coffee-jebena-history.html',
  './blog/meskel-timket-heritage.html',
  // Legacy article URLs keep existing links working online and offline.
  './blog-aksum-obelisk-chronology.html',
  './blog-amharic-captions.html',
  './blog-battle-of-adwa-history.html',
  './blog-eat-utc3-vs-solar-time.html',
  './blog-enkutatash-new-year-traditions.html',
  './blog-ethiopian-coffee-jebena-history.html',
  './blog-ethiopian-time.html',
  './blog-ethiopian-year-difference.html',
  './blog-geez-numerals-history.html',
  './blog-geez-script-history.html',
  './blog-gondar-fasil-ghebbi-era.html',
  './blog-meskel-timket-heritage.html',
  './blog-thirteen-months.html',
  './blog-why-fasika-moves.html',
  './games.html',
  './games/ethiopia-wordle.html',
  './games/amharic-riddle.html',
  './games/chronology-challenge.html',
  './games/fidel-word-builder.html',
  './games/time-calendar-duel.html',
  './app.html',
  './about.html',
  './privacy.html',
  './terms.html',
  './manifest.webmanifest',
  './css/style.css',
  './css/app-download.css',
  './css/tool.css',
  './css/discovery.css',
  './css/ethiosync-tools.css',
  './js/main.js',
  './js/language.js',
  './js/ethiosync-core.js',
  './js/ethiopian-holidays.js',
  './js/ethiosync-calculators.js',
  './js/holiday-page.js',
  './js/et-names-data.js',
  './js/games.js',
  './js/game-wordle.js',
  './js/game-riddle.js',
  './js/game-chronology.js',
  './js/game-fidel.js',
  './js/game-duel.js',
  './js/resources.js',
  './images/icons.svg',
  './images/favicon.svg',
  './images/ethiosync-android.png',
  './images/icon-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_VERSION; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  // Skip cross-origin requests (Google AdSense, Frankfurter API, external fonts, analytics)
  if (url.origin !== self.location.origin) return;

  // For navigations, prefer network first (fresh content) and fall back cleanly to cache offline
  if (req.mode === 'navigate') {
    var cachePath = url.pathname === '/' ? './index.html' : '.' + url.pathname;
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(cachePath, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(cachePath).then(function (hit) {
          if (hit) return hit;
          return caches.match('./404.html').then(function (notFound) {
            if (notFound) {
              return new Response(notFound.body, {
                status: 404,
                statusText: 'Not Found',
                headers: notFound.headers
              });
            }
            return caches.match('./index.html');
          });
        });
      })
    );
    return;
  }

  // Static local assets: stale-while-revalidate
  event.respondWith(
    caches.match(req).then(function (cached) {
      var networkFetch = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return cached;
      });
      return cached || networkFetch;
    })
  );
});
