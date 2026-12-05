const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'mammolingo:' + SCOPE + ':';
const CACHE = CACHE_PREFIX + 'v45';
const ASSETS=['./','./index.html','./analytics.js', './analytics.css', './404.html','./privacy.html','./terms.html','./styles.css','./app.js','./legal.js','./manifest.webmanifest','./icon.svg','./favicon-32.png','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./mammolingo-lockup.png'];
const shell = new Set(ASSETS.map(asset => new URL(asset, SCOPE).href));
self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(asset => new Request(asset, { cache: 'reload' })))).then(() => self.skipWaiting())
));

self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const cacheKey = url.href;
  const isShellAsset = shell.has(cacheKey);
  if (!isShellAsset && request.mode !== 'navigate') return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = isShellAsset ? await cache.match(cacheKey) : undefined;
    if (cached) return cached;

    let response;
    try {
      response = await fetch(request);
    } catch {
      return request.mode === 'navigate'
        ? (await cache.match('./index.html')) || Response.error()
        : Response.error();
    }
    if (isShellAsset && request.url === cacheKey && response.ok && !response.redirected) {
      await cache.put(cacheKey, response.clone()).catch(() => {});
    }
    return response;
  })());
});
