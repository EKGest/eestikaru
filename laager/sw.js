// Äpi failid on telefonis olemas ka levita. Andmeid siia ei salvestata.
const NIMI = 'laager-27', FAILID = ['./', 'index.html', 'app.js', 'trenn.js', 'muutus.js', 'kardio.js', 'ymber.js', 'treener.js', 'seaded.js', 'stiil.css', 'archivo.woff2', 'manifest.webmanifest', 'ikoon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NIMI).then(c => c.addAll(FAILID.map(x => new Request(x, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('laager-') && x !== NIMI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
let aeglane = 0; // kuni selle ajani võetakse failid kohe telefonist, muidu ootaks iga fail eraldi 3 sekundit
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const vork = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(NIMI).then(c => c.put(e.request, k))); } return r; });
  e.waitUntil(vork.catch(() => {})); // hiline vastus jõuab ikka telefoni koopiasse
  const telefonist = () => caches.match(e.request, {ignoreSearch: true});
  // Nõrga leviga ei oodata lõputult: kui võrk 3 sekundiga ei vasta, avaneb telefonis olev koopia.
  const ooda = new Promise(ok => setTimeout(ok, Date.now() < aeglane ? 0 : 3000)).then(telefonist).then(r => { if (r) aeglane = Date.now() + 15000; return r || vork; });
  e.respondWith(Promise.race([vork, ooda]).catch(() => telefonist().then(r => r || Response.error())));
});
// Teade tuleb ilma sisuta, tekst valitakse kella järgi: hommik, pühapäeva kokkuvõte (kell 18-20) või hindamata trenn.
const teade = d => d.getHours() < 14 ? 'Kuidas enesetunne on? Pane hommik kirja.' : d.getDay() === 0 && d.getHours() < 20 ? 'Nädala kokkuvõte on valmis.' : 'Kuidas tänane trenn oli? Hinda ära.';
self.addEventListener('push', e => e.waitUntil(self.registration.showNotification('Päevalogi', {body: teade(new Date()), icon: 'ikoon-192.png', tag: 'paev'})));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({type: 'window'}).then(a => { const k = a.find(x => x.url.startsWith(self.registration.scope)); return k ? k.focus() : self.clients.openWindow('./'); })); });
