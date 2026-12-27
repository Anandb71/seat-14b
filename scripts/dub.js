// Dubs a film into other languages with the Dubbing API of Sarvam's Content Studio.
//
//   node scripts/dub.js <film.mp4> <folder> hi,ta,te [voices] [job=...]
//
// One job for all languages: make it, hand over the file, start it, wait, and fetch what came out, for each language
// hi.wav (the new voices over the sound of the film) and hi.vtt (what they say). voices is how many people speak in the film,
// and one too many is better than one too few, because then two of them share a voice. With job=... nothing is dubbed again,
// it only fetches that job once more. 40 rupees for a minute and a language, so this runs once for a film and never for a visitor.

import fs from 'node:fs';
import path from 'node:path';
import './env.js';

const AT = 'https://api.sarvam.ai/dubbing';
const FORMATS = { audio: 'wav', vtt: 'vtt' };
const [film, folder, languages, ...more] = process.argv.slice(2);
if (!film || !folder || !languages) { console.log('node scripts/dub.js <film.mp4> <folder> hi,ta,te [voices] [job=...]'); process.exit(1); }
const voices = Number(more.find((m) => /^\d+$/.test(m)) || 1);
const targets = languages.split(',').map((l) => `${l}-IN`); // here Odia is or-IN, for the voices of Bulbul it is od-IN
const sleep = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
const t0 = Date.now(), log = (...what) => console.log(`${Math.round((Date.now() - t0) / 1000)} s`.padStart(6), ...what);

/** One question to the Dubbing API. When it is busy or out of breath we ask again, when we are wrong we do not. */
async function dubbing(where, body) {
  for (let i = 1; ; i++) {
    const r = await fetch(AT + where, {
      method: body ? 'POST' : 'GET',
      headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, ...(body && { 'content-type': 'application/json' }) },
      ...(body && { body: JSON.stringify(body) }),
    }).catch((e) => ({ ok: false, status: 0, text: async () => e.message }));
    if (r.ok) return (await r.json()).data;
    const why = `${where} ${r.status} ${(await r.text()).slice(0, 300)}`;
    if (i > 4 || (r.status >= 400 && r.status < 500 && ![408, 429].includes(r.status))) throw new Error(why);
    await sleep(4 * i);
  }
}

let id = more.find((m) => m.startsWith('job='))?.slice(4);
if (!id) {
  const job = await dubbing('/jobs', { src_lang: 'en-IN', target_langs: targets, export_options: Object.keys(FORMATS), voice_cloning: true, num_speakers: voices, register: 'modern-colloquial', job_name: path.basename(film) });
  id = job.job_id;
  log('job', id);
  const up = await fetch(job.upload_url, { method: 'PUT', headers: { 'content-type': 'video/mp4', 'x-ms-blob-type': 'BlockBlob' }, body: fs.readFileSync(film) });
  if (!up.ok) throw new Error(`the film did not arrive: ${up.status}`);
  await dubbing(`/jobs/${id}/start`, {});
}

for (let last = ''; ; await sleep(10)) {
  const { status, progress, current_step_label: step, error_message: why } = await dubbing(`/jobs/${id}/live-status`);
  const now = [status, progress != null && `${progress}%`, step].filter(Boolean).join(' ');
  if (now !== last) log(now);
  last = now;
  if (['failed', 'deleted'].includes(status)) throw new Error(why || status);
  if (['completed', 'partial_failure'].includes(status)) break;
}

// completed means that everybody has been dubbed. The files are written after that, and each of them has its own status
fs.mkdirSync(folder, { recursive: true });
const want = new Set(targets.flatMap((t) => Object.keys(FORMATS).map((f) => `${t} ${f}`)));
for (let i = 0; want.size && i < 60; i++) {
  const { exports: ready = [] } = await dubbing(`/jobs/${id}/export-status?limit=100`);
  for (const { target_language: t, export_type: f, status, download_url: url } of ready) {
    if (!want.has(`${t} ${f}`) || !['completed', 'failed'].includes(status)) continue;
    want.delete(`${t} ${f}`);
    if (status === 'failed') { log(t, f, 'failed'); continue; }
    const file = path.join(folder, `${t.split('-')[0]}.${FORMATS[f]}`);
    fs.writeFileSync(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
    log(file);
  }
  if (want.size) await sleep(8);
}
if (want.size) { log('never came:', [...want].join(', ')); process.exit(1); }
