// POST { mime, audio } (base64, up to about 25 seconds) -> { text }
// One spoken line for the logbook. Dictate drops the ums and false starts and spells our passengers' names right.
import { route, json, spend } from '../lib/guard.js';
import { dictate } from '../lib/sarvam.js';
import { CAST } from '../public/js/cast.js';

const names = Object.values(CAST).map((p) => ({ word: p.name }));

export default route({ name: 'note', perMinute: 8, max: 1_300_000 }, async ({ mime, audio }, res) => {
  const buf = Buffer.from(String(audio || ''), 'base64');
  if (buf.length < 800) return json(res, 200, { text: '' });
  const type = /^audio\/(webm|mp4|ogg|wav)/.test(mime || '') ? String(mime).split(';')[0] : 'audio/webm';
  spend();
  const { text, lang } = await dictate(buf, { mime: type, names });
  return json(res, 200, { text: text.slice(0, 280), lang });
});
