// Keeps recordings in this browser, so that a flight you have started once also works without a network.
import { VOICES, clipList } from './cast.js';

const BOX = 'seat14b.voices'; // the same name as in sw.js
const box = async () => { try { return await caches.open(BOX); } catch { return null; } }; // private windows may say no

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

/** Every recording of everybody, about eleven megabytes. told(done, all) is called after each one. */
export async function packEverybody(listOf, told) {
  const urls = [];
  for (const id of VOICES) {
    const { clips } = await listOf(id);
    for (const { file } of clipList(id)) if (clips[file]) urls.push(`/voice/${id}/${file}.mp3?v=${clips[file].v}`);
  }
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

/** Which takes there are now, as a short number. A new recording changes it. */
async function takes(listOf) {
  let n = 7;
  for (const id of VOICES) for (const { v } of Object.values((await listOf(id)).clips)) for (const c of v) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return String(n);
}

export const packedNow = async (listOf) => note.set(await takes(listOf));

/** Has everybody been packed already, and is that still what they sound like? */
export async function packed(listOf) {
  const was = note.get();
  if (!was) return false;
  const all = VOICES.reduce((n, id) => n + clipList(id).length, 0);
  return ((await (await box())?.keys().catch(() => []))?.length || 0) >= all && was === (await takes(listOf));
}
