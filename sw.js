/* golf-app service worker a46a7a28a46c */
const CACHE = 'golf-a46a7a28a46c';
const PRECACHE = [
  "./assets/flowarrows-x7s4ADq0.js",
  "./assets/index-CY5S51dP.js",
  "./assets/index-wg0Lx9AY.css",
  "./assets/plus-jakarta-sans-latin-ext-wght-normal-DmpS2jIq.woff2",
  "./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2",
  "./assets/plus-jakarta-sans-vietnamese-wght-normal-qRpaaN48.woff2",
  "./assets/puttview-CrZxakvf.js",
  "./assets/view3d-D1nuGzX3.js",
  "./data/course.json",
  "./data/elev.bin",
  "./data/greens.json",
  "./data/hillshade.png",
  "./data/smooth.json",
  "./data/veikkola/course.json",
  "./data/veikkola/elev.bin",
  "./data/veikkola/hillshade.png",
  "./data/veikkola/smooth.json",
  "./icons/apple-touch-icon-152.png",
  "./icons/apple-touch-icon-167.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-256.png",
  "./icons/icon-32.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./voice/manifest.json",
  "./voice/pack.bin"
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const url of PRECACHE) {
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) throw new Error('Precache epäonnistui: ' + url + ' ' + res.status);
      await cache.put(url, res);
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function fromCache(request) {
  const hit = await caches.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.mode === 'navigate' || path.endsWith('/') || /\/index\.html$/i.test(path)) {
    return (await caches.match('./index.html')) || (await caches.match('./'));
  }
  return null;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await fromCache(req);
    if (cached) return cached;
    try {
      return await fetch(req);
    } catch (err) {
      const fallback = await fromCache(req);
      if (fallback) return fallback;
      throw err;
    }
  })());
});
