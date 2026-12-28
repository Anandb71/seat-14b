// A thin client for the six Sarvam calls this app makes. No SDK, no dependencies.
//   say()      text to speech        POST /text-to-speech          (and /stream for live replies)
//   hear()     Saaras v4             POST /speech-to-text
//   dictate()  Dictate               POST /v2/dictate
//   decide()   Sarvam Prism, or Clef on Token Factory                         POST /v2/systemone
//   write()    Sarvam 105B, or GLM, DeepSeek and Gemma on Token Factory      POST /v2/chat/completions   (Gemma also looks at photos)
//   translate() Mayura               POST /translate

const BASE = 'https://api.sarvam.ai';
const RETRY = new Set([429, 500, 502, 503, 504]);

/** message is safe to show a visitor. detail is for the server log only: it can name models and routes. */
export class SarvamError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

function key() {
  const k = process.env.SARVAM_API_KEY;
  if (!k) throw new SarvamError(503, 'Live answers are switched off here', 'SARVAM_API_KEY is not set');
  return k;
}

let crowd = 0;
/** Somebody was sent away with a 429 a moment ago. For a quarter of a minute only the calls that nobody can do without are made then. */
export const busy = () => Date.now() < crowd;

/** crowded: how often to ask again when too many people ask at the same moment. That passes in a second or two, and a no comes at once. */
export async function call(path, { body, form, timeout = 20000, retries = 1, crowded = Math.max(retries, 2), patience = 8, raw = false, signal } = {}) {
  for (let attempt = 0; ; attempt++) {
    const headers = { 'api-subscription-key': key() };
    if (!form) headers['Content-Type'] = 'application/json';
    let res;
    try {
      const limit = AbortSignal.timeout(timeout);
      res = await fetch(BASE + path, { method: 'POST', headers, body: form ? form() : JSON.stringify(body), signal: signal ? AbortSignal.any([limit, signal]) : limit });
    } catch (e) {
      if (attempt < retries && !signal?.aborted) continue;
      throw new SarvamError(504, 'The live voice took too long', `${path}: ${e.name}`);
    }
    if (res.ok) return raw ? res : res.json();
    const full = res.status === 429;
    if (full) crowd = Date.now() + 15_000;
    if (RETRY.has(res.status) && attempt < (full ? crowded : retries) && !signal?.aborted) {
      const wait = Number(res.headers.get('retry-after')) || (full ? 0.4 * 2 ** attempt * (0.7 + 0.6 * Math.random()) : 0.6 * (attempt + 1)); // not everybody at the same moment again
      await new Promise((r) => setTimeout(r, Math.min(wait, patience) * 1000));
      continue;
    }
    const detail = `${path} ${res.status}: ${(await res.text()).slice(0, 400)}`;
    if (res.status === 402) throw new SarvamError(402, 'The live voice is resting for today', detail);
    throw new SarvamError(res.status, 'The live service did not answer', detail);
  }
}

/**
 * One recording in twenty never gets an answer, while the same one sent again comes back in half a second (3 of 60
 * on 26 December). Nobody should sit there waiting for that. So when nothing is back after a moment the question is
 * asked again next to the first, and whoever answers first wins. The others are hung up on.
 */
export function insist(ask, { wait = 1700, most = 3 } = {}) {
  const over = new AbortController();
  return new Promise((yes, no) => {
    let open = 0, asked = 0, timer;
    const once = () => {
      open++;
      if (++asked < most) timer = setTimeout(once, wait);
      ask(over.signal).then(yes, (e) => { if (!--open) no(e); });
    };
    once();
    over.signal.addEventListener('abort', () => clearTimeout(timer));
  }).finally(() => over.abort());
}

export const PUBLIC = 'bulbul:v4-flash';
export const ttsModel = () => process.env.TTS_MODEL || PUBLIC;

/** Acting directions for each mood, for voice models that take them. They live in the environment, not in the code. */
export function directions() {
  try {
    const d = JSON.parse(process.env.TTS_DIRECTIONS || '{}');
    return d && typeof d === 'object' ? d : {};
  } catch {
    return {};
  }
}

/** In Latin letters the voice takes the first three of theplas for "the" and says "Mummy packed the plas", ten times out of ten. It knows the word in its own script. */
const OWN_SCRIPT = [[/\btheplas?\b/gi, 'थेपला']];

