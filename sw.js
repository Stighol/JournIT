// Gjør at JournIT virker uten nett.
// Appen prøver alltid nettet først, så endringer du legger på GitHub kommer
// inn av seg selv. Svarer ikke nettet, brukes kopien som ligger på telefonen.

const CACHE = 'journit-v1';
const FILER = [
  './', 'index.html', 'style.css', 'tema.js', 'db.js', 'laas.js', 'app.js',
  'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILER.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  // Rydder bare i JournIT sine egne kopier. Andre apper på samme
  // github.io-adresse (som LevelUP) skal være i fred.
  e.waitUntil(
    caches.keys()
      .then((navn) => Promise.all(
        navn.filter((n) => n.startsWith('journit-') && n !== CACHE).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

async function hent(foresporsel) {
  const cache = await caches.open(CACHE);
  const fraNett = fetch(foresporsel, { cache: 'no-cache' }).then(async (svar) => {
    if (svar.ok) await cache.put(foresporsel, svar.clone());
    return svar;
  });
  fraNett.catch(() => {});
  const lagret = await cache.match(foresporsel, { ignoreSearch: true });
  if (!lagret) return fraNett;

  // Venter høyst 2,5 sekunder på nettet før kopien brukes.
  const ventet = new Promise((ferdig) => setTimeout(() => ferdig(lagret), 2500));
  const nett = fraNett.then((svar) => (svar.ok ? svar : lagret), () => lagret);
  return Promise.race([nett, ventet]);
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(hent(e.request.mode === 'navigate' ? new Request('./') : e.request));
});
