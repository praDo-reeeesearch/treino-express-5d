/* ManaZone Offline-First Service Worker (App Shell + Artes + Fontes) */
const CACHE_SHELL = 'manazone-shell-v921';
const CACHE_MEDIA = 'manazone-media-v1';

const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './version.json',
  './artes-manifest.js',
  './artes-manifest.json',
  './exercises-db.js',
  './sfx/slash1.mp3',
  './sfx/slash2.mp3',
  './sfx/slash3.mp3',
  './sfx/zone.mp3',
  './sfx/victory.mp3',
  './sfx/pr.mp3',
  './sfx/rest.mp3',
  './sfx/check.mp3',
  './icon.png',
  './intro-yami.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_SHELL).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_SHELL && k !== CACHE_MEDIA)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Nunca cacheia version.json (sempre checa versão mais recente quando online)
  if (url.pathname.endsWith('/version.json')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(() => caches.match(req))
    );
    return;
  }

  // Artes, imagens e fontes externas: Cache-First com atualização em segundo plano
  const isMedia =
    /\.(jpg|jpeg|png|webp|avif|gif|mp4|webm|mp3|woff2?|ttf)$/i.test(url.pathname) ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('raw.githubusercontent.com') ||
    url.hostname.includes('cdn.jsdelivr.net');

  if (isMedia) {
    event.respondWith(
      caches.open(CACHE_MEDIA).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req)
            .then((res) => {
              if (res && (res.status === 200 || res.type === 'opaque')) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
        })
      )
    );
    return;
  }

  // App Shell & manifestos JSON: Network-First com fallback instantâneo para cache offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_SHELL).then((cache) => cache.put(req, clone).catch(() => {}));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
