/* Bingo Na! offline cache. The page is asked for with no-store so the browser's own 10-minute
   copy can never serve an old version after an update.
   The page itself is fetched fresh when there is internet;
   the voice clips, font and images are kept so a game still runs when the signal drops. */
const V = 'bingo-na-v4';
const CORE = ['./', 'index.html', 'icon.svg', 'vendor/qrcode.js', 'vendor/supabase.js', 'fonts/fredoka.woff2', 'img/techsocials-white.svg', 'img/cebuexpress-white.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, { cache: 'no-store' }).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put('index.html', cp)); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  if (r.url.endsWith('.json')) { e.respondWith(fetch(r.url, { cache: 'no-store' }).catch(() => caches.match(r))); return; }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.status === 200) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  })));
});
