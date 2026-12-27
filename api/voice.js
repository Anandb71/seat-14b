// POST { who, tongue, as: 'answer' | 'later', text, sig } -> mp3. Only speaks lines that /api/reply wrote a moment ago, once. They were paid for there.
import { once, route, signed } from '../lib/guard.js';
import { SarvamError, sayStream } from '../lib/sarvam.js';
import { CAST, MOODS, TONGUES } from '../public/js/cast.js';

export default route({ name: 'voice', perMinute: 120, max: 4000 }, async ({ who, tongue, as, text, sig }, res) => {
  const dub = Object.hasOwn(TONGUES, tongue) ? tongue : '';
  if (!Object.hasOwn(CAST, who) || !signed(sig, [who, dub, as, text]) || !once(sig)) throw new SarvamError(403, 'That line is not from this flight');
  const p = CAST[who];
  const mood = as === 'later' ? 'hush' : 'warm';
  const up = await sayStream({ text, mood, lang: TONGUES[dub]?.lang || p.lang, ...p.voice, ...MOODS[mood] });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'no-store');
  for await (const chunk of up.body) res.write(chunk);
  res.end();
});
