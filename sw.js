/*
 * Portfolio service worker.
 * Build version and precache list are injected by scripts/inject-sw-version.js
 * during `npm run build`.
 */

const BUILD_VERSION = "792b9690d46a";
const PRECACHE_ASSETS = ["static/css/main.9b74c9d7.css","static/js/main.2ccf3699.js","static/css/318.d6d767d6.chunk.css","static/js/318.2cd24d61.chunk.js","static/css/982.9bc67d22.chunk.css","static/js/982.4b0e0e41.chunk.js","static/css/1.f7d8536d.chunk.css","static/js/1.95353663.chunk.js","static/css/590.c16e7b50.chunk.css","static/js/590.7b2a9fd6.chunk.js","static/css/560.611dda16.chunk.css","static/js/560.3070cd5f.chunk.js","static/css/606.609c9d72.chunk.css","static/js/606.a941ad95.chunk.js","static/css/481.4d39f5c5.chunk.css","static/js/481.c76be2b0.chunk.js","static/js/390.dd988f92.chunk.js","static/css/749.91478b3d.chunk.css","static/js/749.ddb45e83.chunk.js","static/js/453.04b1fce2.chunk.js","static/css/778.951f8b58.chunk.css","static/js/778.720019d0.chunk.js","static/css/36.e28ab24d.chunk.css","static/js/36.5c550d54.chunk.js","static/js/408.55712558.chunk.js"];

const SCOPE_URL = new URL('./', self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname;
const CACHE_PREFIX = 'portfolio-';
const STATIC_CACHE = `portfolio-static-${BUILD_VERSION}`;
const MEDIA_CACHE = 'portfolio-media-v1';
const PAGE_CACHE = 'portfolio-pages-v1';

const resolveAsset = (assetPath) =>
  new URL(assetPath.replace(/^\.\//, ''), SCOPE_URL).toString();

const isStaticAsset = (url) =>
  url.pathname.includes('/static/js/') ||
  url.pathname.includes('/static/css/') ||
  url.pathname.endsWith('/manifest.json');

const isMediaAsset = (url) =>
  url.pathname.includes('/assets/images/') ||
  url.pathname.endsWith('/assets/Rebancos_David_Resume.pdf');

const handleNavigation = async (request) => {
  const rootUrl = resolveAsset('./');
  const pageCache = await caches.open(PAGE_CACHE);

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await pageCache.put(rootUrl, response.clone());
    }
    return response;
  } catch {
    const cached = await pageCache.match(rootUrl);
    if (cached) return cached;
    return (await caches.match(rootUrl)) || Response.error();
  }
};

const cacheFirstStatic = async (request) => {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return (await cache.match(request)) || Response.error();
  }
};

const staleWhileRevalidate = async (event, request) => {
  const cache = await caches.open(MEDIA_CACHE);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then(async (response) => {
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(networkPromise);
    return cached;
  }

  const response = await networkPromise;
  return response || Response.error();
};

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const staticCache = await caches.open(STATIC_CACHE);
    const pageCache = await caches.open(PAGE_CACHE);
    const rootUrl = resolveAsset('./');
    const urls = [...new Set([rootUrl, ...PRECACHE_ASSETS.map(resolveAsset)])];

    await Promise.all(urls.map(async (url) => {
      try {
        const response = await fetch(new Request(url, { cache: 'reload' }));
        if (!response || !response.ok) return;
        await staticCache.put(url, response.clone());
        if (url === rootUrl) {
          await pageCache.put(url, response.clone());
        }
      } catch {
        // A single failed precache item should not block the worker install.
      }
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([STATIC_CACHE, MEDIA_CACHE, PAGE_CACHE]);
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && !keep.has(key))
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE_PATH)) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(cacheFirstStatic(request));
    return;
  }

  // Images and the resume PDF are safe for cache storage; videos keep using
  // the browser's native media/range cache instead of the service worker.
  if (isMediaAsset(url)) {
    event.respondWith(staleWhileRevalidate(event, request));
  }
});
