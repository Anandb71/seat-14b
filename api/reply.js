// POST { who, flight, said, again } -> { mood, feel, answer: { text, en, sig }, later: { text, en, sig } }
// With again: true, "said" is what you told them on your last flight and the answer is them remembering it.
import { route, json, sign, spend } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { CAST, FLIGHTS } from '../public/js/cast.js';
import { inTrouble } from '../public/js/care.js';
import { answer, feel, fit, mood, remember } from '../lib/reply.js';

export default route({ name: 'reply', perMinute: 15, max: 4000 }, async ({ who, flight, said, again }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const n = Math.min(FLIGHTS, Math.max(1, Math.trunc(Number(flight)) || 1));
  let words = String(said || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (inTrouble(words)) return json(res, 200, { mood: 'distress' }); // no model has to agree
  if (!/\p{L}/u.test(words) && /\p{Extended_Pictographic}/u.test(words)) words = '(smiles and nods)';
  if (!words) return json(res, 200, { mood: 'what' });

  spend();
  const [f, written] = await Promise.all([feel(who, n, words), (again ? remember : answer)(who, n, words).catch(() => ({}))]);
  const out = { mood: mood(f), feel: f };
  if (out.mood === 'ok') {
    const said = await fit(written, words, again ? 9 : 6); // remembering you means quoting you a little
    if (written.answer && !said.answer) out.mood = 'what'; // whatever led to a line like that is best not heard over the engine
    else for (const [as, line] of Object.entries(said)) out[as] = { ...line, sig: sign([who, as, line.text]) };
  }
  return json(res, 200, out);
});
