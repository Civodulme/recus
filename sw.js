// Permet à l'application de fonctionner sans Internet sur l'iPad.
// Stratégie : on prend la version en ligne si possible (pour recevoir les mises à jour),
// sinon la copie gardée dans l'iPad. Les données des patients ne passent jamais ici.
const CACHE = 'recus-202612050914';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icone-180.png', './icone-192.png', './icone-512.png'];

// « reload » / « no-cache » : on contourne la mémoire cache du navigateur (GitHub la garde 10 minutes)
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FICHIERS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const delai = new Promise((_, echec) => setTimeout(() => echec(new Error('délai')), 4000));
  e.respondWith(
    Promise.race([fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }), delai])
      .then((rep) => {
        if (rep && rep.ok) { const copie = rep.clone(); caches.open(CACHE).then((c) => c.put(req, copie)); }
        return rep;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })
        .then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
