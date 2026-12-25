// POST { who, mime, audio } (base64, up to about 12 seconds) -> { text }
import { route, json, spend } from '../lib/guard.js';
import { SarvamError, hear } from '../lib/sarvam.js';
import { CAST } from '../public/js/cast.js';

export default route({ name: 'hear', perMinute: 15, max: 700_000 }, async ({ who, mime, audio }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const buf = Buffer.from(String(audio || ''), 'base64');
  if (buf.length < 800) return json(res, 200, { text: '' });
  const type = /^audio\/(webm|mp4|ogg|wav)/.test(mime || '') ? String(mime).split(';')[0] : 'audio/webm';
  spend();
  // the neighbour may answer in any language, so Saaras is asked to work it out
  const { text, lang } = await hear(buf, { lang: 'unknown', mode: 'codemix', mime: type });
  return json(res, 200, { text: text.slice(0, 240), lang });
});
