// Rings Murugan for real, twice in every language, and writes down what happened: docs/PHONE.md
//
//   node scripts/calls.js              all eleven languages, about fourteen minutes and fifty rupees
//   node scripts/calls.js ta,hi        only these. Prints the page and writes nothing
//
// The visitor is a public voice of Bulbul. At first they do not want to, and after his next question they put their shoes on.
// In the first call he begins in English and has to notice by himself in which language the answer comes. In the second he begins in that language, as he does when you have picked it.
// It needs the keys of the voice agent, see .env.example.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './env.js';
import { TONGUES } from '../public/js/cast.js';
import { address, rings, start } from '../lib/ring.js';
import { call, write } from '../lib/sarvam.js';

const PAGE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'PHONE.md');
const UP = 16000, DOWN = 22050; // samples a second
const PIECE = 512;
const LOUD = 0.015;

/** Who says it, then no, then yes. */
const VISITORS = {
  en: ['ishita', 'Not yet. I really do not feel like it today.', 'All right, I am putting my shoes on now.'],
  hi: ['shubh', 'अभी नहीं, आज बिलकुल मन नहीं है।', 'ठीक है, अभी जूते पहन लेता हूँ।'],
  bn: ['ishita', 'এখনও না, আজ একদম ইচ্ছে করছে না।', 'আচ্ছা ঠিক আছে, এখনই জুতো পরছি।'],
  mr: ['ishita', 'अजून नाही, आज अजिबात मूड नाही.', 'बरं ठीक आहे, आत्ता शूज घालते.'],
  gu: ['shubh', 'હજી નહીં, આજે જરાય મન નથી.', 'સારું ચાલો, હમણાં જ બૂટ પહેરી લઉં છું.'],
  pa: ['shubh', 'ਅਜੇ ਨਹੀਂ, ਅੱਜ ਬਿਲਕੁਲ ਮਨ ਨਹੀਂ ਕਰਦਾ।', 'ਚੰਗਾ ਠੀਕ ਹੈ, ਹੁਣੇ ਜੁੱਤੇ ਪਾ ਲੈਂਦਾ ਹਾਂ।'],
  or: ['ishita', 'ଏପର୍ଯ୍ୟନ୍ତ ନାହିଁ, ଆଜି ଜମା ମନ ହେଉନାହିଁ।', 'ହଉ ଠିକ୍ ଅଛି, ଏବେ ଜୋତା ପିନ୍ଧୁଛି।'],
  te: ['ishita', 'ఇంకా లేదు, ఈ రోజు అస్సలు మూడ్ లేదు.', 'సరే సరే, ఇప్పుడే షూస్ వేసుకుంటాను.'],
  kn: ['shubh', 'ಇನ್ನೂ ಇಲ್ಲ, ಇವತ್ತು ಸ್ವಲ್ಪನೂ ಮೂಡ್ ಇಲ್ಲ.', 'ಸರಿ ಸರಿ, ಈಗಲೇ ಶೂ ಹಾಕ್ಕೊಳ್ತೀನಿ.'],
  ta: ['ishita', 'இன்னும் இல்ல, இன்னைக்கு மூடே இல்ல.', 'சரி அங்கிள், நான் இப்போ ஷூ போட்டுக்கிறேன்.'],
  ml: ['shubh', 'ഇതുവരെ ഇല്ല, ഇന്ന് ഒട്ടും മൂഡില്ല.', 'ശരി ശരി, ഇപ്പോൾ തന്നെ ഷൂ ഇടാം.'],
};
// Hindi and Marathi share their letters, so there this can only say that it was one of the two
const LETTERS = { en: /[a-z]/gi, hi: /[\u0900-\u0963]/g, mr: /[\u0900-\u0963]/g, bn: /[\u0980-\u09ff]/g, pa: /[\u0a00-\u0a7f]/g, gu: /[\u0a80-\u0aff]/g, or: /[\u0b00-\u0b7f]/g, ta: /[\u0b80-\u0bff]/g, te: /[\u0c00-\u0c7f]/g, kn: /[\u0c80-\u0cff]/g, ml: /[\u0d00-\u0d7f]/g };
/** Is it written in this language? A few English words in between are normal. */
const isIn = (tongue, text) => { const all = text.match(/\p{L}/gu)?.length || 0; return all > 0 && (text.match(LETTERS[tongue])?.length || 0) / all > 0.4; };

