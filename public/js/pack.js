// Keeps recordings in this browser, so that a flight you have started once also works without a network.
import { clipList } from './cast.js';

const BOX = 'seat14b.voices'; // the same names as in sw.js
const WORDS = 'seat14b.words';
const box = async () => { try { return await caches.open(BOX); } catch { return null; } }; // private windows may say no

let ours;
/** sw.js opens the app without a network and rings when the page is closed. Asking for it once is enough. */
export const worker = () => (ours ??= navigator.serviceWorker?.register('/sw.js').catch(() => { ours = undefined; }));

/** On the first visit nobody is there yet to keep what the page fetches, and without its words a dub is silent next time. */
export async function keepWords(url) {
  if (navigator.serviceWorker?.controller) return; // it keeps them itself
  try { const words = await caches.open(WORDS); if (!(await words.match(url))) await words.add(url); } catch {} // private windows may say no
}

/** Fetches one recording and keeps a copy. The kept copy wins next time, because an address never changes its sound. */
export async function recordingOf(url, { must = false } = {}) {
  const kept = await box();
  const had = await kept?.match(url).catch(() => {});
  if (had) return had.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  if (kept && !r.headers.get('X-Older-Take')) { // only one take of a line is kept, and a full phone is no reason to stay silent
    const keeping = kept.put(url, r.clone()).then(() => older(kept, url));
    if (must) await keeping; else keeping.catch(() => {});
  } else if (must) throw new Error('not kept');
  return r.arrayBuffer();
}

/** Throws away the other takes of the same line. */
async function older(kept, url) {
  for (const k of await kept.keys(url, { ignoreSearch: true })) if (!k.url.endsWith(url)) await kept.delete(k);
}

/** Every recording of everybody, about ten megabytes. names is who, see tapes() in cast.js. told(done, all) is called after each one. */
export async function packEverybody(listOf, names, told) {
  worker(); // recordings alone do not open a page
  const urls = [];
  for (const id of names) {
    const { clips } = await listOf(id);
    for (const { file } of clipList(id)) if (clips[file]) urls.push(`/voice/${id}/${file}.mp3?v=${clips[file].v}`);
  }
  const dubs = names.filter((id) => id.includes('.')); // what the shell of the app does not bring along
  if (dubs.length) await (await caches.open(WORDS)).addAll([...dubs.map((id) => `/voice/${id}.json`), ...(dubs[0].endsWith('.en') ? [] : [`/js/cast/tongues/${dubs[0].split('.')[1]}.js`])]);
  if (!urls.length || !(await box())) throw new Error('nothing to pack, or nowhere to put it');
  navigator.storage?.persist?.().catch(() => {});
  let i = 0;
  let done = 0;
  let lost = null;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < urls.length && !lost) { try { await recordingOf(urls[i++], { must: true }); told(++done, urls.length); } catch (e) { lost = e; } }
  }));
  if (lost) throw lost;
}

const FLAG = 'seat14b.packed';
const note = { get: () => { try { return localStorage.getItem(FLAG); } catch { return null; } }, set: (v) => { try { localStorage.setItem(FLAG, v); } catch {} } };

/** Which takes there are now, as a short number. A new recording changes it, and so does another language. */
async function takes(listOf, names) {
  let n = 7;
  for (const id of names) for (const { v } of Object.values((await listOf(id)).clips)) for (const c of v) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return String(n);
}

export const packedNow = async (listOf, names) => note.set(await takes(listOf, names));

/** Has everybody been packed already, and is that still what they sound like? */
export async function packed(listOf, names) {
  const was = note.get();
  if (!was) return false;
  const all = names.reduce((n, id) => n + clipList(id).length, 0);
  return ((await (await box())?.keys().catch(() => []))?.length || 0) >= all && was === (await takes(listOf, names));
}
