// After one visit the app opens without a network, so it also works in airplane mode.
// Whenever the network answers, fresh files win. A recording never changes under the same address (see record.js),
// so there a kept one is as good as a new one. Nothing you say or type ever goes through here.
const VOICES = 'seat14b.voices'; // filled by js/pack.js
const WORDS = 'seat14b.words'; // the dubs. Everybody only needs one of them, so each is kept the first time somebody picks it
const BELL = 'seat14b.bell'; // what is said when somebody rings although the page is closed, filled by js/bell.js
const FILES = [
  '/', '/style.css', '/manifest.webmanifest', '/plane.svg', '/icon.svg', '/icon-192.png', '/icon-512.png', '/icon-mask.png', '/apple-touch-icon.png', '/badge.png',
  '/fonts/b612mono.woff2', '/fonts/b612mono-bold.woff2', '/fonts/kalam.woff2', '/fonts/kalam-bold.woff2', '/fonts/kavivanar.woff2', '/fonts/chilanka.woff2',
  ...['ta', 'ml', 'bn', 'gu', 'pa', 'or', 'te', 'kn'].map((t) => `/fonts/name-${t}.woff2`),
  ...['bell', 'belly', 'breath', 'care', 'carry', 'cast', 'count', 'director', 'doctor', 'ear', 'felt', 'figures', 'ink', 'landing', 'line', 'log', 'logbook', 'main', 'mic', 'moves', 'nights', 'pack', 'paper', 'passenger', 'plan', 'print', 'ring', 'sample', 'scene', 'sound', 'square', 'state', 'stub', 'talk', 'ticket', 'tilt', 'tongue', 'way', 'went'].map((f) => `/js/${f}.js`),
  ...['murugan', 'iqbal', 'leela', 'naina', 'crew'].flatMap((who) => [`/js/cast/${who}.js`, `/voice/${who}.json`]),
];

const LATER = /^\/(js\/cast\/tongues\/\w+\.js|voice\/\w+\.\w+\.json|fonts\/(atma|farsan|baloo-paaji|baloo-bhaina|akaya-telivigala|akaya-kanadaka)\.woff2)$/;

// changes with every file on the list, see scripts/stamp.js. A new stamp is how a browser learns that there is a new version
const STAMP = 'b35ba0fc4b';
const SHELL = `seat14b.shell.${STAMP}`;

// All files of one version or none. Half an old app and half a new one is no app
addEventListener('install', (e) => e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((names) => Promise.all(names.filter((n) => n.startsWith('seat14b.shell') && n !== SHELL).map((n) => caches.delete(n)))).then(() => clients.claim())));

let quiet = 0; // until then the network does not answer, and everything comes from what we kept

addEventListener('fetch', (e) => {
  const { pathname, origin } = new URL(e.request.url);
  if (e.request.method !== 'GET' || origin !== location.origin) return;
  if (pathname.endsWith('.mp3')) e.respondWith(voice(e.request));
  else if (FILES.includes(pathname)) e.respondWith(file(e.request, pathname));
  else if (LATER.test(pathname)) e.respondWith(words(e.request));
});

/** The words of a dub, fresh from the network or the way they were last time. They are only words, so an older set does no harm. */
async function words(request) {
  const box = await caches.open(WORDS).catch(() => null);
  try {
    const r = await fetch(request);
    if (r.ok) await box?.put(request, r.clone()).catch(() => {});
    return r;
  } catch (e) {
    const kept = await box?.match(request);
    if (!kept) throw e;
    return kept;
  }
}

/** Fresh from the network. But if that has not said a word after three seconds, the page opens from what we kept. */
async function file(request, name) {
  const kept = async () => (await caches.open(SHELL)).match(name);
  if (Date.now() < quiet) { const k = await kept(); if (k) return k; }
  let bell;
  try {
    const late = request.mode === 'navigate' ? new Promise((_, no) => { bell = setTimeout(() => no(new Error('no answer')), 3000); }) : new Promise(() => {});
    return await Promise.race([fetch(request), late]);
  } catch (e) {
    const k = await kept();
    if (!k) throw e;
    if (request.mode === 'navigate') quiet = Date.now() + 20000; // the rest of the page from the same set
    return k;
  } finally { clearTimeout(bell); }
}

async function voice(request) {
  const box = await caches.open(VOICES).catch(() => null);
  const kept = await box?.match(request);
  if (kept) return kept;
  try { return await fetch(request); } catch (e) {
    const older = await box?.match(request, { ignoreSearch: true }); // an older take is better than silence
    if (!older) throw e;
    return new Response(older.body, { headers: { 'Content-Type': 'audio/mpeg', 'X-Older-Take': '1' } }); // so that nobody keeps it under the new address
  }
}

/** Somebody has knocked, see js/bell.js. The knock is empty, and what it means lies in the box. When the page is in front of you it rings by itself, and what has been said is not said twice. */
addEventListener('push', (e) => e.waitUntil((async () => {
  const now = Date.now(), box = await caches.open(BELL), notes = (await (await box.match('/bell'))?.json().catch(() => null)) || [];
  const n = notes.filter((x) => x.at - 6e4 < now && now < x.until && !x.said).sort((a, b) => a.at - b.at).at(-1);
  if (!n) return;
  if (!n.trial && (await clients.matchAll({ type: 'window', includeUncontrolled: true })).some((c) => c.visibilityState === 'visible')) return;
  n.said = true;
  await box.put('/bell', new Response(JSON.stringify(notes), { headers: { 'Content-Type': 'application/json' } }));
  await registration.showNotification(n.title, {
    body: n.text, lang: n.lang, icon: n.face || '/icon-192.png', badge: '/badge.png', tag: n.ring ? 'ring' : 'asks', data: n.go, requireInteraction: Boolean(n.ring),
    ...(n.ring && { vibrate: [400, 200, 400, 1600, 400, 200, 400], actions: [{ action: 'yes', title: n.yes }, { action: 'no', title: n.no }] }),
  });
})()));

addEventListener('notificationclick', (e) => {
  e.notification.close();
  if (e.action === 'no') return;
  const go = e.notification.data;
  e.waitUntil((async () => {
    const page = (await clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => new URL(c.url).pathname === '/');
    if (!page) return clients.openWindow(go);
    await page.focus();
    page.postMessage({ go });
  })());
});
