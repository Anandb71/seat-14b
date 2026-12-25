// POST { who, flight, said, again } -> { mood, feel, ms, answer: { text, en, sig }, later: { text, en, sig } }
// With again: true, "said" is what you told them on your last flight and the answer is them remembering it.
import { route, json, sign, spend, stillCares } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { CAST, FLIGHTS } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { answer, askedBy, best, borrowed, feel, mood, remember } from '../lib/reply.js';

const clock = () => { const t = performance.now(); return () => Math.round(performance.now() - t); };

export default route({ name: 'reply', perMinute: 15, max: 4000 }, async ({ who, flight, said, again }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const n = Math.min(FLIGHTS, Math.max(1, Math.trunc(Number(flight)) || 1));
  let words = String(said || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (inTrouble(words)) return json(res, 200, { mood: 'distress' }); // no model has to agree
  if (!/\p{L}/u.test(words) && /\p{Extended_Pictographic}/u.test(words)) words = '(smiles and nods)';
  if (!/\p{L}/u.test(words)) return json(res, 200, { mood: 'what' });

  // when the day is used up nothing new is written, but somebody still listens for trouble. And when the words are
  // worrying in themselves, only the verdict is wanted, quickly, and a recorded line answers instead of a new one.
  const doubtful = maybeTrouble(words);
  const rich = spend({ soft: true }) && !doubtful;
  if (!rich) stillCares();

  const ms = {};
  const writing = rich ? (async () => { const took = clock(); const tries = await (again ? remember : answer)(who, n, words).catch(() => []); ms.written = took(); return tries; })() : null;
  const took = clock();
  const ours = borrowed(who, words);
  const f = ours ? undefined : await feel(who, n, words);
  if (!ours) ms.judged = took();
  const out = { mood: ours ? 'ok' : mood(f, doubtful), feel: f, ms };
  if (out.mood !== 'ok' || !rich) return json(res, 200, out); // nobody in trouble should wait for a joke to be written

  let kept = await writing;
  if (!again) {
    if (f?.distress >= 0.2) for (const t of kept) delete t.later; // nobody wants to hear a heavy thing mumbled back at them
    const check = clock();
    const asked = askedBy(who, n);
    const first = await best(kept, words, asked);
    // neither of them any good? Then there is time for one more round, they are still saying "hmm"
    if (!first.answer && !first.refused) kept = [...kept, ...(await answer(who, n, words).catch(() => []))];
    out.tries = kept.length;
    kept = first.answer || first.refused ? first : await best(kept, words, asked);
    ms.checked = check();
  }
  if (kept.refused) out.mood = 'what'; // whatever led to a line like that is best not heard over the engine
  for (const as of ['answer', 'later']) if (kept[as]) out[as] = { ...kept[as], sig: sign([who, as, kept[as].text]) };
  return json(res, 200, out);
});
