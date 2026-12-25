// POST { who, as: 'answer' | 'later', text, sig } -> mp3. Only speaks lines that /api/reply wrote a moment ago.
import { route, signed } from '../lib/guard.js';
import { SarvamError, sayStream } from '../lib/sarvam.js';
import { CAST, MOODS } from '../public/js/cast.js';

export default route({ name: 'voice', perMinute: 30, max: 4000 }, async ({ who, as, text, sig }, res) => {
  if (!Object.hasOwn(CAST, who) || !signed(sig, [who, as, text])) throw new SarvamError(403, 'That line is not from this flight');
  const p = CAST[who];
  const M = MOODS[as === 'later' ? 'hush' : 'warm'];
  const up = await sayStream({ text: M.tag + text, lang: p.lang, ...p.voice, pace: M.pace, loudness: M.loudness });
  res.statusCode = 200;
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'no-store');
  for await (const chunk of up.body) res.write(chunk);
  res.end();
});
