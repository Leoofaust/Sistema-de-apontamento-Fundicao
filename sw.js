/* ==========================================================================
   sw.js — Service worker (permite instalar como aplicativo)
   Estratégia: rede primeiro, com cópia guardada como reserva se estiver sem internet.
   Só arquivos do próprio site são guardados; o banco (Supabase) e as fontes nunca passam por aqui.
   ========================================================================== */
const CACHE = 'turno-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'img/icon-192.png', 'img/logo.png'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k != CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method != 'GET' || u.origin != location.origin) return;
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) {
          const cp = res.clone();
          caches.open(CACHE).then(c => c.put(r, cp));
        }
        return res;
      })
      .catch(() => caches.match(r).then(m => m || (r.mode == 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
