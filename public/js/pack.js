// Keeps recordings in this browser, so that a flight you have started once also works without a network.
import { CAST_IDS, clipList } from './cast.js';

const VOICES = 'seat14b.voices'; // the same name as in sw.js
const box = async () => { try { return await caches.open(VOICES); } catch { return null; } }; // private windows may say no

/** Fetches one recording and keeps a copy. The kept copy wins next time, because an address never changes its sound. */
export async function recordingOf(url) {
  const kept = await box();
  const had = await kept?.match(url).catch(() => {});
  if (had) return had.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  if (kept) { // only one take of a line is kept, and a full phone is no reason to stay silent
    const copy = r.clone();
    kept.delete(url, { ignoreSearch: true }).then(() => kept.put(url, copy)).catch(() => {});
  }
  return r.arrayBuffer();
}

/** Every recording of everybody, about eleven megabytes. told(done, all) is called after each one. */
export async function packEverybody(listOf, told) {
  const urls = [];
  for (const id of CAST_IDS) {
    const { clips } = await listOf(id);
    for (const { file } of clipList(id)) if (clips[file]) urls.push(`/voice/${id}/${file}.mp3?v=${clips[file].v}`);
  }
  if (!urls.length || !(await box())) throw new Error('nothing to pack, or nowhere to put it');
  navigator.storage?.persist?.().catch(() => {});
  let i = 0;
  let done = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < urls.length) { await recordingOf(urls[i++]); told(++done, urls.length); } }));
}

/** Has everybody been packed already? */
export async function packed() {
  const all = CAST_IDS.reduce((n, id) => n + clipList(id).length, 0);
  return ((await (await box())?.keys().catch(() => []))?.length || 0) >= all;
}
