// Äpi failid on telefonis olemas ka levita. Andmeid siia ei salvestata.
const NIMI = 'laager-11', FAILID = ['./', 'index.html', 'app.js', 'trenn.js', 'seaded.js', 'stiil.css', 'archivo.woff2', 'manifest.webmanifest', 'ikoon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NIMI).then(c => c.addAll(FAILID)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('laager-') && x !== NIMI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(NIMI).then(c => c.put(e.request, k))); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Päevalogi', {body: new Date().getHours() < 14 ? 'Kuidas enesetunne on? Pane hommik kirja.' : 'Kuidas tänane trenn oli? Hinda ära.', icon: 'ikoon-192.png', tag: 'paev'})));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({type: 'window'}).then(a => { const k = a.find(x => x.url.startsWith(self.registration.scope)); return k ? k.focus() : self.clients.openWindow('./'); })); });
