
/* Moroger Mela PWA Service Worker — Vercel-ready */

const CACHE_NAME = 'moroger-mela-pwa-v6';

const APP_BASE = new URL('./', self.registration.scope);
const APP_SHELL_URL = APP_BASE.href;

const SHELL_ASSETS = [
  APP_SHELL_URL,
  new URL('manifest.json', APP_BASE).href,
  new URL('icon-192.png', APP_BASE).href,
  new URL('icon-512.png', APP_BASE).href,
  new URL('apple-touch-icon.png', APP_BASE).href
];

// Install
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Required PWA assets
    const required = SHELL_ASSETS.slice(0, 4);

    await Promise.all(required.map(async url => {
      const response = await fetch(
        new Request(url, { cache: 'reload' })
      );

      if (!response.ok) {
        throw new Error(
          `Precache failed (${response.status}): ${url}`
        );
      }

      await cache.put(url, response.clone());
    }));

    // Apple touch icon is optional
    const appleIcon = SHELL_ASSETS[4];

    try {
      const response = await fetch(
        new Request(appleIcon, { cache: 'reload' })
      );

      if (response.ok) {
        await cache.put(appleIcon, response.clone());
      }
    } catch (_) {}

    await self.skipWaiting();
  })());
});

// Activate
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith('moroger-mela-pwa-') &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

// Fetch
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Page navigation
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);

          await cache.put(
            APP_SHELL_URL,
            response.clone()
          ).catch(() => {});
        }

        return response;
      } catch (_) {
        return (
          await caches.match(request) ||
          await caches.match(APP_SHELL_URL) ||
          Response.error()
        );
      }
    })());

    return;
  }

  // Runtime cache for extracted images/fonts: keep the first HTML response light
  // and cache assets only when the browser actually requests them.
  if (/\.(?:png|webp|jpe?g|ttf|woff2?)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      const network = fetch(request).then(response => {
        if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
        return response;
      }).catch(() => null);
      return cached || await network || Response.error();
    })());
    return;
  }

  // PWA assets
  const isPwaAsset =
    url.href === new URL('manifest.json', APP_BASE).href ||
    [
      'icon-192.png',
      'icon-512.png',
      'apple-touch-icon.png'
    ].some(path =>
      url.href === new URL(path, APP_BASE).href
    );

  if (isPwaAsset) {
    event.respondWith((async () => {
      const cached = await caches.match(request);

      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response && response.ok) {
          (await caches.open(CACHE_NAME))
            .put(request, response.clone())
            .catch(() => {});
        }

        return response;
      } catch (_) {
        return Response.error();
      }
    })());
  }
});
