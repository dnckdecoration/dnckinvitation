/**
 * Menyimpan berkas aplikasi di perangkat supaya halaman berikutnya terbuka seketika.
 * Kalau Anda mengubah berkas css atau js sendiri, ganti angka VERSI di bawah supaya pengunjung mendapat yang baru.
 */
const VERSI = '775fbb97';
const INTI = ["./","index.html","css/font.css","css/app.css","css/undangan.css","js/admin.js","js/api.js","js/app.js","js/ikon.js","js/katalog.js","js/klien.js","js/musik.js","js/tema.js","js/ui.js","js/undangan.js","aset/font/baloo-600.woff2","aset/font/baloo-700.woff2","aset/font/baloo-800.woff2","aset/font/cormorant-500.woff2","aset/font/cormorant-500i.woff2","aset/font/cormorant-600.woff2","aset/font/cormorant-700.woff2","aset/font/nunito-400.woff2","aset/font/nunito-600.woff2","aset/font/nunito-700.woff2","aset/font/nunito-800.woff2","aset/ikon.svg","manifest.webmanifest"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open('dnck-' + VERSI).then((c) => c.addAll(INTI.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('dnck-') && x !== 'dnck-' + VERSI && x !== 'dnck-foto').map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
const dariJaringan = async (req, nama) => { const c = await caches.open(nama); try { const r = await Promise.race([fetch(req), new Promise((_, t) => setTimeout(() => t(new Error('lama')), 4000))]); if (r.ok) c.put(req, r.clone()); return r; } catch (e) { return (await c.match(req)) || fetch(req); } };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; const dasar = new URL('./', location.href).pathname, p = u.pathname.slice(dasar.length);
  if (e.request.mode === 'navigate' || p === 'js/config.js' || p.startsWith('data/')) { e.respondWith(dariJaringan(e.request, 'dnck-' + VERSI)); return; }
  if (/^u\/[^/]+\/foto\//.test(p) || p.startsWith('aset/tema/')) { e.respondWith(caches.open('dnck-foto').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))); return; }
  e.respondWith(caches.open('dnck-' + VERSI).then(async (c) => (await c.match(e.request)) || fetch(e.request)));
});
