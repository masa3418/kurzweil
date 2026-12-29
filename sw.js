'use strict';
// ---------------------------------------------------------------------------
// Service Worker – nur für die Online-Fassung auf GitHub Pages (installierbare App, Start ohne Internet).
// Nicht Teil des Releases (tools/pack.js lässt ihn weg). Angemeldet in app.js, nur über https bzw. localhost.
//
// Strategie „erst das Netz, dann der Zwischenspeicher“ (erprobt in Archipel): Online kommt immer die aktuelle Fassung.
// Dafür fragt fromNet jedes Mal beim Server nach, und askFirst verhindert, dass der Browser beim Neuladen zur frischen
// Seite alte Skripte aus seinem Arbeitsspeicher nimmt (GitHub Pages erlaubt sonst 10 Minuten Wiederverwendung).
// ---------------------------------------------------------------------------
const CACHE = 'kurzweil-v1';
const CORE = ['./', 'index.html', 'favicon.svg', 'manifest.webmanifest',
  'js/data.js', 'js/toene.js', 'js/sfx.js', 'js/feier.js', 'js/minen-regeln.js', 'js/solitaer-regeln.js', 'js/sudoku-regeln.js',
  'js/doppelt-regeln.js', 'js/schiffe-regeln.js', 'js/schlange-regeln.js',
  'js/farbcode-regeln.js', 'js/paare-regeln.js', 'js/schatz-regeln.js', 'js/bilder-regeln.js', 'js/wuerfel-regeln.js', 'js/rennen-regeln.js', 'js/golf-regeln.js', 'js/maumau-regeln.js', 'js/stellwerk-regeln.js',
  'js/woerter.js', 'js/wortnetz.js', 'js/kreuzwort-regeln.js', 'js/gitter-regeln.js', 'js/licht-regeln.js',
  'js/minen.js', 'js/solitaer.js', 'js/sudoku.js', 'js/doppelt.js', 'js/schiffe.js', 'js/schlange.js',
  'js/farbcode.js', 'js/paare.js', 'js/schatz.js', 'js/bilder.js', 'js/wuerfel.js', 'js/rennen.js', 'js/golf.js', 'js/maumau.js', 'js/stellwerk.js',
  'js/kreuzwort.js', 'js/gitter.js', 'js/licht.js', 'js/vorspieler.js', 'js/kino.js', 'js/app.js'];

// Wird nur auf Wunsch geladen: nicht vorab holen, aber behalten, wenn es einmal da ist
const OPTIONAL = ['js/musik.js'];

const fromNet = req => req.mode === 'navigate'
  ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
  : fetch(req, { cache: 'no-cache' });
const askFirst = res => {
  const h = new Headers(res.headers);
  h.set('Cache-Control', 'no-cache');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' }))))
    .catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Nur eigene alte Zwischenspeicher löschen – auf GitHub Pages teilen sich alle Projekte eines Kontos den Speicher
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('kurzweil-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => caches.open(CACHE))
    .then(c => c.keys().then(reqs => Promise.all(reqs
      .filter(r => { const p = new URL(r.url).pathname, i = p.lastIndexOf('/js/'); return i >= 0 && p.endsWith('.js') && ![...CORE, ...OPTIONAL].includes(p.slice(i + 1)); })
      .map(r => c.delete(r)))))
    .catch(() => {})
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (/\/(docs|tools)\//.test(url.pathname) || req.headers.has('range')) return;
  e.respondWith(
    fromNet(req).then(res => {
      if (!res.ok) return res;
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}));
      return askFirst(res);
    }).catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })
      .then(hit => hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()))))
  );
});
