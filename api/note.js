// POST { audio } (base64, up to about 25 seconds) -> { text } or { mood: 'distress' }
// One spoken line for the logbook. Dictate drops the ums and false starts and spells our passengers' names right.
// People write how they really feel in a logbook, so Prism reads it with the same care as an answer.
import { route, json, recording, spend } from '../lib/guard.js';
import { dictate } from '../lib/sarvam.js';
import { hurting } from '../lib/reply.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { CAST } from '../public/js/cast.js';

const names = Object.values(CAST).map((p) => ({ word: p.name }));

export default route({ name: 'note', perMinute: 8, max: 1_300_000 }, async ({ audio }, res) => {
  const { buf, type } = recording(audio);
  if (buf.length < 800) return json(res, 200, { text: '' });
  spend();
  const { text, raw, lang } = await dictate(buf, { mime: type, names });
  const all = `${raw} ${text}`;
  if (inTrouble(all) || (await hurting(text, maybeTrouble(all)))) return json(res, 200, { mood: 'distress' });
  return json(res, 200, { text: text.slice(0, 280), lang });
});
