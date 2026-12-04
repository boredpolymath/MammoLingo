const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'mammolingo:' + SCOPE + ':';
const CACHE = CACHE_PREFIX + 'v43';
const ASSETS=['./','./index.html','./404.html','./privacy.html','./terms.html','./styles.css','./app.js','./legal.js','./manifest.webmanifest','./icon.svg','./favicon-32.png','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./mammolingo-lockup.png'];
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
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;

    let response;
    try {
      response = await fetch(request);
    } catch {
      return request.mode === 'navigate'
        ? (await cache.match('./index.html')) || Response.error()
        : Response.error();
    }
    if (response.ok && !response.redirected) {
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
