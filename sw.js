// Targit service worker.
// App shell: served from cache at once, refreshed from the network in the background
// (stale-while-revalidate). When a refreshed file differs, open pages are told so they can offer a reload.
const CACHE = 'targit-v2';
const SCOPE = new URL('./', self.location).href;
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// A marker in the cache survives until the page has loaded and can ask; a message alone may arrive too early.
const notify = async () => {
  const c = await caches.open(CACHE);
  await c.put(SCOPE + '__updated', new Response('1'));
  (await self.clients.matchAll({ type: 'window' })).forEach((cl) => cl.postMessage('targit-updated'));
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co')) return; // sync API: never cache
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (font) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res;
    })));
    return;
  }
  if (url.origin !== location.origin || url.pathname.endsWith('/sw.js')) return;
  const key = req.mode === 'navigate' ? SCOPE : req.url.split('?')[0];
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    const old = hit && hit.clone(); // clone now: the page consumes hit's body once it is returned
    // A navigate-mode Request cannot be re-sent with options, so fetch the cache key by URL.
    const fresh = fetch(key, { cache: 'no-cache', credentials: 'same-origin' }).then(async (res) => {
      if (res.ok && res.type === 'basic') {
        if (old && /\.(html|js|webmanifest)$|\/$/.test(key)) {
          const [a, b] = await Promise.all([old.text(), res.clone().text()]);
          if (a !== b) notify();
        }
        await cache.put(key, res.clone());
      }
      return res;
    });
    if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
    try { return await fresh; } catch { return (await cache.match(SCOPE)) || Response.error(); }
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const w = list[0];
    return w ? w.focus() : self.clients.openWindow('./#/hom-nay');
  }));
});
