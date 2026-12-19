// Cache hors ligne du Carnet de tir (version bb12377aee)
const CACHE = 'carnet-tir-bb12377aee';
const FILES = [
  './',
  './app.js',
  './apple-touch-icon.png',
  './arcs.js',
  './arrows.js',
  './autocal.js',
  './canard.png',
  './cloud.js',
  './concours.js',
  './defis.js',
  './duck.js',
  './editor.js',
  './figures.js',
  './fonts.css',
  './fonts/barlow-condensed-latin-600-normal.woff2',
  './fonts/barlow-condensed-latin-700-normal.woff2',
  './fonts/barlow-condensed-latin-ext-600-normal.woff2',
  './fonts/barlow-condensed-latin-ext-700-normal.woff2',
  './fonts/barlow-latin-400-normal.woff2',
  './fonts/barlow-latin-500-normal.woff2',
  './fonts/barlow-latin-600-normal.woff2',
  './fonts/barlow-latin-ext-400-normal.woff2',
  './fonts/barlow-latin-ext-500-normal.woff2',
  './fonts/barlow-latin-ext-600-normal.woff2',
  './fonts/bebas-neue-latin-400-normal.woff2',
  './fonts/bebas-neue-latin-ext-400-normal.woff2',
  './home.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './index.html',
  './logo-lacuzon.png',
  './manifest.webmanifest',
  './manual.js',
  './rules.js',
  './score.js',
  './sessions.js',
  './store.js',
  './styles.css',
  './timer.js',
  './util.js',
  './videos.js',
  './watch.js'
];
self.addEventListener('install', e => {
  // cache: 'reload' : on prend toujours les fichiers frais du serveur, pas une copie gardée par le navigateur
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
