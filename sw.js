// Guarda la app vacía para que abra sin internet. Los datos cifrados no pasan por aquí.
const CAJA = 'miadn-v1', ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('miadn-') && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const clave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CAJA).then(async c => {
    const red = fetch(e.request).then(r => { if (r.ok) return c.put(clave, r.clone()).then(() => r); return r; });
    const g = await c.match(clave);
    if (g) { e.waitUntil(red.catch(() => {})); return g; }
    return red;
  }));
});
