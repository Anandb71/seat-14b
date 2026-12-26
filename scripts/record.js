// The recording studio. Performs every line of every passenger, listens back to each take, keeps the best one.
//
//   SARVAM_API_KEY=... node scripts/record.js            all passengers, only what is missing or changed
//   node scripts/record.js murugan --force               one passenger from scratch
//   node scripts/record.js leela --only=relief,2/wake    a few lines, or --only=3 for a whole flight
//   node scripts/record.js naina --whispers              another try for hushed lines that are only soft talking
//   node scripts/record.js murugan.bn                     the dubs. bn alone is everybody who has to be dubbed into Bengali
//   node scripts/record.js iqbal --take=relief:2,2/wake:1  use another take that is already in .takes/, nothing new is spoken
//   node scripts/record.js bn --repack                   the same takes once more, trimmed, levelled and packed. Nothing is spoken
//   node scripts/record.js bn --weigh                    only measure again how loud each recording has to be played
//
// Needs ffmpeg and a key. Lines whose words, voice and mood have not changed are left alone. The recordings that ship
// with the project are acted, so without acting directions (TTS_DIRECTIONS) nothing is replaced unless you add --flat.
// Raw takes stay in .takes/ (git ignored).

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import './env.js';
import { CAST, CREW, EAR, LEVEL, MOODS, TONGUES, clipList, tapes } from '../public/js/cast.js';
import { lift } from '../public/js/sound.js';
import '../lib/tongues.js'; // the words of all dubs
import { say, hear, script, directions } from '../lib/sarvam.js';
import { measure, readWav, sameWords } from '../lib/acoustics.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const force = args.includes('--force');
const whispers = args.includes('--whispers');
const repack = args.includes('--repack');
const weigh = args.includes('--weigh');
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const chosen = new Map((args.find((a) => a.startsWith('--take='))?.slice(7).split(',') || []).map((x) => [x.slice(0, x.lastIndexOf(':')), Number(x.slice(x.lastIndexOf(':') + 1))]));
const TAPES = [...new Set(['', ...Object.keys(TONGUES)].flatMap(tapes))];
const ids = args.flatMap((a) => (Object.hasOwn(TONGUES, a) ? tapes(a).filter((t) => t.endsWith(`.${a}`)) : TAPES.includes(a) ? [a] : []));
const strange = args.filter((a) => !TAPES.includes(a) && !Object.hasOwn(TONGUES, a) && !['--force', '--flat', '--whispers', '--repack', '--weigh'].includes(a) && !/^--only=./.test(a) && !/^--take=(.+:\d+,?)+$/.test(a));
if (strange.length) {
  console.error(`I do not know "${strange.join('", "')}". People: ${tapes('').join(', ')}, and dubs like murugan.bn or bn. Options: --force, --flat, --whispers, --repack, --weigh, --only=a,b, --take=a:2. Nothing was changed.`);
  process.exit(1);
}
const TAKES = { fear: 3, shaky: 3, unsure: 2, relief: 4, plain: 2, warm: 2, laugh: 3, hush: 3 };
const WHISPER = 0.4; // a real whisper has a clear pitch in less than this share of it

/** How well a take fits its mood. Words come first: a beautiful take of the wrong sentence is useless. */
function score(mood, m, match, secs) {
  let s = match >= 0.86 ? 10 : match * 6;
  const lead = m.voicedFrom - m.start; // breath or laughter before the first voiced sound
  if (mood === 'fear' || mood === 'shaky') s += m.db / 12 + m.f0 / 160 + m.rate / 25;
  if (mood === 'hush') s += -m.db / 9 - m.voiced * 1.6 - m.rate / 25 + (m.voiced < WHISPER ? 2 : 0);
  if (mood === 'relief') s += Math.min(lead, 1.2) * 1.8;
  if (mood === 'laugh') s += Math.min(secs, 3.6) * 0.5;
  if (mood === 'plain' || mood === 'warm' || mood === 'unsure') s += -Math.abs(m.db + 15) / 10;
  if (secs > 4.6) s -= (secs - 4.6) * 1.5;
  return s;
}

