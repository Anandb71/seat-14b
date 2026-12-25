// POST { who, said } -> { mood, feel, answer: { text, en, sig }, later: { text, en, sig } }
import { route, json, sign } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { CAST } from '../public/js/cast.js';
import { answer, feel, mood } from '../lib/reply.js';

export default route({ perMinute: 12, max: 4000 }, async ({ who, said }, res) => {
  if (!CAST[who]) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const words = String(said || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!words) return json(res, 200, { mood: 'what' });
  const [f, lines] = await Promise.all([feel(who, words), answer(who, words).catch(() => ({}))]);
  const m = mood(f);
  const out = { mood: m, feel: f };
  if (m === 'ok') {
    if (lines.answer) out.answer = { ...lines.answer, sig: sign(who, 'answer', lines.answer.text) };
    if (lines.later) out.later = { ...lines.later, sig: sign(who, 'later', lines.later.text) };
  }
  return json(res, 200, out);
});
