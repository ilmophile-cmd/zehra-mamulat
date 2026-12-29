// Keeps a copy of the page on the phone so the app opens without internet.
// Online, the newest page is fetched first. Entries are not handled here.
const CACHE = 'zehra-mamulat-1';
const PAGE = self.registration.scope;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('zehra-mamulat-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), p = u.origin + u.pathname;
  if (e.request.mode === 'navigate' && (p === PAGE || p === PAGE + 'index.html')) e.respondWith(page(e));
});

// The network's page, or the kept copy if there is no answer within four seconds.
async function page(e) {
  const cache = await caches.open(CACHE);
  const net = fetch(e.request).then(async r => { if (r.ok) await cache.put(PAGE, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  const kept = await cache.match(PAGE);
  if (!kept) return net;
  return Promise.race([net.catch(() => kept), new Promise(res => setTimeout(() => res(kept), 4000))]);
}