function firstVoiced(buf) {
  const { x, rate } = readWav(buf);
  const hop = Math.round(rate * 0.02);
  for (let i = 0; i + hop * 2 < x.length; i += hop) {
    let zc = 0;
    let e = 0;
    for (let k = 1; k < hop * 2; k++) { e += x[i + k] ** 2; if (x[i + k] * x[i + k - 1] < 0) zc++; }
    if (e / hop / 2 > 0.0012 && zc / (0.04 * 1000) < 2.6) return (i / rate);
  }
  return 0;
}

function finish(buf, m, mood, out, size) {
  const { x, rate } = readWav(buf);
  const a = Math.max(0, Math.round((m.start - 0.04) * rate));
  const b = Math.min(x.length, Math.round((m.end + 0.12) * rate));
  const gain = 10 ** ((LEVEL[mood] - m.db) / 20);
  const n = b - a;
  const pcm = Buffer.alloc(n * 2);
  const fade = Math.round(rate * 0.012);
  for (let i = 0; i < n; i++) {
    let v = x[a + i] * gain;
    v = Math.abs(v) > 0.8 ? Math.sign(v) * (0.8 + 0.18 * Math.tanh((Math.abs(v) - 0.8) / 0.18)) : v;
    v *= Math.min(1, i / fade, (n - i) / (fade * 4));
    pcm.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', 'pipe:0', '-codec:a', 'libmp3lame', ...size, '-f', 'mp3', `${out}.part`], { input: pcm });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
  fs.renameSync(`${out}.part`, out);
  return +(n / rate).toFixed(2);
}

/** How much louder a finished recording has to be played, in dB, so that it is right on headphones and on a laptop, see lift(). */
function up(file, mood) {
  const { stdout, status, stderr } = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', '24000', 'pipe:1'], { maxBuffer: 1 << 26 });
  if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
  return +lift(new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.length)), 24000, EAR[mood]).toFixed(1);
}

/** Changes when the words, the voice or the mood change, and not when the model behind them does. */
export const signature = (c, voice) => crypto.createHash('sha1').update(JSON.stringify([c.text, c.mood, voice])).digest('hex').slice(0, 10);

/** A new take gets a new address, so browsers may keep recordings for ever and still never play an old one. */
const address = (file) => crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 8);

async function pool(jobs, size, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < jobs.length) await fn(jobs[i++]); }));
}

if (!process.env.SARVAM_API_KEY && !repack && !weigh) {
  console.error('Recording needs SARVAM_API_KEY. Nothing was changed.');
  process.exit(1);
}

