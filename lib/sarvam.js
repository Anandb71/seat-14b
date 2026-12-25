// A thin client for the four Sarvam calls this app makes. No SDK, no dependencies.
//   say()      text to speech        POST /text-to-speech          (and /stream for live replies)
//   hear()     Saaras v4             POST /speech-to-text
//   decide()   Sarvam Prism          POST /v2/systemone
//   write()    Sarvam 105B           POST /v2/chat/completions

const BASE = 'https://api.sarvam.ai';
const RETRY = new Set([429, 500, 502, 503, 504]);

export class SarvamError extends Error {
  constructor(status, message, requestId) {
    super(message);
    this.status = status;
    this.requestId = requestId;
  }
}

function key() {
  const k = process.env.SARVAM_API_KEY;
  if (!k) throw new SarvamError(503, 'SARVAM_API_KEY is not set on the server');
  return k;
}

export async function call(path, { body, form, timeout = 20000, retries = 1, raw = false } = {}) {
  for (let attempt = 0; ; attempt++) {
    const headers = { 'api-subscription-key': key() };
    if (!form) headers['Content-Type'] = 'application/json';
    let res;
    try {
      res = await fetch(BASE + path, { method: 'POST', headers, body: form ? form() : JSON.stringify(body), signal: AbortSignal.timeout(timeout) });
    } catch (e) {
      if (attempt < retries) continue;
      throw new SarvamError(504, `Sarvam did not answer in time (${path})`);
    }
    if (res.ok) return raw ? res : res.json();
    const text = await res.text();
    let msg = text.slice(0, 200);
    let id;
    try {
      const j = JSON.parse(text);
      msg = j.error?.message || j.message || msg;
      id = j.error?.request_id || j.request_id;
    } catch {}
    if (RETRY.has(res.status) && attempt < retries) {
      const wait = Number(res.headers.get('retry-after')) || 0.6 * (attempt + 1);
      await new Promise((r) => setTimeout(r, Math.min(wait, 8) * 1000));
      continue;
    }
    if (res.status === 402) msg = 'Sarvam credits have run out';
    throw new SarvamError(res.status, msg, id);
  }
}

export const ttsModel = () => process.env.TTS_MODEL || 'bulbul:v4-flash';
export const ttsTags = () => process.env.TTS_TAGS === '1';

/** Only these twelve tags are acted. Anything else in brackets would be read aloud, so it is removed. */
const TAG = /<\/?(happy|sad|angry|fear|confused|lust|whisper|shout)>|\[(LAUGH|CRY|SIGH|COUGH)\]/g;
export function forModel(text, tags = ttsTags()) {
  let t = String(text);
  if (tags) {
    const keep = [];
    t = t.replace(TAG, (m) => `\u0001${keep.push(m) - 1}\u0002`);
    t = t.replace(/<[^>]*>|\[[^\]]*\]/g, '');
    t = t.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
  } else {
    t = t.replace(/<[^>]*>|\[[^\]]*\]/g, '');
  }
  return t.replace(/\s+/g, ' ').trim();
}

function sayBody({ text, lang, speaker, pace, loudness, pitch, codec = 'wav', rate = 24000, tags }) {
  const body = { model: ttsModel(), text: forModel(text, tags), language_code: lang, speaker, speech_sample_rate: rate, output_audio_codec: codec };
  if (pace) body.pace = pace;
  if (loudness) body.loudness = loudness;
  if (pitch) body.pitch = pitch;
  return body;
}

export async function say(o) {
  const j = await call('/text-to-speech', { body: sayBody(o), timeout: 90000, retries: o.retries ?? 2 });
  return { audio: Buffer.from(j.audios[0], 'base64'), warnings: j.warnings || [], requestId: j.request_id };
}

export async function sayStream(o) {
  return call('/text-to-speech/stream', { body: sayBody({ ...o, codec: 'mp3', rate: 22050 }), timeout: 30000, retries: 0, raw: true });
}

export async function hear(audio, { lang = 'unknown', mode = 'codemix', mime = 'audio/wav', words = false, timeout = 15000 } = {}) {
  const name = mime.includes('webm') ? 'a.webm' : mime.includes('mp4') ? 'a.mp4' : mime.includes('ogg') ? 'a.ogg' : 'a.wav';
  const j = await call('/speech-to-text', {
    timeout,
    form: () => {
      const f = new FormData();
      f.append('model', 'saaras:v4');
      f.append('mode', mode);
      f.append('language_code', lang);
      if (words) f.append('timestamp_granularity', 'word');
      f.append('file', new Blob([audio], { type: mime }), name);
      return f;
    },
  });
  return { text: (j.transcript || '').trim(), lang: j.language_code, words: j.words || [] };
}

export async function decide(state, questions, { timeout = 8000 } = {}) {
  const j = await call('/v2/systemone', { body: { model: 'sarvam-prism', state, questions }, timeout });
  return j.answers;
}

export async function write(messages, { model = 'sarvam-105b-conversations', max = 120, temperature = 0.7, timeout = 9000, ...rest } = {}) {
  const j = await call('/v2/chat/completions', { body: { model, messages, max_tokens: max, temperature, ...rest }, timeout });
  return (j.choices?.[0]?.message?.content || '').trim();
}
