/* TITAN HUB service worker v2 — إشعارات المتصفح + تخزين الموقع عشان يفتح من غير نت */
const CACHE = 'titan-hub-v3';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('/', { cache: 'reload' }))).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('titan-hub-')) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  const same = u.origin === self.location.origin, font = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)$/.test(u.hostname);
  if (!same && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(r.mode === 'navigate' ? new Request(r, { cache: 'no-store' }) : r);
      if (res && (res.status === 200 || res.type === 'opaque')) c.put(r.mode === 'navigate' ? '/' : r, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await c.match(r.mode === 'navigate' ? '/' : r, { ignoreSearch: false }) || await c.match(r);
      if (hit) return hit;
      if (r.mode === 'navigate') { const h = await c.match('/'); if (h) return h; }
      throw err;
    }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { if (l.length) return l[0].focus(); return self.clients.openWindow('/'); }));
});