const pcm = (wav) => { let i = 12; while (wav.toString('latin1', i, i + 4) !== 'data') i += 8 + wav.readUInt32LE(i + 4); return wav.subarray(i + 8, i + 8 + wav.readUInt32LE(i + 4)); };
const voice = async (text, speaker, lang) => pcm(Buffer.from((await call('/text-to-speech', { body: { text, target_language_code: lang, speaker, model: 'bulbul:v3', speech_sample_rate: UP, output_audio_codec: 'wav' } })).audios[0], 'base64'));

const english = (text) => write([{ role: 'system', content: 'Murugan, an old bus driver, is on the phone with somebody who should go to the gym soon. You get one thing that he says. Write the same in plain, natural English, sentence by sentence, nothing added and nothing left out. Answer only with the English.' }, { role: 'user', content: text }], { max: 160, temperature: 0.1 });

/** One call. Returns what was heard, what he said, how long he took, and who hung up. */
async function ring(begins, mine) {
  const first = start('murugan', TONGUES[begins], { workout: 'in about 30 minutes', place: 'at the gym', plan: 'march on the spot, then squats, then step ups', said: 'leg day' });
  const to = new URL(await address('murugan'));
  for (const [k, v] of Object.entries({ interaction_type: 'call', input_sample_rate: UP, output_sample_rate: DOWN })) to.searchParams.set(k, v);
  return new Promise((done) => {
    const ws = new WebSocket(to), t0 = performance.now(), now = () => (performance.now() - t0) / 1000;
    const turns = mine.map(() => ({ heard: '', his: '', wait: null }));
    let tick = 0, stood = false, k = -1, talking = null, sent = 0, live = 0, his = 0, lastLoud = 0, mineOver = 0, waiting = false, over = false;
    const send = (m) => ws.readyState === 1 && ws.send(JSON.stringify({ origin: 'client', timestamp: Date.now() / 1000, ...m }));
    const end = (by) => { if (over) return; over = true; clearInterval(clock); try { ws.close(); } catch {} done({ turns, by, stood, seconds: Math.round(now()) }); };
    ws.onopen = () => { send({ type: 'client.action.interaction_start', ...first }); live = now(); };
    ws.onclose = () => end('him');
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.type === 'server.system.ping') send({ type: 'client.system.pong', event_id: m.event_id });
      if (m.type === 'server.event.user_interrupt') his = Math.min(his, now());
      if (m.type === 'server.event.transcription' && k >= 0) { // yours grows, his comes once. What he began while you were still talking he never finished
        if (m.role === 'user') turns[k].heard = m.content;
        else if (!talking) turns[k].his = [turns[k].his, m.content.trim()].filter(Boolean).join(' ');
      }
      if (m.type === 'server.action.interaction_end') { live = 0; setTimeout(() => end('him'), Math.max(0, his - now()) * 1000); }
      if (m.type !== 'server.media.audio_chunk' || m.sample_rate !== DOWN) return; // while nobody speaks the line sends silence, and that has another rate
      const b = Buffer.from(m.audio_base64, 'base64'), from = Math.max(his, now());
      his = from + b.length / 2 / DOWN;
      let loud = 0;
      for (let i = 0; i + 1 < b.length; i += 2) loud = Math.max(loud, Math.abs(b.readInt16LE(i)) / 32768);
      if (loud < LOUD) return;
      lastLoud = his;
      if (waiting && !talking) { waiting = false; turns[k].wait = from - mineOver; }
    };
    const clock = setInterval(() => {
      if (tick && now() - tick > 0.7) stood = true; // this machine stood still, and that is not his fault
      tick = now();
      if (now() > 75) { send({ type: 'client.action.interaction_end' }); end('us, after 75 seconds'); return; }
      if (!live) return;
      while (sent < (now() - live) * UP) {
        if (!talking && !waiting && lastLoud && k + 1 < mine.length && now() > lastLoud + 0.6) { k++; talking = { pcm: mine[k], i: 0 }; }
        const piece = Buffer.alloc(PIECE * 2);
        if (talking) {
          talking.pcm.copy(piece, 0, talking.i, talking.i + PIECE * 2);
          talking.i += PIECE * 2;
          if (talking.i >= talking.pcm.length) { talking = null; mineOver = now(); waiting = true; }
        }
        send({ type: 'client.media.audio_chunk', audio_base64: piece.toString('base64'), format: 'audio/wav', sample_rate: UP });
        sent += PIECE;
      }
    }, 16);
  });
}

