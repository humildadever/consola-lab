const V = 'consola-lab-v16';
const ASSETS = ['./', 'index.html', 'styles.css?v=16', 'content1.js?v=16', 'content2.js?v=16', 'content3.js?v=16', 'components.js?v=16', 'glossary.js?v=16', 'diagrams.js?v=16', 'tools.js?v=16', 'shop.js?v=16', 'material.js?v=16', 'files.js?v=16', 'tutor.js?v=16', 'app.js?v=16', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const font = /fontshare|googleapis|gstatic/.test(u.host);
  if (u.origin !== location.origin && !font) return;
  e.respondWith(fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: false }).then(m => m || caches.match(r, { ignoreSearch: true })).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
