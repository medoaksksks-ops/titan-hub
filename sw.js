/* TITAN HUB service worker v3 (push) — إشعارات المتصفح + تخزين الموقع عشان يفتح من غير نت */
const CACHE = 'titan-hub-v8';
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
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil((async () => {
    const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (!d.force && l.some(c => c.visibilityState === 'visible')) return;   // الموقع قدامه: البانر جوه الصفحة بيعرض
    await self.registration.showNotification(d.title || 'ماي شات', { body: d.body || 'عندك رسالة جديدة', icon: '/icon-192.png', badge: '/icon-192.png', tag: d.tag || 'chat', renotify: true, dir: 'rtl', lang: 'ar', requireInteraction: !!d.call, vibrate: d.call ? [400, 200, 400, 200, 400, 200, 400] : undefined, data: { go: /^#\/[\w\/-]*$/.test(d.go || '') ? d.go : '' } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const go = (e.notification.data && e.notification.data.go) || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    if (l.length) { const c = l[0]; if (go) c.postMessage({ titanGo: go }); return c.focus(); }
    return self.clients.openWindow('/' + (go ? '?go=' + encodeURIComponent(go) : ''));
  }));
});