for (const id of ids.length ? ids : TAPES) {
  const [name, tongue] = id.split('.');
  const who = name === 'crew' ? CREW : CAST[name];
  const lang = tongue ? TONGUES[tongue].lang : who.lang;
  const label = tongue ? `${who.name} in ${TONGUES[tongue].langName}` : who.name;
  const size = tongue ? ['-q:a', '8'] : ['-b:a', '64k']; // forty dubs have to fit onto a free host. That is about 36 kbit/s, and closer to the raw take than a steady 40
  const dir = path.join(ROOT, 'public/voice', id);
  const raw = path.join(ROOT, '.takes', id);
  for (const d of [dir, raw]) for (const n of name === 'crew' ? [''] : ['', '2', '3']) fs.mkdirSync(path.join(d, n), { recursive: true });
  const mf = path.join(ROOT, 'public/voice', `${id}.json`);
  const old = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : { clips: {} };
  const clips = {};
  let chars = 0;
  const jobs = [];
  const all = clipList(id);
  const said = new Set(all.map((c) => c.file));
  // the list is written after every line, so stopping half way never leaves it wrong about a file
  const save = () => fs.writeFileSync(mf, JSON.stringify({ voice: who.voice.speaker, acted: Object.keys(directions()).length > 0 || (!!old.acted && !args.includes('--flat')), clips: Object.fromEntries([...said].filter((f) => (clips[f] || old.clips[f]) && fs.existsSync(path.join(dir, `${f}.mp3`))).map((f) => [f, { ...(clips[f] || old.clips[f]), v: address(path.join(dir, `${f}.mp3`)) }])) }, null, 1) + '\n');
  if (repack || weigh) { // neither needs a key
    let n = 0;
    for (const c of all) {
      const file = path.join(dir, `${c.file}.mp3`);
      const take = path.join(raw, `${c.file}.${old.clips[c.file]?.take}.wav`);
      if (!old.clips[c.file] || !fs.existsSync(repack ? take : file)) continue;
      if (repack) { const audio = fs.readFileSync(take); finish(audio, measure(audio, c.text), c.mood, file, size); }
      old.clips[c.file].up = up(file, c.mood);
      n++;
    }
    save();
    console.log(`${label}: ${n} of ${all.length} ${repack ? 'packed' : 'weighed'} again`);
    continue;
  }
  for (const c of all) {
    const M = MOODS[c.mood];
    const sig = signature(c, who.voice);
    const had = old.clips[c.file];
    const wanted = !only || only.includes(c.line) || only.includes(c.file) || only.includes(c.file.split('/')[0]);
    const talking = whispers && c.mood === 'hush' && had?.voiced >= WHISPER;
    if (chosen.size) { if (chosen.has(c.file)) jobs.push({ ...c, sig, M, use: chosen.get(c.file) }); else if (had) clips[c.file] = had; continue; }
    if (had && !talking && (!wanted || (!force && had.sig === sig)) && fs.existsSync(path.join(dir, `${c.file}.mp3`))) clips[c.file] = had;
    else if (wanted) jobs.push({ ...c, sig, M });
  }
  console.log(`${label}: ${jobs.length} lines to record, ${Object.keys(clips).length} kept`);
  if (jobs.length && old.acted && !Object.keys(directions()).length && !args.includes('--flat')) {
    console.log('  These recordings are acted, and there are no acting directions here, so new takes would come out flat. Nothing was changed. Add --flat if you mean it.');
    continue;
  }
  await pool(jobs, 3, async (c) => {
    const takes = [];
    if (c.use) {
      const audio = fs.readFileSync(path.join(raw, `${c.file}.${c.use}.wav`));
      const m = measure(audio, c.text);
      m.voicedFrom = firstVoiced(audio);
      const heard = await hear(audio, { lang, mode: 'verbatim' });
      takes.push({ k: c.use, audio, m, match: sameWords(c.text, heard.text), heard: heard.text, s: 0 });
    }
    // a hushed line gets up to four rounds, until one take is a whisper with the right words
    for (let round = 0; round < (c.use ? 0 : c.mood === 'hush' ? 4 : 1) && !(round && takes.some((t) => t.match >= 0.86 && t.m.voiced < WHISPER)); round++) await Promise.all(Array.from({ length: TAKES[c.mood] }, async (_, i) => {
      const k = round * TAKES[c.mood] + i;
      try {
        const r = await say({ text: c.text, mood: c.mood, lang, ...who.voice, ...c.M });
        chars += script(c.text, c.mood).length;
        fs.writeFileSync(path.join(raw, `${c.file}.${k + 1}.wav`), r.audio);
        const m = measure(r.audio, c.text);
        m.voicedFrom = firstVoiced(r.audio);
        const heard = await hear(r.audio, { lang, mode: 'verbatim' });
        const match = sameWords(c.text, heard.text);
        takes.push({ k: k + 1, audio: r.audio, m, match, heard: heard.text, warnings: r.warnings, s: score(c.mood, m, match, m.end - m.start) });
      } catch (e) {
        console.log(`  ${c.file} take ${k + 1} failed: ${e.message}`);
      }
    }));
    if (!takes.length) return; // the old recording stays, a failed night in the studio should not silence anybody
    takes.sort((a, b) => b.s - a.s);
    const best = takes[0];
    const dur = finish(best.audio, best.m, c.mood, path.join(dir, `${c.file}.mp3`), size);
    const { db, f0, rate, voiced } = best.m;
    clips[c.file] = { sig: c.sig, dur, take: best.k, takes: c.use ? old.clips[c.file]?.takes : takes.length, match: +best.match.toFixed(2), db, f0, rate, voiced, up: up(path.join(dir, `${c.file}.mp3`), c.mood) };
    save();
    if (best.match < 0.86) console.log(`  check by ear: ${c.file} heard as "${best.heard}"`);
  });
  for (const f of fs.readdirSync(dir, { recursive: true })) { // recordings of lines that nobody says any more
    if (/\.mp3(\.part)?$/.test(f) && !said.has(f.replace(/\.mp3(\.part)?$/, '').split(path.sep).join('/'))) fs.unlinkSync(path.join(dir, f));
  }
  save();
  console.log(`${label}: done, ${chars} characters spoken this run`);
}
