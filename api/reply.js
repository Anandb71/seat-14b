// POST { who, flight, tongue, said, round, first, recalled, worked, heavy } -> { mood, feel, ms, answer: { text, en, sig }, later: { text, en, sig } }
// The passenger asks twice. In round 2, first is what you told them the first time. Round 3 is the first question after a workout:
// what did you do today? recalled is [text, sig] of the line with which
// they remembered you on this flight, because you may be answering that.
// worked: you come straight from a workout. heavy: it was a photo, and whoever looked at it was a little worried.
// tongue is the language everybody speaks tonight, or nothing when each speaks their own.
// POST { who, flight, tongue, said, also, again: [flight, round, hours, nights, hour, day] }: said is what you told them back then, that many
// hours and nights ago. hour and day are what your clock and your calendar say now. The answer is them remembering it.
// also is [text, round] of the other thing you told them on that flight. They ask about the one that was still ahead of you.
import { route, json, sign, signed, spend, stillCares } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { CAST, FLIGHTS, TONGUES } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { answer, askedBy, best, borrowed, judge, remember, worthAsking } from '../lib/reply.js';

const clock = () => { const t = performance.now(); return () => Math.round(performance.now() - t); };

export default route({ name: 'reply', perMinute: 15, max: 4000 }, async ({ who, flight, tongue, said, also, round, first, recalled, again, worked, heavy }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const number = (x) => Math.min(FLIGHTS, Math.max(1, Math.trunc(Number(x)) || 1));
  const n = number(flight);
  const dub = Object.hasOwn(TONGUES, tongue) ? tongue : '';
  const which = (x) => (x === 2 || x === 3 ? x : 1);
  const asks = which(round);
  const tidy = (x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  let words = tidy(said);
  const earlier = Array.isArray(recalled) && signed(recalled[1], [who, dub, 'answer', recalled[0]]) ? recalled[0] : ''; // only a line that this server wrote
  const before = asks === 2 && !maybeTrouble(tidy(first)) && !inTrouble(tidy(first)) ? tidy(first) || 'nothing' : undefined;
  if (inTrouble(words)) return json(res, 200, { mood: 'distress' }); // no model has to agree
  if (!/\p{L}/u.test(words) && /\p{Extended_Pictographic}/u.test(words)) words = '(smiles and nods)';
  if (!/\p{L}/u.test(words)) return json(res, 200, { mood: 'what' });

  // when the day is used up nothing new is written, but somebody still listens for trouble. And when the words are
  // worrying in themselves, only the verdict is wanted, quickly, and a recorded line answers instead of a new one.
  const doubtful = maybeTrouble(words);
  const open = spend({ soft: true });
  const rich = open && !heavy && (!doubtful || worked === true); // after a workout "I cannot breathe" is mostly just true, so somebody starts writing while the others make sure
  if (!rich) stillCares();

  const ms = {};
  const then = Array.isArray(again) && [number(again[0]), which(again[1])]; // the flight and the question that this was an answer to
  const [hours, nights, hour, day] = Array.isArray(again) ? again.slice(2, 6).map((x) => (Number.isFinite(x) ? Math.min(9999, Math.max(0, Math.round(x))) : NaN)) : [];
  const ago = { hours, nights, hour, day };
  const other = then && Array.isArray(also) ? tidy(also[0]) : '';
  let plan;
  if (rich && /\p{L}/u.test(other) && !inTrouble(other) && !maybeTrouble(other)) {
    const told = [{ said: other, round: which(also[1]) }, { said: words, round: then[1] }].map((t) => ({ ...t, asked: askedBy(who, then[0], t.round) }));
    const it = await worthAsking(told, ago);
    [words, then[1], plan] = [it.said, it.round, it.plan];
  }
  const sport = worked === true && asks > 1; // they have asked about the workout
  const write = () => (again ? remember(who, n, words, then ? askedBy(who, ...then) : undefined, dub, ago, plan) : answer(who, n, words, before, dub, earlier, sport));
  const writing = rich ? (async () => { const took = clock(); const tries = await write().catch(() => []); ms.written = took(); return tries; })() : null;
  const took = clock();
  const ours = borrowed(who, words, dub);
  const j = ours ? { mood: 'ok' } : await judge(who, then ? then[0] : n, words, then ? then[1] : asks, worked === true);
  const f = j.feel;
  if (!ours) ms.judged = took();
  if (j.english) ms.english = j.translated;
  if (j.prism) ms.prism = j.prism;
  if (j.read) ms.read = j.read;
  const out = { mood: j.mood, feel: f, ours, ms, ...(!open && { resting: true }), ...(j.gentle && { gentle: true }), ...(j.english && { english: j.english }) };
  if (out.mood !== 'ok' || !rich || j.doubtful) return json(res, 200, out); // nobody in trouble should wait for a joke to be written

  let kept = await writing;
  if (!again) {
    if (kept.some((t) => inTrouble(t.heard))) return json(res, 200, { mood: 'distress' }); // the writer noted down what it had understood, and that is one more pair of ears
    if (f?.distress >= 0.2) for (const t of kept) delete t.later; // nobody wants to hear a heavy thing mumbled back at them
    const check = clock();
    const asked = askedBy(who, n, asks);
    const top = await best(who, kept, words, asked, before, j.english, dub);
    // neither of them any good? Then there is time for one more round, they are still saying "hmm"
    if (!top.answer && !top.refused) kept = [...kept, ...(await answer(who, n, words, before, dub, earlier, sport).catch(() => []))];
    out.tries = kept.length;
    kept = top.answer || top.refused ? top : await best(who, kept, words, asked, before, j.english, dub);
    ms.checked = check();
  }
  if (kept.refused) out.mood = 'what'; // whatever led to a line like that is best not heard over the engine
  if (kept.answer) out.by = kept.by; // whose line it was, for the flight recorder
  for (const as of ['answer', 'later']) if (kept[as]) out[as] = { ...kept[as], sig: sign([who, dub, as, kept[as].text]) };
  return json(res, 200, out);
});