/** What the model is asked to say: the direction for the mood, then the words with anything in brackets taken out. */
export function script(text, mood) {
  const words = String(text).replace(/<[^>]*>|\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim();
  return (directions()[mood] || '') + OWN_SCRIPT.reduce((s, [latin, own]) => s.replace(latin, own), words);
}

function sayBody({ text, mood, lang, speaker, pitch, pace, loudness, codec = 'wav', rate = 24000, model = ttsModel() }) {
  const acted = model === ttsModel() ? mood : ''; // the public voice would read the directions out loud
  const body = { model, text: script(text, acted), language_code: lang, speaker, speech_sample_rate: rate, output_audio_codec: codec };
  if (pitch) body.pitch = pitch; // a little lower makes the elders older
  if (pace) body.pace = pace;
  if (loudness) body.loudness = loudness;
  return body;
}

export async function say(o) {
  const j = await call('/text-to-speech', { body: sayBody(o), timeout: 90000, retries: o.retries ?? 2, signal: o.signal });
  return { audio: Buffer.from(j.audios[0], 'base64'), warnings: j.warnings || [], requestId: j.request_id };
}

let failed = 0, gone = 0; // how often in a row the voice in TTS_MODEL said no, and until when nobody asks for it

/** A voice from early access is only on loan. The day it is taken back the public one speaks: same person, same words, less acting. */
export async function sayStream(o) {
  const ask = (model, first = 30_000) => { // first: how long until it has to begin
    const over = new AbortController();
    const late = setTimeout(() => over.abort(), first);
    return call('/text-to-speech/stream', { body: sayBody({ ...o, model, codec: 'mp3', rate: 22050 }), timeout: 30_000, retries: 0, raw: true, signal: over.signal }).finally(() => clearTimeout(late));
  };
  if (ttsModel() === PUBLIC) return ask(PUBLIC);
  if (Date.now() >= gone) {
    try {
      const voice = await ask(ttsModel(), 2000); // usually it takes half a second
      failed = 0;
      return voice;
    } catch (e) {
      if (e.status === 402) throw e; // nothing left to spend
      if (++failed > 1 && (e.status < 500 || e.status === 504) && e.status !== 429) gone = Date.now() + 6e5; // taken back or asleep, and not just busy or unhappy with one sentence
      console.warn('The public voice speaks instead:', e.detail);
    }
  }
  return ask(PUBLIC);
}

const fileName = (mime) => `a.${['webm', 'mp4', 'ogg'].find((x) => mime.includes(x)) || 'wav'}`;

/** names: words that nobody could guess from the sound, like Meenu or theplas. */
export async function hear(audio, { lang = 'unknown', mode = 'codemix', mime = 'audio/wav', words = false, names = [], timeout = 6000 } = {}) {
  const j = await insist((signal) => call('/speech-to-text', {
    timeout,
    signal,
    form: () => {
      const f = new FormData();
      f.append('model', 'saaras:v4');
      f.append('mode', mode);
      f.append('language_code', lang);
      if (words) f.append('timestamp_granularity', 'word');
      if (names.length) f.append('keyterms', JSON.stringify(names));
      f.append('file', new Blob([audio], { type: mime }), fileName(mime));
      return f;
    },
  }));
  return { text: (j.transcript || '').trim(), lang: j.language_code, words: j.words || [] };
}

export async function dictate(audio, { mime = 'audio/wav', names = [], timeout = 20000 } = {}) {
  const j = await call('/v2/dictate', {
    timeout,
    form: () => {
      const f = new FormData();
      f.append('mode', 'codemix');
      if (names.length) f.append('vocabulary', JSON.stringify(names));
      f.append('style', JSON.stringify({ rules: 'Keep it as one or two short plain sentences in the words of the speaker. Do not add anything.' }));
      f.append('file', new Blob([audio], { type: mime }), fileName(mime));
      return f;
    },
  });
  return { text: (j.text || '').trim(), raw: j.transcript || '', lang: j.language_code, degraded: j.degraded };
}

export async function decide(state, questions, { model = 'sarvam-prism', timeout = 8000, retries, patience = 1.5 } = {}) {
  const j = await call('/v2/systemone', { body: { model, state, questions }, timeout, retries, patience });
  return j.answers;
}

export async function write(messages, { model = 'sarvam-105b-conversations', max = 120, temperature = 0.7, timeout = 9000, retries, crowded, patience, ...rest } = {}) {
  const j = await call('/v2/chat/completions', { body: { model, messages, max_tokens: max, temperature, ...rest }, timeout, retries, crowded, patience });
  return (j.choices?.[0]?.message?.content || '').trim();
}

/** Into plain English, whatever language it is in, also when it was typed in Latin letters. */
export async function translate(text, { timeout = 5000 } = {}) {
  const j = await call('/translate', { body: { model: 'mayura:v1', input: text, source_language_code: 'auto', target_language_code: 'en-IN' }, timeout, retries: 0 });
  return (j.translated_text || '').trim();
}
