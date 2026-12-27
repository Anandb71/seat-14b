// POST { who, audio } (base64, up to about 12 seconds) -> { text }
import { route, json, recording, spend } from '../lib/guard.js';
import { SarvamError, hear } from '../lib/sarvam.js';
import { CAST } from '../public/js/cast.js';

export default route({ name: 'hear', perMinute: 60, max: 700_000 }, async ({ who, audio }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const { buf, type } = recording(audio);
  if (buf.length < 800) return json(res, 200, { text: '' });
  spend();
  // the neighbour may answer in any language, so Saaras is asked to work it out. The words of the story it cannot know: Naina's theplas came back as "the plates"
  const { text, lang } = await hear(buf, { lang: 'unknown', mode: 'codemix', mime: type, names: CAST[who].names });
  return json(res, 200, { text: text.slice(0, 240), lang });
});
