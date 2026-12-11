const CACHE = 'grisha-school-v267';
const ASSETS = ['./', './index.html', './manifest.webmanifest?v=86', './icon-192.png?v=86', './icon-512.png?v=86'];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(ASSETS.map(u => fetch(u, { cache: 'no-store' }).then(r => r && r.ok ? c.put(u, r) : null).catch(() => {})))
    ).catch(() => {}).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(r => {
        if (r && r.ok) {
          const cl = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, cl)).catch(() => {});
        }
        return r;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(cached => {
      const net = fetch(e.request).then(r => {
        if (r && r.ok) {
          const cl = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, cl)).catch(() => {});
        }
        return r;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
