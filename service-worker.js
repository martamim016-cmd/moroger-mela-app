/* Moroger Mela PWA Service Worker — Vercel-ready */
const CACHE_NAME = 'moroger-mela-pwa-v3';
const APP_BASE = new URL('./', self.registration.scope);
const APP_SHELL_URL = APP_BASE.href;
const SHELL_ASSETS = [
  APP_SHELL_URL,
  new URL('manifest.json', APP_BASE).href,
  new URL('icons/icon-192.png', APP_BASE).href,
  new URL('icons/icon-512.png', APP_BASE).href,
  new URL('icons/apple-touch-icon.png', APP_BASE).href
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // The app shell and both install icons are required for a healthy install.
    const required = SHELL_ASSETS.slice(0, 4);
    await Promise.all(required.map(async url => {
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (!response.ok) throw new Error(`Precache failed (${response.status}): ${url}`);
      await cache.put(url, response.clone());
    }));
    // Apple touch icon is useful but must not block Android/Desktop installation.
    const appleIcon = SHELL_ASSETS[4];
    try {
      const response = await fetch(new Request(appleIcon, { cache: 'reload' }));
      if (response.ok) await cache.put(appleIcon, response.clone());
    } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('moroger-mela-pwa-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(APP_SHELL_URL, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        return (await caches.match(request)) || (await caches.match(APP_SHELL_URL)) || Response.error();
      }
    })());
    return;
  }

  const isPwaAsset = url.href === new URL('manifest.json', APP_BASE).href ||
    [ 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png' ].some(path => url.href === new URL(path, APP_BASE).href);
  if (isPwaAsset) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok) (await caches.open(CACHE_NAME)).put(request, response.clone()).catch(() => {});
        return response;
      } catch (_) { return Response.error(); }
    })());
  }
});
