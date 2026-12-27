// POST { audio, worked } (base64, up to about 25 seconds) -> { text } or { mood: 'distress' }
// One spoken line for the logbook. Dictate drops the ums and false starts and spells our passengers' names right.
// People say how they really feel to a logbook, so it is read with the same care as an answer.
import { route, json, recording, spend } from '../lib/guard.js';
import { dictate } from '../lib/sarvam.js';
import { hurting } from '../lib/reply.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { CAST } from '../public/js/cast.js';

const names = Object.values(CAST).map((p) => ({ word: p.name }));

export default route({ name: 'note', perMinute: 30, max: 1_300_000 }, async ({ audio, worked }, res) => {
  const { buf, type } = recording(audio);
  if (buf.length < 800) return json(res, 200, { text: '' });
  spend();
  const { text, raw, lang } = await dictate(buf, { mime: type, names });
  const all = `${raw} ${text}`;
  const care = inTrouble(all) ? 'stop' : await hurting(text, maybeTrouble(all), worked === true);
  if (care === 'stop') return json(res, 200, { mood: 'distress' });
  return json(res, 200, { text: text.slice(0, 280), lang, ...(care && { gentle: true }) });
});
