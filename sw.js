// Service worker: l'app funziona offline. Prima prova la rete (così gli aggiornamenti arrivano subito),
// se non c'è connessione usa la copia salvata.
const CACHE = 'frigo-v3';
const ASSETS = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // Gestisce solo il nostro sito e la libreria di scansione; le richieste a Open Food Facts passano dirette.
  if (u.origin !== location.origin && !/(^|\.)(jsdelivr\.net|unpkg\.com)$/.test(u.hostname)) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