if (!rings('murugan')) { console.log('Murugan has no telephone here. Put the keys of the voice agent into .env, see .env.example.'); process.exit(1); }
const only = process.argv[2]?.split(','), tongues = Object.keys(TONGUES).filter((t) => !only || only.includes(t));
const rows = [];
for (const t of tongues) {
  const [speaker, ...lines] = VISITORS[t], mine = [];
  for (const text of lines) mine.push(await voice(text, speaker, TONGUES[t].lang));
  for (const begins of t === 'en' ? ['en'] : ['en', t]) {
    let r;
    for (let i = 0; i < 4 && (!r || r.stood); i++) r = await ring(begins, mine).catch((e) => ({ turns: lines.map(() => ({ heard: '', his: '', wait: null })), by: `nobody, it never began: ${e.message}`, seconds: 0 }));
    for (const x of r.turns) x.english = t === 'en' || !x.his ? '' : await english(x.his).catch(() => '');
    rows.push({ t, begins, lines, ...r });
    console.log(`\n${TONGUES[t].langName}, he begins in ${TONGUES[begins].langName}, ${r.seconds} s, hung up by ${r.by}`);
    r.turns.forEach((x, i) => console.log(`  said   ${lines[i]}\n  heard  ${x.heard}${isIn(t, x.heard) ? '' : '   << another language'}\n  he     ${x.his}${isIn(t, x.his) ? '' : '   << another language'}   ${x.english}   ${x.wait?.toFixed(2)} s`));
    await new Promise((ok) => setTimeout(ok, 1500));
  }
}

const turns = rows.flatMap((r) => r.turns.map((x) => ({ ...r, ...x }))), waits = turns.map((x) => x.wait).filter(Boolean).sort((a, b) => a - b);
const right = turns.filter((x) => isIn(x.t, x.his)), heard = turns.filter((x) => isIn(x.t, x.heard));
const other = turns.filter((x) => x.his && !isIn(x.t, x.his)), silent = turns.filter((x) => !x.his);
const times = (n) => (n === 1 ? 'once' : `${n} times`), whose = (list) => [...new Set(list.map((x) => TONGUES[x.t].langName))].join(' and ');
const cell = (s) => String(s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const his = (t, x) => (x.his ? `${cell(x.his)}${x.english ? `<br>*${cell(x.english)}*` : ''}${isIn(t, x.his) ? '' : `<br>**In another language.** He had heard: ${cell(x.heard) || 'nothing'}`}` : `**Nothing.** He had heard: ${cell(x.heard) || 'nothing'}`);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format();
const table = (list) => `| Language | You say no. He: | You say yes. He: | Seconds |\n|---|---|---|---|\n${list.map((r) => `| ${TONGUES[r.t].langName} | ${r.turns.map((x) => his(r.t, x)).join(' | ')} | ${r.turns.map((x) => x.wait?.toFixed(1) ?? 'never').join(', ')} |`).join('\n')}\n`;
const md = `# Does he understand you on the phone?

Murugan was really called ${rows.length} times on ${today}, by [calls.js](../scripts/calls.js), over the same line that your browser uses. The visitor is a public voice of Bulbul v3. In every call they first say that they do not feel like it today, and after his next question that they are putting their shoes on now. The page tells him before the call that it is about leg day at the gym, in half an hour, and that the plan begins with marching on the spot.

* **He answered in the language of the visitor ${right.length} of ${turns.length} times.** ${other.length ? `Another language came back ${times(other.length)}, to a visitor who spoke ${whose(other)}. ` : ''}${silent.length ? `Nothing came back ${times(silent.length)}, to a visitor who spoke ${whose(silent)}, and the line stayed quiet until we hung up. ` : ''}The agent wrote down the right language ${heard.length} of ${turns.length} times.
* **He takes ${waits[0]?.toFixed(1)} to ${waits.at(-1)?.toFixed(1)} seconds to answer**, counted from your last word to his first sound. Half of the time it is ${waits[waits.length >> 1]?.toFixed(1)} or less.
* ${rows.filter((r) => r.by === 'him').length} of ${rows.length} calls were ended by him, as they should be. Nobody needs a long call before a workout.

What this does not show: how he does with a real person, a child in the background, or a bus. The voices are clean and synthetic. Which language it is was decided by the letters, and Hindi and Marathi share theirs. The English in italics was written by Sarvam 105B, and nobody has corrected it.

## He begins in English

This is the usual call: the page is in English and you have not picked a language. He has to notice yours by himself.

${table(rows.filter((r) => r.begins === 'en'))}
## He begins in your language

You had picked it under the big button before.

${table(rows.filter((r) => r.begins !== 'en'))}`;
if (only) console.log(`\n${md}`);
else { // the last part of the page belongs to measure.js phone
  const net = fs.existsSync(PAGE) ? fs.readFileSync(PAGE, 'utf8').split('\n## And when somebody is not all right?')[1] : '';
  fs.writeFileSync(PAGE, md + (net ? `\n## And when somebody is not all right?${net}` : ''));
}
