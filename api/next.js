// POST { who, flight, tongue, said, round, recalled, worked, mine } -> { mood, ms, by, answer: { text, en, sig } }
// They have asked you something, and you have answered. Before they ask when you work out next, that question is written once more, so that it follows from what you said.
// round and recalled: what they had asked, as in reply.js. mine: what they have just answered, with our signature. Nobody waits for this. When it is late, or not good enough, they ask it the way it was recorded.
import { route, json, sign, signed, spend } from '../lib/guard.js';
import { SarvamError, busy } from '../lib/sarvam.js';
import { CAST, FLIGHTS, TONGUES } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { askedBy, inKilometres, judge, whenNext } from '../lib/reply.js';

export default route({ name: 'next', perMinute: 30, max: 4000 }, async ({ who, flight, tongue, said, round, recalled, worked, mine }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const n = Math.min(FLIGHTS, Math.max(1, Math.trunc(Number(flight)) || 1));
  const dub = Object.hasOwn(TONGUES, tongue) ? tongue : '';
  const words = String(said || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (inTrouble(words)) return json(res, 200, { mood: 'distress' });
  if (!/\p{L}/u.test(words) || maybeTrouble(words) || busy() || !spend({ soft: true })) return json(res, 200, { mood: 'ok' }); // nobody asks a worried person about the gym, and it is the first thing that goes when it is crowded
  const ours = (x) => (Array.isArray(x) && signed(x[1], [who, dub, 'answer', x[0]]) ? x[0] : '');
  const theirs = ours(recalled);
  const asks = round === 4 ? theirs || 'How did it go?' : [2, 3].includes(round) ? round : 1;
  const took = performance.now();
  const [j, line] = await Promise.all([
    judge(who, n, words, asks, worked === true), // it has been read a moment ago, but anybody can call this address
    whenNext(who, n, inKilometres(words, worked === true), askedBy(who, n, asks), dub, ours(mine)).catch((e) => { console.error('next', e.detail || e.message); return {}; }),
  ]);
  const ms = { written: Math.round(performance.now() - took) };
  if (j.mood !== 'ok' || j.gentle || j.doubtful || !line.answer) return json(res, 200, { mood: j.mood, ms });
  return json(res, 200, { mood: 'ok', ms, by: line.by, answer: { ...line.answer, sig: sign([who, dub, 'answer', line.answer.text]) } });
});
