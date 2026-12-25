// POST { who, flight, said, again } -> { mood, feel, answer: { text, en, sig }, later: { text, en, sig } }
// With again: true, "said" is what you told them on your last flight and the answer is them remembering it.
import { route, json, sign } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { CAST, FLIGHTS } from '../public/js/cast.js';
import { answer, feel, mood, remember } from '../lib/reply.js';

export default route({ perMinute: 12, max: 4000 }, async ({ who, flight, said, again }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const n = Math.min(FLIGHTS, Math.max(1, Math.trunc(Number(flight)) || 1));
  let words = String(said || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!/\p{L}/u.test(words) && /\p{Extended_Pictographic}/u.test(words)) words = '(smiles and nods)';
  if (!words) return json(res, 200, { mood: 'what' });
  const [f, lines] = await Promise.all([feel(who, n, words), (again ? remember : answer)(who, n, words).catch(() => ({}))]);
  const m = mood(f);
  const out = { mood: m, feel: f };
  if (m === 'ok') {
    if (lines.answer) out.answer = { ...lines.answer, sig: sign(who, 'answer', lines.answer.text) };
    if (lines.later) out.later = { ...lines.later, sig: sign(who, 'later', lines.later.text) };
  }
  return json(res, 200, out);
});
