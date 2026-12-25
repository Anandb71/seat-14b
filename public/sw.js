// After one visit the app opens without a network, so it also works in airplane mode.
// Whenever there is a network, fresh files win. A recording never changes under the same address (see record.js),
// so there a kept one is as good as a new one. Nothing you say or type ever goes through here.
const SHELL = 'seat14b.shell';
const VOICES = 'seat14b.voices'; // filled by js/pack.js
const FILES = [
  '/', '/style.css', '/manifest.webmanifest', '/plane.svg', '/icon.svg', '/icon-192.png', '/icon-512.png', '/icon-mask.png', '/apple-touch-icon.png',
  '/fonts/b612mono.woff2', '/fonts/b612mono-bold.woff2', '/fonts/kalam.woff2', '/fonts/kalam-bold.woff2', '/fonts/kavivanar.woff2', '/fonts/chilanka.woff2',
  ...['belly', 'breath', 'care', 'cast', 'count', 'director', 'felt', 'ink', 'landing', 'log', 'logbook', 'main', 'mic', 'pack', 'paper', 'passenger', 'scene', 'sound', 'state', 'stub', 'talk', 'ticket', 'tilt'].map((f) => `/js/${f}.js`),
  ...['murugan', 'iqbal', 'leela', 'naina', 'crew'].flatMap((who) => [`/js/cast/${who}.js`, `/voice/${who}.json`]),
];

addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(clients.claim()));

addEventListener('fetch', (e) => {
  const { pathname, origin } = new URL(e.request.url);
  if (e.request.method !== 'GET' || origin !== location.origin || pathname.startsWith('/api/')) return;
  e.respondWith(pathname.endsWith('.mp3') ? voice(e.request) : fresh(e.request, e.request.mode === 'navigate' ? '/' : pathname));
});

async function fresh(request, name) {
  try {
    const r = await fetch(request);
    if (r.ok && FILES.includes(name)) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(name, copy)).catch(() => {}); }
    return r;
  } catch (e) {
    const kept = await caches.match(name);
    if (kept) return kept;
    throw e;
  }
}

async function voice(request) {
  const kept = await caches.open(VOICES).then((c) => c.match(request)).catch(() => {});
  if (kept) return kept;
  try { return await fetch(request); } catch (e) {
    const older = await caches.open(VOICES).then((c) => c.match(request, { ignoreSearch: true })).catch(() => {}); // an older take is better than silence
    if (older) return older;
    throw e;
  }
}
