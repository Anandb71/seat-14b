// Dubs a film into other languages with the Dubbing API of Sarvam's Content Studio.
// One job for all languages: make it, hand over the file, start it, wait, fetch what came out.
//
//   node scripts/dub.js <film.mp4> <folder> hi,ta,te [speakers] [job=dub_...]
//
// With job= it does not start a new one, it only fetches that one again.
// 40 rupees for each minute and language, so it runs once per film and never for a visitor.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import './env.js'

const AT = 'https://api.sarvam.ai/dubbing'
const [film, folder, langs, ...more] = process.argv.slice(2)
if (!film || !folder || !langs) { console.error('node scripts/dub.js <film.mp4> <folder> hi,ta,te [speakers] [job=...]'); process.exit(1) }
const speakers = Number(more.find(m => /^\d+$/.test(m)) || 1)
const again = (more.find(m => m.startsWith('job=')) || '').slice(4)
const targets = langs.split(',').map(l => `${l}-IN`)
const formats = ['video', 'audio', 'srt']
const sleep = ms => new Promise(r => setTimeout(r, ms))

async function call(path, body) {
  for (let i = 0; ; i++) {
    const r = await fetch(AT + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, ...(body ? { 'content-type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {})
    }).catch(e => ({ ok: false, status: 0, text: async () => e.message }))
    if (r.ok) return (await r.json()).data
    const said = (await r.text()).slice(0, 300)
    if (i >= 4 || (r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 408)) throw new Error(`${path} ${r.status} ${said}`)
    await sleep(4000 * (i + 1))
  }
}

let id = again
if (!id) {
  const job = await call('/jobs', {
    src_lang: 'en-IN', target_langs: targets, export_options: formats,
    voice_cloning: true, num_speakers: speakers, register: 'modern-colloquial', job_name: basename(film)
  })
  id = job.job_id
  console.log('job', id)
  const up = await fetch(job.upload_url, {
    method: 'PUT', headers: { 'content-type': 'video/mp4', 'x-ms-blob-type': 'BlockBlob' }, body: readFileSync(film)
  })
  if (!up.ok) throw new Error(`upload ${up.status} ${(await up.text()).slice(0, 200)}`)
  await call(`/jobs/${id}/start`, {})
}

const t0 = Date.now()
const since = () => `${Math.round((Date.now() - t0) / 1000)} s`
for (let last = ''; ;) {
  const j = await call(`/jobs/${id}/live-status`)
  const now = `${j.status} ${j.progress ?? ''}% ${j.current_step_label || ''}`
  if (now !== last) console.log(since(), now)
  last = now
  if (j.status === 'failed' || j.status === 'deleted') throw new Error(j.error_message || j.status)
  if (j.status === 'completed' || j.status === 'partial_failure') break
  await sleep(10000)
}

// "completed" means the dub is done, the files are still being written. Each of them has its own status.
mkdirSync(folder, { recursive: true })
const want = new Set(targets.flatMap(t => formats.map(f => `${t} ${f}`)))
while (want.size) {
  const { exports: all = [] } = await call(`/jobs/${id}/export-status?limit=100`)
  for (const e of all || []) {
    const key = `${e.target_language} ${e.export_type}`
    if (!want.has(key) || (e.status !== 'completed' && e.status !== 'failed')) continue
    want.delete(key)
    if (e.status === 'failed') { console.log(since(), key, 'failed'); continue }
    const r = await fetch(e.download_url)
    const to = join(folder, `${e.target_language.slice(0, 2)}.${{ video: 'mp4', audio: 'wav', srt: 'srt' }[e.export_type]}`)
    writeFileSync(to, Buffer.from(await r.arrayBuffer()))
    console.log(since(), key, to)
  }
  if (want.size) await sleep(8000)
}
if (!existsSync(folder)) process.exit(1)
